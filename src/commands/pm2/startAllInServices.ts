/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2AccordionItem } from '../../tree/pm2/PM2AccordionItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function startAllInServices(): Promise<void> {
  try {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to start all stopped processes and service groups?',
      'Start All', 'Cancel'
    );
    
    if (confirm !== 'Start All') {
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Starting all services...',
      cancellable: false
    }, async () => {
      
      // Create a mock services accordion to get children
      const servicesAccordion = new PM2AccordionItem(
        'Services',
        'services',
        vscode.TreeItemCollapsibleState.Expanded
      );
      
      const children = await ext.pm2Root.getAccordionChildren(servicesAccordion);
      let startedCount = 0;
      
      for (const child of children) {
        try {
          if ((child as any).process) {
            // Individual process
            const process = (child as any).process;
            if (process.status !== 'online') {
              await execPM2Command(['start', process.pm_id]);
              startedCount++;
            }
          } else if ((child as any).group) {
            // Service group - start all services in the group
            const group = (child as any).group;
            for (const serviceName of group.services) {
              try {
                await execPM2Command(['start', serviceName]);
                startedCount++;
              } catch (error) {
                console.error(`Failed to start service ${serviceName}:`, error);
              }
            }
          }
        } catch (error) {
          console.error('Failed to start item:', error);
        }
      }
      
      vscode.window.showInformationMessage(`Started ${startedCount} services`);
      ext.pm2Root.refresh();
    });
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to start services: ${error}`);
  }
} 