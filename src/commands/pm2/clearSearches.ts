/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from '../../extensionVariables';

export async function clearSearches(): Promise<void> {
  ext.pm2Root.clearAllSearches();
  vscode.window.showInformationMessage('Search filters cleared');
}
