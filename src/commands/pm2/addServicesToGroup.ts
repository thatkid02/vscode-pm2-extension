/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { ext } from '../../extensionVariables';

export async function addServicesToGroup(item: PM2ServiceGroupItem): Promise<void> {
  try {
    const processes = await ext.pm2Root.getPM2Processes();
    const existingGroups = ext.pm2Root.getServiceGroups();
    
    // Get list of services not in any group
    const groupedServices = new Set<string>();
    existingGroups.forEach(group => {
      group.services.forEach(service => groupedServices.add(service));
    });
    
    const ungroupedProcesses = processes.filter(process => !groupedServices.has(process.name));
    
    if (ungroupedProcesses.length === 0) {
      vscode.window.showInformationMessage('No ungrouped services available to add');
      return;
    }
    
    // Let user select services to add
    const serviceOptions = ungroupedProcesses.map(process => ({
      label: process.name,
      description: `${process.status} • CPU: ${process.cpu}% • Memory: ${Math.round(process.memory / 1024 / 1024)}MB`,
      picked: false
    }));
    
    const selectedServices = await vscode.window.showQuickPick(serviceOptions, {
      canPickMany: true,
      placeHolder: `Select services to add to "${item.group.name}"`
    });
    
    if (!selectedServices || selectedServices.length === 0) {
      return;
    }
    
    // Update the group with new services
    const updatedGroup = {
      ...item.group,
      services: [...item.group.services, ...selectedServices.map(s => s.label)]
    };
    
    // Replace the group
    ext.pm2Root.removeServiceGroup(item.group.name);
    ext.pm2Root.addServiceGroup(updatedGroup);
    
    vscode.window.showInformationMessage(`Added ${selectedServices.length} services to "${item.group.name}"`);
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to add services to group: ${error}`);
  }
}
