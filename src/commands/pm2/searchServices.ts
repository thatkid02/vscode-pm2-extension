/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from '../../extensionVariables';

export async function searchServices(): Promise<void> {
  const query = await vscode.window.showInputBox({
    prompt: 'Search services and service groups',
    placeHolder: 'Enter service or group name to filter...',
    value: ''
  });
  
  if (query !== undefined) {
    ext.pm2Root.searchServices(query);
  }
}
