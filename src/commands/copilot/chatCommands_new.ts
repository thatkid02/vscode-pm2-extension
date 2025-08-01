import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Simple PM2 quick help that shows basic commands and current status
 */
export async function quickPM2Help(): Promise<void> {
    try {
        // Get current PM2 status
        const { stdout: status } = await execAsync('pm2 list');
        
        // Show basic help with current status
        const helpContent = `
# PM2 Quick Help

## Current PM2 Status:
\`\`\`
${status}
\`\`\`

## Common Commands:
- \`pm2 list\` - Show all processes
- \`pm2 logs\` - View logs for all processes
- \`pm2 logs <name>\` - View logs for specific process
- \`pm2 restart all\` - Restart all processes
- \`pm2 stop all\` - Stop all processes
- \`pm2 delete all\` - Delete all processes

## Troubleshooting:
1. Check logs: \`pm2 logs <process-name>\`
2. Check error logs: \`pm2 logs <process-name> --err\`
3. Restart process: \`pm2 restart <process-name>\`
4. View process details: \`pm2 describe <process-name>\`
        `;

        // Show in VS Code
        const doc = await vscode.workspace.openTextDocument({
            content: helpContent,
            language: 'markdown'
        });
        await vscode.window.showTextDocument(doc);

    } catch (error) {
        vscode.window.showErrorMessage(`Failed to show PM2 help: ${error}`);
    }
}

/**
 * Simple diagnostic function that checks basic PM2 functionality
 */
export async function diagnoseChatAvailability(): Promise<void> {
    try {
        const { stdout } = await execAsync('pm2 --version');
        vscode.window.showInformationMessage(`PM2 is available (version: ${stdout.trim()})`);
    } catch (error) {
        vscode.window.showErrorMessage(`PM2 is not available: ${error}`);
    }
}
