/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import * as path from 'path';
import { PM2ConfigItem } from '../../tree/pm2/PM2ConfigItem';
import { execPM2Command } from '../../utils/pm2Utils';
import { ext } from '../../extensionVariables';

export async function startFromConfig(item: PM2ConfigItem): Promise<void> {
  try {
    let args: string[];

    if (item.config.type === 'ecosystem') {
      args = ['start', item.config.path];
    } else if (item.config.type === 'package') {
      args = ['start', item.config.path];
    } else if (item.config.type === 'script') {
      args = [
        'start',
        item.config.path,
        '--name',
        path.basename(item.config.path, path.extname(item.config.path)),
      ];
    } else {
      throw new Error(`Unsupported config type: ${item.config.type}`);
    }

    await execPM2Command(args);
    vscode.window.showInformationMessage(`Started ${item.config.name}`);
    ext.pm2Root.refresh();
  } catch (error) {
    vscode.window.showErrorMessage(`Failed to start from config: ${error}`);
  }
}
