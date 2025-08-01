/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { ext } from '../../extensionVariables';

export async function deleteServiceGroup(item: PM2ServiceGroupItem): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    `Are you sure you want to delete the service group "${item.group.name}"? This will only remove the group, not the services themselves.`,
    'Delete Group', 'Cancel'
  );
  
  if (confirm === 'Delete Group') {
    try {
      ext.pm2Root.removeServiceGroup(item.group.name);
      vscode.window.showInformationMessage(`Deleted service group: ${item.group.name}`);
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to delete service group: ${error}`);
    }
  }
}
