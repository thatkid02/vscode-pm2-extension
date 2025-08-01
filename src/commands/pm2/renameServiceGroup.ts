/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { ext } from '../../extensionVariables';

export async function renameServiceGroup(item: PM2ServiceGroupItem): Promise<void> {
  try {
    const currentName = item.group.name;
    const existingGroups = ext.pm2Root.getServiceGroups();
    
    const newName = await vscode.window.showInputBox({
      prompt: 'Enter a new name for the service group',
      value: currentName,
      placeHolder: 'e.g., Web Services'
    });
    
    if (!newName || newName === currentName) {
      return;
    }
    
    // Check if new name already exists
    if (existingGroups.some(group => group.name === newName && group.name !== currentName)) {
      vscode.window.showErrorMessage('A service group with this name already exists');
      return;
    }
    
    // Update the group name
    const updatedGroup = { ...item.group, name: newName };
    
    // Remove old group and add updated one
    ext.pm2Root.removeServiceGroup(currentName);
    ext.pm2Root.addServiceGroup(updatedGroup);
    
    vscode.window.showInformationMessage(`Renamed service group from "${currentName}" to "${newName}"`);
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to rename service group: ${error}`);
  }
}
