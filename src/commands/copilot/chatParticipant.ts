import * as vscode from 'vscode';
import { PM2ContextProvider } from '../../context/ToolContext';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const BASE_PROMPT = `You are a PM2 service diagnostic assistant. Your primary role is to analyze PM2 logs and help troubleshoot why services are not working properly.

You specialize in:
1. Analyzing PM2 process logs to identify issues
2. Diagnosing why services fail to start or keep crashing
3. Providing specific solutions based on log patterns
4. Explaining common PM2 error patterns
5. Suggesting configuration fixes

Always focus on practical troubleshooting using log analysis and provide actionable solutions.`;

interface PM2ChatResult {
    metadata: {
        command: string;
    };
}

async function getProcessLogs(processName?: string, lines: number = 50): Promise<string> {
    try {
        const command = processName 
            ? `pm2 logs ${processName} --lines ${lines} --nostream`
            : `pm2 logs --lines ${lines} --nostream`;
        
        const { stdout } = await execAsync(command);
        return stdout;
    } catch (error) {
        return `Error getting logs: ${error}`;
    }
}

async function getProcessStatus(): Promise<string> {
    try {
        const { stdout } = await execAsync('pm2 list');
        return stdout;
    } catch (error) {
        return `Error getting process status: ${error}`;
    }
}

async function getErrorLogs(processName?: string): Promise<string> {
    try {
        const command = processName 
            ? `pm2 logs ${processName} --err --lines 30 --nostream`
            : `pm2 logs --err --lines 30 --nostream`;
        
        const { stdout } = await execAsync(command);
        return stdout;
    } catch (error) {
        return `Error getting error logs: ${error}`;
    }
}

export async function chatParticipant(): Promise<vscode.ChatRequestHandler> {
    return async (
        request: vscode.ChatRequest, 
        context: vscode.ChatContext, 
        stream: vscode.ChatResponseStream, 
        token: vscode.CancellationToken
    ): Promise<PM2ChatResult> => {
        
        try {
            // Build the diagnostic prompt
            let systemPrompt = BASE_PROMPT;
            
            // Add current PM2 status
            const processStatus = await getProcessStatus();
            systemPrompt += '\n\nCurrent PM2 Status:\n```\n' + processStatus + '\n```';
            
            // Get logs based on the request
            let logs = '';
            let errorLogs = '';
            
            // Check if user mentioned a specific process
            const processMatch = request.prompt.match(/process\s+(\w+)|service\s+(\w+)|app\s+(\w+)/i);
            const processName = processMatch ? (processMatch[1] || processMatch[2] || processMatch[3]) : undefined;
            
            if (processName) {
                logs = await getProcessLogs(processName, 100);
                errorLogs = await getErrorLogs(processName);
                systemPrompt += `\n\nLogs for process "${processName}":\n\`\`\`\n${logs}\n\`\`\``;
                systemPrompt += `\n\nError logs for process "${processName}":\n\`\`\`\n${errorLogs}\n\`\`\``;
            } else {
                logs = await getProcessLogs(undefined, 50);
                errorLogs = await getErrorLogs();
                systemPrompt += '\n\nRecent PM2 logs:\n```\n' + logs + '\n```';
                systemPrompt += '\n\nRecent error logs:\n```\n' + errorLogs + '\n```';
            }

            // Build messages for the language model
            const messages = [
                vscode.LanguageModelChatMessage.User(systemPrompt),
                vscode.LanguageModelChatMessage.User(`User question: ${request.prompt}`)
            ];

            // Get language model
            const models = await vscode.lm.selectChatModels({
                vendor: 'copilot',
                family: 'gpt-4o'
            });

            if (models.length === 0) {
                stream.markdown('❌ No compatible language model found. Please ensure GitHub Copilot Chat is installed and enabled.');
                return { metadata: { command: request.command || 'diagnose' } };
            }

            // Request language model response
            const chatRequest = await models[0].sendRequest(messages, {}, token);

            // Stream the response
            for await (const fragment of chatRequest.text) {
                stream.markdown(fragment);
            }

            // Add quick action buttons
            stream.markdown('\n\n---\n\n**Quick Actions:**');
            
            stream.button({
                command: 'pm2.refreshProcesses',
                title: '🔄 Refresh Processes'
            });

            if (processName) {
                stream.button({
                    command: 'pm2.chat.viewLogs',
                    title: `📋 View ${processName} Logs`,
                    arguments: [processName]
                });

                stream.button({
                    command: 'pm2.chat.restartProcess',
                    title: `� Restart ${processName}`,
                    arguments: [processName]
                });

                stream.button({
                    command: 'pm2.chat.stopProcess',
                    title: `⏹️ Stop ${processName}`,
                    arguments: [processName]
                });

                stream.button({
                    command: 'pm2.chat.describeProcess',
                    title: `🔍 Describe ${processName}`,
                    arguments: [processName]
                });
            } else {
                stream.button({
                    command: 'pm2.stopAll',
                    title: '⏹️ Stop All'
                });

                stream.button({
                    command: 'pm2.restartAll',
                    title: '🔄 Restart All'
                });
            }

            return { metadata: { command: request.command || 'diagnose' } };

        } catch (error) {
            console.error('PM2 Chat Error:', error);
            stream.markdown(`❌ Error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return { metadata: { command: request.command || 'error' } };
        }
    };
}
