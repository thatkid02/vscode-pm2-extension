/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function restartServiceGroup(item: PM2ServiceGroupItem): Promise<void> {
  try {
    const promises = item.group.services.map(serviceName => 
      execPM2Command(`restart ${serviceName}`).catch(error => {
        vscode.window.showWarningMessage(`Failed to restart ${serviceName}: ${error}`);
      })
    );
    
    await Promise.allSettled(promises);
    vscode.window.showInformationMessage(`Restarted service group: ${item.group.name}`);
    ext.pm2Root.refresh();
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to restart service group: ${error}`);
  }
}
