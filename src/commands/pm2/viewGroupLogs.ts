/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ServiceGroupItem } from '../../tree/pm2/PM2ServiceGroupItem';
import { quoteShellArg } from '../../utils/pm2Utils';

export async function viewGroupLogs(item: PM2ServiceGroupItem): Promise<void> {
  try {
    if (item.group.services.length === 0) {
      vscode.window.showInformationMessage('No services in this group');
      return;
    }
    
    // Ask user which approach they prefer
    const choice = await vscode.window.showQuickPick([
      {
        label: 'Combined Logs',
        description: 'View logs from all services in one terminal',
        detail: 'Uses pm2 logs with process names'
      },
      {
        label: 'Individual Terminals',
        description: 'Open separate terminal for each service',
        detail: 'Creates one terminal per service'
      }
    ], {
      placeHolder: `View logs for ${item.group.name} (${item.group.services.length} services)`
    });
    
    if (!choice) {
      return;
    }
    
    if (choice.label === 'Combined Logs') {
      // Create single terminal with combined logs
      const terminal = vscode.window.createTerminal(`PM2 Group Logs - ${item.group.name}`);
      const serviceNames = item.group.services.map(quoteShellArg).join(' ');
      terminal.sendText(`pm2 logs ${serviceNames} --lines 50`);
      terminal.show();
    } else {
      // Create individual terminals for each service
      for (const serviceName of item.group.services) {
        const terminal = vscode.window.createTerminal(`PM2 Logs - ${serviceName}`);
        terminal.sendText(`pm2 logs ${quoteShellArg(serviceName)} --lines 50`);
        if (item.group.services.indexOf(serviceName) === 0) {
          terminal.show(); // Show only the first terminal
        }
      }
      
      vscode.window.showInformationMessage(
        `Opened ${item.group.services.length} log terminals for "${item.group.name}"`
      );
    }
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to view group logs: ${error}`);
  }
}
