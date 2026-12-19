/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { execPM2Command } from '../../utils/pm2Utils';
import { refreshAllProviders } from '../../utils/refreshProviders';

export async function addProcess(): Promise<void> {
  const script = await vscode.window.showInputBox({
    prompt: 'Enter the script path or command to start',
    placeHolder: 'e.g., app.js or "npm start"'
  });

  if (script) {
    const name = await vscode.window.showInputBox({
      prompt: 'Enter a name for the process',
      placeHolder: 'my-app'
    });

    if (name) {
      try {
        await execPM2Command(['start', script, '--name', name]);
        vscode.window.showInformationMessage(`Started ${name}`);
        await refreshAllProviders();
      } catch (error) {
        vscode.window.showErrorMessage(`Failed to start process: ${error}`);
      }
    }
  }
}
