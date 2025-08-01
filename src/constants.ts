/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { Lazy } from './utils/lazy';

export const configPrefix: string = 'pm2';

// PM2 Configuration file patterns
export const PM2_CONFIG_GLOB_PATTERN = '**/*{.pm2,.pm2.*}*';
export const ECOSYSTEM_GLOB_PATTERN = '**/ecosystem.config.{js,json}';
export const PACKAGE_JSON_GLOB_PATTERN = '**/package.json';

// File search max amount
export const FILE_SEARCH_MAX_RESULT = 1000;

export const extensionId: string = 'thatkid.pm2-manager';

export const extensionVersion = new Lazy<string | undefined>(() => {
    const extension = vscode.extensions.getExtension(extensionId);
    return extension?.packageJSON?.version;
});
