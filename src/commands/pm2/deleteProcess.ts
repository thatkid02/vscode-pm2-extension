/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

export async function deleteProcess(item: PM2ProcessItem): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    `Are you sure you want to delete ${item.process.name}?`,
    'Delete', 'Cancel'
  );
  
  if (confirm === 'Delete') {
    try {
      await execPM2Command(`delete ${item.process.pm_id}`);
      vscode.window.showInformationMessage(`Deleted ${item.process.name}`);
      await refreshAllProviders();
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to delete process: ${error}`);
    }
  }
}
