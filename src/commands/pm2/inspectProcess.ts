/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { execPM2Command } from '../../utils/pm2Utils';

export async function inspectProcess(item: PM2ProcessItem): Promise<void> {
  try {
    const processInfo = await execPM2Command(`show ${item.process.pm_id}`);
    
    // Create a new document to show the process information
    const doc = await vscode.workspace.openTextDocument({
      content: processInfo,
      language: 'text'
    });
    
    await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to inspect process: ${error}`);
  }
}
