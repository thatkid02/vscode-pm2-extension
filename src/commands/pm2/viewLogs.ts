/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { quoteShellArg } from '../../utils/pm2Utils';

export async function viewLogs(item: PM2ProcessItem): Promise<void> {
  const terminal = vscode.window.createTerminal(`PM2 Logs - ${item.process.name}`);
  terminal.sendText(`pm2 logs ${quoteShellArg(item.process.name)} --lines 100`);
  terminal.show();
}
