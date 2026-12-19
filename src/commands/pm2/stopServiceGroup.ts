/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function stopServiceGroup(item: PM2ServiceGroupItem): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    `Are you sure you want to stop all services in group "${item.group.name}"?`,
    'Stop Group', 'Cancel'
  );
  
  if (confirm === 'Stop Group') {
    try {
      const promises = item.group.services.map(serviceName => 
        execPM2Command(['stop', serviceName]).catch(error => {
          vscode.window.showWarningMessage(`Failed to stop ${serviceName}: ${error}`);
        })
      );
      
      await Promise.allSettled(promises);
      vscode.window.showInformationMessage(`Stopped service group: ${item.group.name}`);
      ext.pm2Root.refresh();
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to stop service group: ${error}`);
    }
  }
}
