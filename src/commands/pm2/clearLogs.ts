/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { execPM2Command } from '../../utils/pm2Utils';

export async function clearLogs(): Promise<void> {
  const confirm = await vscode.window.showWarningMessage(
    'Are you sure you want to clear all PM2 logs?',
    'Clear Logs', 'Cancel'
  );

  if (confirm === 'Clear Logs') {
    try {
      await execPM2Command(['flush']);
      vscode.window.showInformationMessage('Cleared all PM2 logs');
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to clear logs: ${error}`);
    }
  }
}
