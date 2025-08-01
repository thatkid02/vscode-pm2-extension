/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from '../../extensionVariables';

export async function processesGroupBy(): Promise<void> {
  const options = [
    { label: 'None', description: 'No grouping', value: 'none' },
    { label: 'Status', description: 'Group by process status', value: 'status' },
    { label: 'Name', description: 'Group by first letter of name', value: 'name' }
  ];

  const selected = await vscode.window.showQuickPick(options, {
    placeHolder: 'Select grouping criteria for processes'
  });

  if (selected) {
    const config = vscode.workspace.getConfiguration('pm2');
    await config.update('groupBy', selected.value, vscode.ConfigurationTarget.Workspace);
    
    // Update the processes provider directly
    if (ext.processesProvider) {
      ext.processesProvider.setGroupBy(selected.value);
    }
    
    vscode.window.showInformationMessage(`Processes grouped by: ${selected.label}`);
  }
}
