import * as vscode from 'vscode';
import { execPM2Command, quoteShellArg } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

/**
 * Chat-friendly PM2 commands that work with process names instead of PM2ProcessItem objects
 */

export async function restartProcessByName(processName: string): Promise<void> {
    try {
        await execPM2Command(['restart', processName]);
        vscode.window.showInformationMessage(`Restarted ${processName}`);
        await refreshAllProviders();
    } catch (error) {
        vscode.window.showErrorMessage(`Failed to restart process ${processName}: ${error}`);
    }
}

export async function stopProcessByName(processName: string): Promise<void> {
    try {
        await execPM2Command(['stop', processName]);
        vscode.window.showInformationMessage(`Stopped ${processName}`);
        await refreshAllProviders();
    } catch (error) {
        vscode.window.showErrorMessage(`Failed to stop process ${processName}: ${error}`);
    }
}

export async function viewLogsByName(processName: string): Promise<void> {
    const terminal = vscode.window.createTerminal(`PM2 Logs - ${processName}`);
    terminal.sendText(`pm2 logs ${quoteShellArg(processName)} --lines 100`);
    terminal.show();
}

export async function describeProcessByName(processName: string): Promise<void> {
    const terminal = vscode.window.createTerminal(`PM2 Describe - ${processName}`);
    terminal.sendText(`pm2 describe ${quoteShellArg(processName)}`);
    terminal.show();
}
