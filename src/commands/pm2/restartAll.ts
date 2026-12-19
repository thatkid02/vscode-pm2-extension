/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { execPM2Command } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

export async function restartAll(): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    'Are you sure you want to restart all PM2 processes?',
    'Restart All', 'Cancel'
  );

  if (confirm === 'Restart All') {
    try {
      await execPM2Command(['restart', 'all']);
      vscode.window.showInformationMessage('Restarted all PM2 processes');
      await refreshAllProviders();
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to restart all processes: ${error}`);
    }
  }
}
