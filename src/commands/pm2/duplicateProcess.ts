/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { PM2ProcessItem } from '../../tree/pm2/PM2ProcessItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function duplicateProcess(item: PM2ProcessItem): Promise<void> {
  try {
    const process = item.process;
    
    // Get process details to duplicate
    const processInfo = await execPM2Command(`show ${process.pm_id}`);
    
    // Ask for new process name
    const newName = await vscode.window.showInputBox({
      prompt: `Enter name for duplicate of "${process.name}"`,
      placeHolder: `${process.name}-copy`,
      value: `${process.name}-copy`,
      validateInput: (value) => {
        if (!value.trim()) {
          return 'Process name cannot be empty';
        }
        if (value.trim() === process.name) {
          return 'New name must be different from original';
        }
        return null;
      }
    });

    if (!newName) {
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: `Duplicating ${process.name} as ${newName}...`,
      cancellable: false
    }, async () => {
      
      try {
        // Get the script/command from the original process
        // This is a simplified approach - in a real implementation you'd parse the PM2 process info
        const script = await getProcessScript(process.pm_id);
        
        if (script) {
          // Start new process with same script but different name
          await execPM2Command(`start ${script} --name ${newName}`);
          vscode.window.showInformationMessage(`Successfully duplicated ${process.name} as ${newName}`);
        } else {
          // Fallback: just restart with a new name (this won't work for all cases)
          vscode.window.showWarningMessage(
            `Could not determine script for ${process.name}. Please manually start the duplicate process.`
          );
        }
      } catch (error) {
        throw error;
      }
      
      ext.pm2Root.refresh();
    });
    
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to duplicate process: ${error}`);
  }
}

async function getProcessScript(pm_id: number): Promise<string | null> {
  try {
    // Get detailed process information
    const output = await execPM2Command(`show ${pm_id}`);
    
    // Parse the output to extract script path (this is a simplified parser)
    const lines = output.split('\n');
    for (const line of lines) {
      if (line.includes('script path') || line.includes('exec cwd')) {
        // Extract script path from PM2 show output
        const match = line.match(/│\s*script path\s*│\s*(.+?)\s*│/);
        if (match) {
          return match[1].trim();
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get process script:', error);
    return null;
  }
} 