/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2AccordionItem } from '../../tree/pm2/PM2AccordionItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function deleteAllInServices(): Promise<void> {
  try {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to delete all processes and service groups? This action cannot be undone.',
      { modal: true },
      'Delete All', 'Cancel'
    );
    
    if (confirm !== 'Delete All') {
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Deleting all services...',
      cancellable: false
    }, async () => {
      
      // Create a mock services accordion to get children
      const servicesAccordion = new PM2AccordionItem(
        'Services',
        'services',
        vscode.TreeItemCollapsibleState.Expanded
      );
      
      const children = await ext.pm2Root.getAccordionChildren(servicesAccordion);
      let deletedCount = 0;
      
      for (const child of children) {
        try {
          if ((child as any).process) {
            // Individual process
            const process = (child as any).process;
            await execPM2Command(`delete ${process.pm_id}`);
            deletedCount++;
          } else if ((child as any).group) {
            // Service group - delete all services in the group
            const group = (child as any).group;
            for (const serviceName of group.services) {
              try {
                await execPM2Command(`delete ${serviceName}`);
                deletedCount++;
              } catch (error) {
                console.error(`Failed to delete service ${serviceName}:`, error);
              }
            }
            // Also remove the service group itself
            ext.pm2Root.removeServiceGroup(group.name);
          }
        } catch (error) {
          console.error('Failed to delete item:', error);
        }
      }
      
      vscode.window.showInformationMessage(`Deleted ${deletedCount} services`);
      ext.pm2Root.refresh();
    });
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to delete services: ${error}`);
  }
} 