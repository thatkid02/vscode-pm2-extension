/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from '../../extensionVariables';

export async function processesSortBy(): Promise<void> {
  const options = [
    { label: 'Name', description: 'Sort by process name', value: 'name' },
    { label: 'ID', description: 'Sort by process ID', value: 'id' },
    { label: 'Status', description: 'Sort by process status', value: 'status' },
    { label: 'CPU', description: 'Sort by CPU usage (highest first)', value: 'cpu' },
    { label: 'Memory', description: 'Sort by memory usage (highest first)', value: 'memory' }
  ];

  const selected = await vscode.window.showQuickPick(options, {
    placeHolder: 'Select sorting criteria for processes'
  });

  if (selected) {
    const config = vscode.workspace.getConfiguration('pm2');
    await config.update('sortBy', selected.value, vscode.ConfigurationTarget.Workspace);
    
    // Update the processes provider directly
    if (ext.processesProvider) {
      ext.processesProvider.setSortBy(selected.value);
    }
    
    vscode.window.showInformationMessage(`Processes sorted by: ${selected.label}`);
  }
}
