/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { execPM2Command } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

export async function stopAll(): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    'Are you sure you want to stop all PM2 processes?',
    'Stop All', 'Cancel'
  );
  
  if (confirm === 'Stop All') {
    try {
      await execPM2Command(['stop', 'all']);
      vscode.window.showInformationMessage('Stopped all PM2 processes');
      await refreshAllProviders();
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to stop all processes: ${error}`);
    }
  }
}
