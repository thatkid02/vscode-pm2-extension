/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

export interface PM2Process {
  pm_id: number;
  name: string;
  status: string;
  pid?: number;
  cpu: number;
  memory: number;
  uptime?: number;
  restarts: number;
}

export interface PM2ConfigFile {
  name: string;
  path: string;
  type: 'ecosystem' | 'package' | 'script';
}
