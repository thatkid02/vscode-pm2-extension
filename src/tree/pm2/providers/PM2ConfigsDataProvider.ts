/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ConfigFile } from '../PM2Types';
import { PM2ConfigItem } from '../PM2ConfigItem';

export class PM2ConfigsDataProvider implements vscode.TreeDataProvider<PM2ConfigItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<PM2ConfigItem | undefined | null | void> = new vscode.EventEmitter<PM2ConfigItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<PM2ConfigItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private configs: PM2ConfigFile[] = [];

    constructor() {
        // Initialize with empty configs
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    setConfigs(configs: PM2ConfigFile[]): void {
        this.configs = configs;
        this.refresh();
    }

    getTreeItem(element: PM2ConfigItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: PM2ConfigItem): Thenable<PM2ConfigItem[]> {
        if (!element) {
            // Return root level items
            return Promise.resolve(this.configs.map(config => new PM2ConfigItem(config, vscode.TreeItemCollapsibleState.None)));
        }
        
        // Config items don't have children
        return Promise.resolve([]);
    }
}
