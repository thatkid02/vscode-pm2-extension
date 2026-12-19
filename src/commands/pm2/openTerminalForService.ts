/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { quoteShellArg } from '../../utils/pm2Utils';

export async function openTerminalForService(item: PM2ProcessItem): Promise<void> {
  try {
    const process = item.process;
    const terminal = vscode.window.createTerminal({
      name: `PM2 - ${process.name}`,
      cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
    });

    // Send useful PM2 commands for this specific process
    const name = quoteShellArg(process.name);
    terminal.sendText(`echo ${quoteShellArg(`=== PM2 Terminal for ${process.name} (ID: ${process.pm_id}) ===`)}`);
    terminal.sendText(`echo ${quoteShellArg('Quick commands:')}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 logs ${name} --lines 50    # View logs`)}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 monit ${name}             # Monitor process`)}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 show ${name}              # Show detailed info`)}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 restart ${name}           # Restart process`)}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 stop ${name}              # Stop process`)}`);
    terminal.sendText(`echo ${quoteShellArg(`  pm2 delete ${name}            # Delete process`)}`);
    terminal.sendText(`echo ""`);
    terminal.sendText(`echo ${quoteShellArg(`Current status: ${process.status}`)}`);

    if (process.status === 'online') {
      terminal.sendText(`echo ${quoteShellArg(`CPU: ${process.cpu}% | Memory: ${Math.round(process.memory / 1024 / 1024)}MB | Restarts: ${process.restarts}`)}`);
    }

    terminal.sendText(`echo ${quoteShellArg("Type 'pm2 list' to see all processes")}`);
    terminal.sendText(`echo ""`);

    terminal.show();

    vscode.window.showInformationMessage(`Opened terminal for ${process.name}`);
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to open terminal: ${error}`);
  }
}
