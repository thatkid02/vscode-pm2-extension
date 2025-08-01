/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import * as path from 'path';
import { PM2ConfigFile } from './PM2Types';

export class PM2ConfigItem extends vscode.TreeItem {
  constructor(
    public readonly config: PM2ConfigFile,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(config.name, collapsibleState);
    
    this.tooltip = `${config.name} (${config.type})`;
    this.description = config.type;
    this.contextValue = `pm2Config:${config.type}`;
    
    this.iconPath = new vscode.ThemeIcon(
      config.type === 'ecosystem' ? 'settings-gear' : 
      config.type === 'package' ? 'package' : 'file-code',
      new vscode.ThemeColor('charts.blue')
    );
  }
}
