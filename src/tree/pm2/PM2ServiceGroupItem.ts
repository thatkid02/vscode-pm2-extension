/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroup } from './PM2ServiceGroup';

export class PM2ServiceGroupItem extends vscode.TreeItem {
  constructor(
    public readonly group: PM2ServiceGroup,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState
  ) {
    super(group.name, collapsibleState);
    
    this.tooltip = `${group.name} (${group.services.length} services)`;
    this.description = `${group.services.length} services`;
    this.contextValue = `pm2ServiceGroup:${group.type}`;
    
    this.iconPath = new vscode.ThemeIcon(
      'folder',
      new vscode.ThemeColor('charts.orange')
    );
  }
}
