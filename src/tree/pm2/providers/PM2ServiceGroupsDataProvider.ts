/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroup } from '../PM2ServiceGroup';
import { PM2ServiceGroupItem } from '../PM2ServiceGroupItem';
import { PM2ProcessItem } from '../PM2ProcessItem';
import { PM2Process } from '../PM2Types';
import * as cp from 'child_process';

export class PM2ServiceGroupsDataProvider implements vscode.TreeDataProvider<PM2ServiceGroupItem | PM2ProcessItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<PM2ServiceGroupItem | PM2ProcessItem | undefined | null | void> = new vscode.EventEmitter<PM2ServiceGroupItem | PM2ProcessItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<PM2ServiceGroupItem | PM2ProcessItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private serviceGroups: PM2ServiceGroup[] = [];

    constructor() {
        // Initialize with empty service groups
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    setServiceGroups(serviceGroups: PM2ServiceGroup[]): void {
        this.serviceGroups = serviceGroups;
        this.refresh();
    }

    getTreeItem(element: PM2ServiceGroupItem | PM2ProcessItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: PM2ServiceGroupItem | PM2ProcessItem): Thenable<(PM2ServiceGroupItem | PM2ProcessItem)[]> {
        if (!element) {
            // Return root level items (service groups)
            return Promise.resolve(this.serviceGroups.map(group => 
                new PM2ServiceGroupItem(group, vscode.TreeItemCollapsibleState.Collapsed)
            ));
        } else if (element instanceof PM2ServiceGroupItem) {
            // Return processes within the service group
            return this.getGroupProcesses(element.group);
        }
        
        // Process items don't have children
        return Promise.resolve([]);
    }

    private async getGroupProcesses(group: PM2ServiceGroup): Promise<PM2ProcessItem[]> {
        try {
            const processes = await this.getPM2Processes();
            const groupProcesses = processes.filter(process => group.services.includes(process.name));
            return groupProcesses.map(process => new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None));
        } catch (error) {
            return [];
        }
    }

    private getPM2Processes(): Promise<PM2Process[]> {
        return new Promise((resolve, reject) => {
            cp.exec('pm2 jlist', (error, stdout, stderr) => {
                if (error) {
                    reject(error);
                    return;
                }

                try {
                    const data = JSON.parse(stdout);
                    const processes: PM2Process[] = data.map((item: any) => ({
                        pm_id: item.pm_id,
                        name: item.name,
                        status: item.pm2_env.status,
                        pid: item.pid,
                        cpu: item.monit.cpu,
                        memory: item.monit.memory,
                        uptime: item.pm2_env.pm_uptime,
                        restarts: item.pm2_env.restart_time
                    }));
                    resolve(processes);
                } catch (parseError) {
                    reject(parseError);
                }
            });
        });
    }
}
