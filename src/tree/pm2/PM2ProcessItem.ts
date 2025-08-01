/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2Process } from './PM2Types';

export class PM2ProcessItem extends vscode.TreeItem {
  constructor(
    public readonly process: PM2Process,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(process.name, collapsibleState);
    
    this.tooltip = `${process.name} (${process.status})`;
    this.description = `${process.status} • CPU: ${process.cpu}% • Memory: ${Math.round(process.memory / 1024 / 1024)}MB`;
    
    this.contextValue = process.status === 'online' ? 'pm2Process:running' : 'pm2Process:stopped';
    
    this.iconPath = new vscode.ThemeIcon(
      process.status === 'online' ? 'play-circle' : 'stop-circle',
      new vscode.ThemeColor(process.status === 'online' ? 'charts.green' : 'charts.red')
    );
  }
}
