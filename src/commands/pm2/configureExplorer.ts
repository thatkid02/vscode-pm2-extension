/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

export async function configureExplorer(): Promise<void> {
  // Open settings focused on PM2 extension
  await vscode.commands.executeCommand('workbench.action.openSettings', '@ext:pm2-manager');
  
  vscode.window.showInformationMessage('PM2 Manager settings opened. You can configure the explorer behavior here.');
} 