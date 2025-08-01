/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2AccordionItem } from '../../tree/pm2/PM2AccordionItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function stopAllInServices(): Promise<void> {
  try {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to stop all running processes and service groups?',
      'Stop All', 'Cancel'
    );
    
    if (confirm !== 'Stop All') {
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Stopping all services...',
      cancellable: false
    }, async () => {
      
      // Create a mock services accordion to get children
      const servicesAccordion = new PM2AccordionItem(
        'Services',
        'services',
        vscode.TreeItemCollapsibleState.Expanded
      );
      
      const children = await ext.pm2Root.getAccordionChildren(servicesAccordion);
      let stoppedCount = 0;
      
      for (const child of children) {
        try {
          if ((child as any).process) {
            // Individual process
            const process = (child as any).process;
            if (process.status === 'online') {
              await execPM2Command(`stop ${process.pm_id}`);
              stoppedCount++;
            }
          } else if ((child as any).group) {
            // Service group - stop all services in the group
            const group = (child as any).group;
            for (const serviceName of group.services) {
              try {
                await execPM2Command(`stop ${serviceName}`);
                stoppedCount++;
              } catch (error) {
                console.error(`Failed to stop service ${serviceName}:`, error);
              }
            }
          }
        } catch (error) {
          console.error('Failed to stop item:', error);
        }
      }
      
      vscode.window.showInformationMessage(`Stopped ${stoppedCount} services`);
      ext.pm2Root.refresh();
    });
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to stop services: ${error}`);
  }
} 