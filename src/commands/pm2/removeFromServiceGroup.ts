/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { ext } from '../../extensionVariables';

export async function removeFromServiceGroup(item: PM2ProcessItem): Promise<void> {
  try {
    const groups = ext.pm2Root.getServiceGroups();
    
    // Find groups that contain this service
    const containingGroups = groups.filter(group => 
      group.services.includes(item.process.name)
    );
    
    if (containingGroups.length === 0) {
      vscode.window.showInformationMessage(`"${item.process.name}" is not in any service groups`);
      return;
    }
    
    let selectedGroup;
    
    if (containingGroups.length === 1) {
      // Only one group, confirm removal
      const confirm = await vscode.window.showWarningMessage(
        `Remove "${item.process.name}" from group "${containingGroups[0].name}"?`,
        'Remove', 'Cancel'
      );
      
      if (confirm === 'Remove') {
        selectedGroup = containingGroups[0];
      }
    } else {
      // Multiple groups, let user choose
      const groupOptions = containingGroups.map(group => ({
        label: group.name,
        description: `${group.services.length} services`,
        group: group
      }));
      
      const selected = await vscode.window.showQuickPick(groupOptions, {
        placeHolder: `Select group to remove "${item.process.name}" from`
      });
      
      selectedGroup = selected?.group;
    }
    
    if (selectedGroup) {
      // Remove service from the group
      selectedGroup.services = selectedGroup.services.filter(
        service => service !== item.process.name
      );
      
      // Update the group in the main provider
      const updatedGroups = groups.map(g => 
        g.name === selectedGroup.name ? selectedGroup : g
      );
      
      // Save and refresh
      await ext.pm2Root.saveServiceGroups();
      await ext.serviceGroupsProvider.setServiceGroups(updatedGroups);
      
      vscode.window.showInformationMessage(
        `Removed "${item.process.name}" from group "${selectedGroup.name}"`
      );
    }
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to remove service from group: ${error}`);
  }
}
