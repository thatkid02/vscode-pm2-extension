/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { ext } from '../../extensionVariables';

export async function removeServicesFromGroup(item: PM2ServiceGroupItem): Promise<void> {
  try {
    if (item.group.services.length === 0) {
      vscode.window.showInformationMessage('No services in this group to remove');
      return;
    }
    
    // Let user select services to remove
    const serviceOptions = item.group.services.map(serviceName => ({
      label: serviceName,
      picked: false
    }));
    
    const selectedServices = await vscode.window.showQuickPick(serviceOptions, {
      canPickMany: true,
      placeHolder: `Select services to remove from "${item.group.name}"`
    });
    
    if (!selectedServices || selectedServices.length === 0) {
      return;
    }
    
    const servicesToRemove = new Set(selectedServices.map(s => s.label));
    const remainingServices = item.group.services.filter(service => !servicesToRemove.has(service));
    
    if (remainingServices.length === 0) {
      // If removing all services, ask if they want to delete the group
      const deleteGroup = await vscode.window.showWarningMessage(
        `Removing all services will delete the group "${item.group.name}". Continue?`,
        'Delete Group',
        'Cancel'
      );
      
      if (deleteGroup === 'Delete Group') {
        ext.pm2Root.removeServiceGroup(item.group.name);
        vscode.window.showInformationMessage(`Deleted empty group "${item.group.name}"`);
      }
      return;
    }
    
    // Update the group with remaining services
    const updatedGroup = {
      ...item.group,
      services: remainingServices
    };
    
    // Replace the group
    ext.pm2Root.removeServiceGroup(item.group.name);
    ext.pm2Root.addServiceGroup(updatedGroup);
    
    vscode.window.showInformationMessage(`Removed ${selectedServices.length} services from "${item.group.name}"`);
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to remove services from group: ${error}`);
  }
}
