import * as vscode from 'vscode';

/**
 * Utility functions for enhancing the PM2 chat participant experience
 */

export interface ChatSuggestion {
    title: string;
    description: string;
    command?: string;
    query?: string;
    icon: string;
}

export interface ChatContext {
    hasProcesses: boolean;
    runningCount: number;
    totalCount: number;
    hasErrors: boolean;
    hasConfigs: boolean;
    hasGroups: boolean;
}

/**
 * Generates contextual suggestions based on current PM2 state
 */
export function generateContextualSuggestions(pm2Context: any): ChatSuggestion[] {
    const suggestions: ChatSuggestion[] = [];
    const processCount = pm2Context.pm2Processes?.length || 0;
    const runningCount = pm2Context.pm2Processes?.filter((p: any) => p.status === 'online').length || 0;
    const errorCount = pm2Context.pm2Processes?.filter((p: any) => p.status === 'errored').length || 0;
    
    // No processes running
    if (processCount === 0) {
        suggestions.push(
            {
                title: "Get Started with PM2",
                description: "Add your first PM2 process",
                command: "pm2.addProcess",
                icon: "🚀"
            },
            {
                title: "Create Configuration",
                description: "Set up an ecosystem.config.js file",
                query: "help me create a configuration file",
                icon: "⚙️"
            }
        );
    }
    
    // Some processes stopped
    if (processCount > 0 && runningCount < processCount) {
        suggestions.push({
            title: "Start Stopped Processes",
            description: `Start ${processCount - runningCount} stopped processes`,
            command: "pm2.startAll",
            icon: "▶️"
        });
    }
    
    // Processes with errors
    if (errorCount > 0) {
        suggestions.push({
            title: "Troubleshoot Errors",
            description: `Debug ${errorCount} processes with errors`,
            query: "help me troubleshoot process errors",
            icon: "🔧"
        });
    }
    
    // Multiple processes (suggest grouping)
    if (processCount > 3) {
        suggestions.push({
            title: "Organize with Service Groups",
            description: "Group related processes together",
            command: "pm2.createServiceGroup",
            icon: "📁"
        });
    }
    
    // General suggestions
    suggestions.push(
        {
            title: "View Process Status",
            description: "See detailed process information",
            query: "show me all processes",
            icon: "📊"
        },
        {
            title: "Performance Analysis",
            description: "Check CPU and memory usage",
            query: "analyze process performance",
            icon: "📈"
        }
    );
    
    return suggestions.slice(0, 6); // Limit to 6 suggestions
}

/**
 * Creates an interactive suggestion card in the chat
 */
export function createSuggestionCard(
    stream: vscode.ChatResponseStream, 
    suggestion: ChatSuggestion
): void {
    stream.markdown(`### ${suggestion.icon} ${suggestion.title}\n`);
    stream.markdown(`${suggestion.description}\n`);
    
    if (suggestion.command) {
        stream.button({
            command: suggestion.command,
            title: `${suggestion.icon} ${suggestion.title}`
        });
    } else if (suggestion.query) {
        // For queries, we'll provide a markdown link that users can click
        stream.markdown(`💬 **Try asking**: *"${suggestion.query}"*\n`);
    }
    
    stream.markdown('\n');
}

/**
 * Creates a quick actions panel
 */
export function createQuickActionsPanel(
    stream: vscode.ChatResponseStream,
    context: ChatContext
): void {
    stream.markdown('### ⚡ Quick Actions\n');
    
    // Always available actions
    stream.button({
        command: 'pm2.refreshProcesses',
        title: '🔄 Refresh'
    });
    
    if (!context.hasProcesses) {
        stream.button({
            command: 'pm2.addProcess',
            title: '➕ Add Process'
        });
    }
    
    if (context.hasProcesses) {
        stream.button({
            command: 'pm2.viewLogs',
            title: '📋 View Logs'
        });
        
        if (context.runningCount < context.totalCount) {
            stream.button({
                command: 'pm2.startAll',
                title: '▶️ Start All'
            });
        }
        
        if (context.runningCount > 0) {
            stream.button({
                command: 'pm2.stopAll',
                title: '⏹️ Stop All'
            });
        }
    }
    
    if (!context.hasGroups && context.totalCount > 1) {
        stream.button({
            command: 'pm2.createServiceGroup',
            title: '📁 Create Group'
        });
    }
    
    stream.markdown('\n');
}

/**
 * Creates a status summary card
 */
export function createStatusSummary(
    stream: vscode.ChatResponseStream,
    pm2Context: any
): void {
    const processCount = pm2Context.pm2Processes?.length || 0;
    const runningCount = pm2Context.pm2Processes?.filter((p: any) => p.status === 'online').length || 0;
    const stoppedCount = pm2Context.pm2Processes?.filter((p: any) => p.status === 'stopped').length || 0;
    const errorCount = pm2Context.pm2Processes?.filter((p: any) => p.status === 'errored').length || 0;
    
    stream.markdown('### 📊 PM2 Status Summary\n');
    stream.markdown('| Status | Count | Percentage |\n');
    stream.markdown('|--------|-------|------------|\n');
    
    if (processCount > 0) {
        const runningPct = Math.round((runningCount / processCount) * 100);
        const stoppedPct = Math.round((stoppedCount / processCount) * 100);
        const errorPct = Math.round((errorCount / processCount) * 100);
        
        stream.markdown(`| 🟢 Running | ${runningCount} | ${runningPct}% |\n`);
        stream.markdown(`| 🔴 Stopped | ${stoppedCount} | ${stoppedPct}% |\n`);
        if (errorCount > 0) {
            stream.markdown(`| 🟠 Errored | ${errorCount} | ${errorPct}% |\n`);
        }
        stream.markdown(`| 📊 **Total** | **${processCount}** | **100%** |\n`);
    } else {
        stream.markdown('| ⭕ No Processes | 0 | 0% |\n');
    }
    
    stream.markdown('\n');
}

/**
 * Creates a tips and tricks section
 */
export function createTipsSection(stream: vscode.ChatResponseStream): void {
    const tips = [
        "💡 Use **Service Groups** to organize related processes",
        "⚡ Set memory limits with `max_memory_restart` in your config",
        "🔍 Use `/status` for a quick overview of all processes",
        "📊 Monitor logs regularly to catch issues early",
        "🔄 Use cluster mode for better CPU utilization",
        "⚙️ Create ecosystem.config.js for consistent deployments"
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    
    stream.markdown('### 💡 Pro Tip\n');
    stream.markdown(`${randomTip}\n\n`);
}

/**
 * Creates a help section with common commands
 */
export function createHelpSection(stream: vscode.ChatResponseStream): void {
    stream.markdown('### 🆘 Need Help?\n');
    stream.markdown('| What you want to do | Try saying |\n');
    stream.markdown('|---------------------|------------|\n');
    stream.markdown('| View all processes | *"Show me all processes"* |\n');
    stream.markdown('| Start everything | *"Start all processes"* |\n');
    stream.markdown('| Debug memory issues | *"Help me troubleshoot memory"* |\n');
    stream.markdown('| Create configuration | *"Help me create a config file"* |\n');
    stream.markdown('| Organize processes | *"Create a service group"* |\n');
    stream.markdown('| Get quick help | *"/help"* |\n');
    
    stream.markdown('\n💬 **Remember**: You can ask questions naturally - I understand context!\n\n');
}
