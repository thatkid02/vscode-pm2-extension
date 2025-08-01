/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2Process } from '../PM2Types';
import { PM2ProcessItem } from '../PM2ProcessItem';

export class PM2ProcessesDataProvider implements vscode.TreeDataProvider<PM2ProcessItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<PM2ProcessItem | undefined | null | void> = new vscode.EventEmitter<PM2ProcessItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<PM2ProcessItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private processes: PM2Process[] = [];
    private groupBy: string = 'none';
    private sortBy: string = 'name';

    constructor() {
        // Initialize with empty processes and read configuration
        this.readConfiguration();
    }

    private readConfiguration(): void {
        const config = vscode.workspace.getConfiguration('pm2');
        this.groupBy = config.get('groupBy', 'none');
        this.sortBy = config.get('sortBy', 'name');
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    setGroupBy(groupBy: string): void {
        this.groupBy = groupBy;
        this.refresh();
    }

    setSortBy(sortBy: string): void {
        this.sortBy = sortBy;
        this.refresh();
    }

    setProcesses(processes: PM2Process[]): void {
        this.processes = processes;
        this.refresh();
    }

    getTreeItem(element: PM2ProcessItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: PM2ProcessItem): Thenable<PM2ProcessItem[]> {
        if (!element) {
            // Return root level items
            return Promise.resolve(this.getRootItems());
        }
        
        // Return children of the element if any
        return Promise.resolve([]);
    }

    private getRootItems(): PM2ProcessItem[] {
        if (this.processes.length === 0) {
            return [];
        }

        let sortedProcesses = this.sortProcesses(this.processes);
        
        if (this.groupBy === 'none') {
            return sortedProcesses.map(process => 
                new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None)
            );
        }

        // Group processes and return grouped items
        return this.groupProcesses(sortedProcesses);
    }

    private sortProcesses(processes: PM2Process[]): PM2Process[] {
        return processes.sort((a, b) => {
            switch (this.sortBy) {
                case 'id':
                    return a.pm_id - b.pm_id;
                case 'status':
                    return a.status.localeCompare(b.status);
                case 'cpu':
                    return b.cpu - a.cpu;
                case 'memory':
                    return b.memory - a.memory;
                case 'name':
                default:
                    return a.name.localeCompare(b.name);
            }
        });
    }

    private groupProcesses(processes: PM2Process[]): PM2ProcessItem[] {
        const groups = new Map<string, PM2Process[]>();
        
        processes.forEach(process => {
            const groupKey = this.getGroupKey(process);
            if (!groups.has(groupKey)) {
                groups.set(groupKey, []);
            }
            groups.get(groupKey)!.push(process);
        });

        const result: PM2ProcessItem[] = [];
        groups.forEach((groupProcesses, groupName) => {
            // Create group header item with all required PM2Process fields
            const groupItem = new PM2ProcessItem({
                pm_id: -1,
                name: groupName,
                status: 'group',
                cpu: 0,
                memory: 0,
                restarts: 0,
                pid: undefined,
                uptime: undefined
            }, vscode.TreeItemCollapsibleState.Expanded);
            
            // Override the group item's appearance
            groupItem.iconPath = new vscode.ThemeIcon('folder', new vscode.ThemeColor('charts.blue'));
            groupItem.description = `${groupProcesses.length} processes`;
            groupItem.contextValue = 'pm2ProcessGroup';
            
            result.push(groupItem);

            // Add processes in group
            groupProcesses.forEach(process => {
                result.push(new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None));
            });
        });

        return result;
    }

    private getGroupKey(process: PM2Process): string {
        switch (this.groupBy) {
            case 'status':
                return process.status;
            case 'name':
                return process.name.charAt(0).toUpperCase();
            default:
                return 'All Processes';
        }
    }
}
