/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

export class PM2AccordionItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly type: 'registeredServices' | 'services',
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly count?: number
  ) {
    super(label, collapsibleState);
    
    this.contextValue = `pm2Accordion:${type}`;
    
    // Set description with count
    if (count !== undefined) {
      this.description = `${count} ${count === 1 ? 'item' : 'items'}`;
    }
    
    // Set icons based on type
    switch (type) {
      case 'registeredServices':
        this.iconPath = new vscode.ThemeIcon('list-unordered', new vscode.ThemeColor('charts.blue'));
        break;
      case 'services':
        this.iconPath = new vscode.ThemeIcon('server-process', new vscode.ThemeColor('charts.green'));
        break;
    }
    
    this.tooltip = this.getTooltip();
  }
  
  private getTooltip(): string {
    switch (this.type) {
      case 'registeredServices':
        return `Available PM2 configurations and ecosystem files in ${this.label}`;
      case 'services':
        return 'Running PM2 processes and service groups';
      default:
        return this.label;
    }
  }
}
