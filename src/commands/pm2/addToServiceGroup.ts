/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { ext } from '../../extensionVariables';
import { PM2ServiceGroup } from '../../tree/pm2/PM2ServiceGroup';
import { createServiceGroup } from './createServiceGroup';

export async function addToServiceGroup(item: PM2ProcessItem): Promise<void> {
  try {
    const groups = ext.pm2Root.getServiceGroups();
    
    if (groups.length === 0) {
      const createNew = await vscode.window.showInformationMessage(
        'No service groups exist. Would you like to create one?',
        'Create Group', 'Cancel'
      );
      
      if (createNew === 'Create Group') {
        // Call createServiceGroup command
        await createServiceGroup(item);
      }
      return;
    }
    
    // Filter out groups that already contain this service
    const availableGroups = groups.filter(group => 
      !group.services.includes(item.process.name)
    );
    
    if (availableGroups.length === 0) {
      vscode.window.showInformationMessage(`"${item.process.name}" is already in all available groups`);
      return;
    }
    
    const groupOptions = availableGroups.map(group => ({
      label: group.name,
      description: `${group.services.length} services`,
      group: group
    }));
    
    const selected = await vscode.window.showQuickPick(groupOptions, {
      placeHolder: `Select a group to add "${item.process.name}" to`
    });
    
    if (selected) {
      // Add service to the group
      selected.group.services.push(item.process.name);
      
      // Update the group in the main provider
      const updatedGroups = groups.map(g => 
        g.name === selected.group.name ? selected.group : g
      );
      
      // Save and refresh
      await ext.pm2Root.saveServiceGroups();
      await ext.serviceGroupsProvider.setServiceGroups(updatedGroups);
      
      vscode.window.showInformationMessage(
        `Added "${item.process.name}" to group "${selected.group.name}"`
      );
    }
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to add service to group: ${error}`);
  }
}
