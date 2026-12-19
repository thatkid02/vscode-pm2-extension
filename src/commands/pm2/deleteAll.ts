/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { execPM2Command } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

export async function deleteAll(): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    'Are you sure you want to delete all PM2 processes? This action cannot be undone.',
    'Delete All', 'Cancel'
  );

  if (confirm === 'Delete All') {
    try {
      await execPM2Command(['delete', 'all']);
      vscode.window.showInformationMessage('Deleted all PM2 processes');
      await refreshAllProviders();
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to delete all processes: ${error}`);
    }
  }
}
