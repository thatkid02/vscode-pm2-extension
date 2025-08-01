/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { ext } from '../extensionVariables';

/**
 * Refresh all PM2 data providers with fresh data
 */
export async function refreshAllProviders(): Promise<void> {
  try {
    // Refresh all providers with fresh data
    const [processes, configs, serviceGroups] = await Promise.all([
      ext.pm2Root.getPM2ProcessesPublic(),
      ext.pm2Root.getPM2ConfigFiles(),
      Promise.resolve(ext.pm2Root.getServiceGroups())
    ]);

    // Update all providers
    ext.processesProvider.setProcesses(processes);
    ext.configsProvider.setConfigs(configs);
    ext.serviceGroupsProvider.setServiceGroups(serviceGroups);
    
    // Also refresh the main provider for any legacy usage
    ext.pm2Root.refresh();
  } catch (error) {
    console.error('Failed to refresh providers:', error);
  }
}
