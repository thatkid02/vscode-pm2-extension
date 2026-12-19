/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2AccordionItem } from '../../tree/pm2/PM2AccordionItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function restartAllInServices(): Promise<void> {
  try {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to restart all processes and service groups?',
      'Restart All', 'Cancel'
    );
    
    if (confirm !== 'Restart All') {
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Restarting all services...',
      cancellable: false
    }, async () => {
      
      // Create a mock services accordion to get children
      const servicesAccordion = new PM2AccordionItem(
        'Services',
        'services',
        vscode.TreeItemCollapsibleState.Expanded
      );
      
      const children = await ext.pm2Root.getAccordionChildren(servicesAccordion);
      let restartedCount = 0;
      
      for (const child of children) {
        try {
          if ((child as any).process) {
            // Individual process
            const process = (child as any).process;
            await execPM2Command(['restart', process.pm_id]);
            restartedCount++;
          } else if ((child as any).group) {
            // Service group - restart all services in the group
            const group = (child as any).group;
            for (const serviceName of group.services) {
              try {
                await execPM2Command(['restart', serviceName]);
                restartedCount++;
              } catch (error) {
                console.error(`Failed to restart service ${serviceName}:`, error);
              }
            }
          }
        } catch (error) {
          console.error('Failed to restart item:', error);
        }
      }
      
      vscode.window.showInformationMessage(`Restarted ${restartedCount} services`);
      ext.pm2Root.refresh();
    });
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to restart services: ${error}`);
  }
} 