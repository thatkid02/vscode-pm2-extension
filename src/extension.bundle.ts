/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from './extensionVariables';
import { registerCommands } from './commands/registerCommands';
import { PM2TreeDataProvider } from './tree/pm2/PM2TreeDataProvider';
import { PM2ProcessesDataProvider } from './tree/pm2/providers/PM2ProcessesDataProvider';
import { PM2ConfigsDataProvider } from './tree/pm2/providers/PM2ConfigsDataProvider';
import { PM2ServiceGroupsDataProvider } from './tree/pm2/providers/PM2ServiceGroupsDataProvider';
import { PM2ConfigItem } from './tree/pm2/PM2ConfigItem';
import { openConfigFile } from './commands/pm2/openConfigFile';
import { chatParticipant } from './commands/copilot/chatParticipant';

export async function activateInternal(ctx: vscode.ExtensionContext, perfStats: { loadStartTime: number, loadEndTime: number | undefined }): Promise<void> {
    initializeExtensionVariables(ctx);

    ext.pm2Root = new PM2TreeDataProvider();
    const processesProvider = new PM2ProcessesDataProvider();
    const configsProvider = new PM2ConfigsDataProvider();
    const serviceGroupsProvider = new PM2ServiceGroupsDataProvider();
    
    vscode.window.registerTreeDataProvider('pm2.processes', processesProvider);
    vscode.window.registerTreeDataProvider('pm2.configs', configsProvider);
    vscode.window.registerTreeDataProvider('pm2.serviceGroups', serviceGroupsProvider);
    
    ext.pm2TreeView = vscode.window.createTreeView('pm2.processes', {
        treeDataProvider: processesProvider,
        showCollapseAll: true
    });
    ctx.subscriptions.push(ext.pm2TreeView);

    const configsTreeView = vscode.window.createTreeView('pm2.configs', {
        treeDataProvider: configsProvider,
        showCollapseAll: false
    });
    ctx.subscriptions.push(configsTreeView);

    let lastConfigSelection: PM2ConfigItem | null = null;
    let lastConfigSelectionTime = 0;
    const configSelectionListener = configsTreeView.onDidChangeSelection(e => {
        if (e.selection.length > 0) {
            const selectedItem = e.selection[0];
            const now = Date.now();
            
            if (lastConfigSelection === selectedItem && (now - lastConfigSelectionTime) < 500) {
                openConfigFile(selectedItem);
                lastConfigSelection = null; 
            } else {
                lastConfigSelection = selectedItem;
                lastConfigSelectionTime = now;
            }
        }
    });
    ctx.subscriptions.push(configSelectionListener);

    const refreshAllProviders = async () => {
        try {
            const [processes, configs, serviceGroups] = await Promise.all([
                ext.pm2Root.getPM2ProcessesPublic(),
                ext.pm2Root.getPM2ConfigFiles(),
                Promise.resolve(ext.pm2Root.getServiceGroups())
            ]);

            processesProvider.setProcesses(processes);
            configsProvider.setConfigs(configs);
            serviceGroupsProvider.setServiceGroups(serviceGroups);
        } catch (error) {
            console.error('Failed to refresh providers:', error);
        }
    };

    const configChangeListener = vscode.workspace.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('pm2')) {
            const config = vscode.workspace.getConfiguration('pm2');
            processesProvider.setGroupBy(config.get('groupBy', 'none'));
            processesProvider.setSortBy(config.get('sortBy', 'name'));
        }
    });
    ctx.subscriptions.push(configChangeListener);

    // Initial data load
    await refreshAllProviders();

    // Set up periodic refresh
    const refreshInterval = setInterval(refreshAllProviders, 5000);
    ctx.subscriptions.push(new vscode.Disposable(() => clearInterval(refreshInterval)));

    ext.processesProvider = processesProvider;
    ext.configsProvider = configsProvider;
    ext.serviceGroupsProvider = serviceGroupsProvider;

    await vscode.commands.executeCommand('setContext', 'pm2:enabled', true);

    await registerCommands();

    if (perfStats.loadEndTime) {
        const loadTime = perfStats.loadEndTime - perfStats.loadStartTime;
        ext.outputChannel.appendLine(`PM2 Manager extension activated in ${loadTime}ms`);
    }
}

export async function deactivateInternal(ctx: vscode.ExtensionContext): Promise<void> {
    if (ext.outputChannel) {
        ext.outputChannel.appendLine('PM2 Manager extension deactivated');
    }
}

function initializeExtensionVariables(ctx: vscode.ExtensionContext): void {
    ext.context = ctx;
    ext.outputChannel = vscode.window.createOutputChannel('PM2 Manager');
    ctx.subscriptions.push(ext.outputChannel);
}
