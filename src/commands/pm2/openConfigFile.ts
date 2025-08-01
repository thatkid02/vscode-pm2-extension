/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ConfigItem } from '../../tree/pm2/PM2ConfigItem';

export async function openConfigFile(item: PM2ConfigItem): Promise<void> {
  try {
    const uri = vscode.Uri.file(item.config.path);
    const document = await vscode.workspace.openTextDocument(uri);
    await vscode.window.showTextDocument(document, vscode.ViewColumn.Active);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to open config file: ${error}`);
  }
}
