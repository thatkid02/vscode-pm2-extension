/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { ExtensionContext, OutputChannel, TreeView } from 'vscode';
import { PM2TreeDataProvider } from './tree/pm2/PM2TreeDataProvider';
import { PM2ProcessesDataProvider } from './tree/pm2/providers/PM2ProcessesDataProvider';
import { PM2ConfigsDataProvider } from './tree/pm2/providers/PM2ConfigsDataProvider';
import { PM2ServiceGroupsDataProvider } from './tree/pm2/providers/PM2ServiceGroupsDataProvider';

/**
 * Namespace for common variables used throughout the extension. They must be initialized in the activate() method of extension.ts
 */
export namespace ext {
    export let context: ExtensionContext;
    export let outputChannel: OutputChannel;

    export let pm2Root: PM2TreeDataProvider;
    export let pm2TreeView: TreeView<any>;
    export let processesProvider: PM2ProcessesDataProvider;
    export let configsProvider: PM2ConfigsDataProvider;
    export let serviceGroupsProvider: PM2ServiceGroupsDataProvider;

    export const prefix: string = 'pm2';
}
