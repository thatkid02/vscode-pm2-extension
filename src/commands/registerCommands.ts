/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import { ext } from '../extensionVariables';
import { refreshProcesses } from './pm2/refreshProcesses';
import { startProcess } from './pm2/startProcess';
import { stopProcess } from './pm2/stopProcess';
import { restartProcess } from './pm2/restartProcess';
import { deleteProcess } from './pm2/deleteProcess';
import { stopAll } from './pm2/stopAll';
import { addProcess } from './pm2/addProcess';
import { viewLogs } from './pm2/viewLogs';
import { startFromConfig } from './pm2/startFromConfig';
import { createServiceGroup } from './pm2/createServiceGroup';
import { startServiceGroup } from './pm2/startServiceGroup';
import { stopServiceGroup } from './pm2/stopServiceGroup';
import { restartServiceGroup } from './pm2/restartServiceGroup';
import { deleteServiceGroup } from './pm2/deleteServiceGroup';
import { renameServiceGroup } from './pm2/renameServiceGroup';
import { addServicesToGroup } from './pm2/addServicesToGroup';
import { removeServicesFromGroup } from './pm2/removeServicesFromGroup';
import { viewGroupLogs } from './pm2/viewGroupLogs';
import { searchRegisteredServices } from './pm2/searchRegisteredServices';
import { searchServices } from './pm2/searchServices';
import { clearSearches } from './pm2/clearSearches';
import { startAllInServices } from './pm2/startAllInServices';
import { stopAllInServices } from './pm2/stopAllInServices';
import { restartAllInServices } from './pm2/restartAllInServices';
import { deleteAllInServices } from './pm2/deleteAllInServices';
import { openTerminalForService } from './pm2/openTerminalForService';
import { duplicateProcess } from './pm2/duplicateProcess';
import { configureExplorer } from './pm2/configureExplorer';
import { showHelp } from './pm2/help';
import { processesGroupBy } from './pm2/processesGroupBy';
import { processesSortBy } from './pm2/processesSortBy';
import { addToServiceGroup } from './pm2/addToServiceGroup';
import { removeFromServiceGroup } from './pm2/removeFromServiceGroup';
import { restartAll } from './pm2/restartAll';
import { deleteAll } from './pm2/deleteAll';
import { inspectProcess } from './pm2/inspectProcess';
import { clearLogs } from './pm2/clearLogs';
import { openConfigFile } from './pm2/openConfigFile';
import { chatParticipant } from './copilot/chatParticipant';
import { quickPM2Help, diagnoseChatAvailability } from './copilot/chatCommands';
import { restartProcessByName, stopProcessByName, viewLogsByName, describeProcessByName } from './copilot/chatProcessCommands';

export async function registerCommands(): Promise<void> {
  ext.context.subscriptions.push(
    vscode.commands.registerCommand('pm2.refreshProcesses', refreshProcesses),
    vscode.commands.registerCommand('pm2.startProcess', startProcess),
    vscode.commands.registerCommand('pm2.stopProcess', stopProcess),
    vscode.commands.registerCommand('pm2.restartProcess', restartProcess),
    vscode.commands.registerCommand('pm2.deleteProcess', deleteProcess),
    vscode.commands.registerCommand('pm2.stopAll', stopAll),
    vscode.commands.registerCommand('pm2.restartAll', restartAll),
    vscode.commands.registerCommand('pm2.deleteAll', deleteAll),
    vscode.commands.registerCommand('pm2.addProcess', addProcess),
    vscode.commands.registerCommand('pm2.viewLogs', viewLogs),
    vscode.commands.registerCommand('pm2.startFromConfig', startFromConfig),
    vscode.commands.registerCommand('pm2.createServiceGroup', createServiceGroup),
    vscode.commands.registerCommand('pm2.startServiceGroup', startServiceGroup),
    vscode.commands.registerCommand('pm2.stopServiceGroup', stopServiceGroup),
    vscode.commands.registerCommand('pm2.restartServiceGroup', restartServiceGroup),
    vscode.commands.registerCommand('pm2.deleteServiceGroup', deleteServiceGroup),
    vscode.commands.registerCommand('pm2.renameServiceGroup', renameServiceGroup),
    vscode.commands.registerCommand('pm2.addServicesToGroup', addServicesToGroup),
    vscode.commands.registerCommand('pm2.removeServicesFromGroup', removeServicesFromGroup),
    vscode.commands.registerCommand('pm2.viewGroupLogs', viewGroupLogs),
    vscode.commands.registerCommand('pm2.searchRegisteredServices', searchRegisteredServices),
    vscode.commands.registerCommand('pm2.searchServices', searchServices),
    vscode.commands.registerCommand('pm2.search', searchServices), // Alias for searchServices
    vscode.commands.registerCommand('pm2.clearSearches', clearSearches),
    vscode.commands.registerCommand('pm2.clearSearch', clearSearches),
    vscode.commands.registerCommand('pm2.startAllInServices', startAllInServices),
    vscode.commands.registerCommand('pm2.stopAllInServices', stopAllInServices),
    vscode.commands.registerCommand('pm2.restartAllInServices', restartAllInServices),
    vscode.commands.registerCommand('pm2.deleteAllInServices', deleteAllInServices),
    vscode.commands.registerCommand('pm2.openTerminalForService', openTerminalForService),
    vscode.commands.registerCommand('pm2.openTerminal', openTerminalForService), // Alias
    vscode.commands.registerCommand('pm2.duplicateProcess', duplicateProcess),
    vscode.commands.registerCommand('pm2.inspect', inspectProcess),
    vscode.commands.registerCommand('pm2.configureExplorer', configureExplorer),
    vscode.commands.registerCommand('pm2.help', showHelp),
    vscode.commands.registerCommand('pm2.processes.groupBy', processesGroupBy),
    vscode.commands.registerCommand('pm2.processes.sortBy', processesSortBy),
    vscode.commands.registerCommand('pm2.addToServiceGroup', addToServiceGroup),
    vscode.commands.registerCommand('pm2.removeFromServiceGroup', removeFromServiceGroup),
    vscode.commands.registerCommand('pm2.clearLogs', clearLogs),
    vscode.commands.registerCommand('pm2.openConfigFile', openConfigFile),
    
    // Chat commands
    vscode.commands.registerCommand('pm2.quickHelp', quickPM2Help),
    vscode.commands.registerCommand('pm2.diagnoseChatAvailability', diagnoseChatAvailability),
    
    // Chat-friendly process commands
    vscode.commands.registerCommand('pm2.chat.restartProcess', (processName: string) => restartProcessByName(processName)),
    vscode.commands.registerCommand('pm2.chat.stopProcess', (processName: string) => stopProcessByName(processName)),
    vscode.commands.registerCommand('pm2.chat.viewLogs', (processName: string) => viewLogsByName(processName)),
    vscode.commands.registerCommand('pm2.chat.describeProcess', (processName: string) => describeProcessByName(processName)),
  );

  // Register chat participant
  const participant = await chatParticipant();
  ext.context.subscriptions.push(
    vscode.chat.createChatParticipant('pm2-manager.pm2', participant)
  );

}
