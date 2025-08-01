/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { PM2ServiceGroup } from '../../tree/pm2/PM2ServiceGroup';
import { ext } from '../../extensionVariables';

export async function createServiceGroup(item?: PM2ProcessItem): Promise<void> {
  try {
    const processes = await ext.pm2Root.getPM2Processes();
    const existingGroups = ext.pm2Root.getServiceGroups();
    
    // Get list of ungrouped services
    const groupedServices = new Set<string>();
    existingGroups.forEach(group => {
      group.services.forEach(service => groupedServices.add(service));
    });
    
    const ungroupedProcesses = processes.filter(process => !groupedServices.has(process.name));
    
    if (ungroupedProcesses.length === 0) {
      vscode.window.showInformationMessage('No ungrouped services available');
      return;
    }
    
    // Get group name
    const groupName = await vscode.window.showInputBox({
      prompt: 'Enter a name for the service group',
      placeHolder: 'e.g., Web Services'
    });
    
    if (!groupName) {
      return;
    }
    
    // Check if group name already exists
    if (existingGroups.some(group => group.name === groupName)) {
      vscode.window.showErrorMessage('A service group with this name already exists');
      return;
    }
    
    // Let user select services to include
    const serviceOptions = ungroupedProcesses.map(process => ({
      label: process.name,
      description: `${process.status} • CPU: ${process.cpu}% • Memory: ${Math.round(process.memory / 1024 / 1024)}MB`,
      picked: item ? process.name === item.process.name : false
    }));
    
    const selectedServices = await vscode.window.showQuickPick(serviceOptions, {
      canPickMany: true,
      placeHolder: 'Select services to include in the group'
    });
    
    if (!selectedServices || selectedServices.length === 0) {
      return;
    }
    
    // Create the service group
    const newGroup: PM2ServiceGroup = {
      name: groupName,
      services: selectedServices.map(s => s.label),
      type: 'custom',
    };
    
    ext.pm2Root.addServiceGroup(newGroup);
    vscode.window.showInformationMessage(`Created service group: ${groupName}`);
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to create service group: ${error}`);
  }
}
