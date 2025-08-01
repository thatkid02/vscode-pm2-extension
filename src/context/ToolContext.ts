import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { ext } from '../extensionVariables';

export interface PM2ExtensionContext {
  workspaceInfo: WorkspaceInfo;
  pm2Processes: PM2ProcessInfo[];
  configFiles: ConfigFileInfo[];
  serviceGroups: ServiceGroupInfo[];
  recentCommands: string[];
  activeFiles: string[];
}

export interface WorkspaceInfo {
  name: string;
  path: string;
  folders: string[];
}

export interface PM2ProcessInfo {
  name: string;
  status: string;
  cpu: number;
  memory: number;
  pid?: number;
  uptime?: number;
  restarts: number;
}

export interface ConfigFileInfo {
  name: string;
  path: string;
  type: 'ecosystem' | 'package' | 'script';
  content?: string;
}

export interface ServiceGroupInfo {
  name: string;
  services: string[];
  type: 'custom' | 'detected';
  description?: string;
}

export class PM2ContextProvider {
  static async getExtensionContext(): Promise<PM2ExtensionContext> {
    const workspaceInfo = await this.getWorkspaceInfo();
    const pm2Processes = await this.getPM2ProcessInfo();
    const configFiles = await this.getConfigFileInfo();
    const serviceGroups = await this.getServiceGroupInfo();
    const recentCommands = await this.getRecentCommands();
    const activeFiles = await this.getActiveFiles();

    return {
      workspaceInfo,
      pm2Processes,
      configFiles,
      serviceGroups,
      recentCommands,
      activeFiles
    };
  }

  private static async getWorkspaceInfo(): Promise<WorkspaceInfo> {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
      return {
        name: 'No Workspace',
        path: '',
        folders: []
      };
    }

    const primaryFolder = workspaceFolders[0];
    return {
      name: primaryFolder.name,
      path: primaryFolder.uri.fsPath,
      folders: workspaceFolders.map(folder => folder.uri.fsPath)
    };
  }

  private static async getPM2ProcessInfo(): Promise<PM2ProcessInfo[]> {
    try {
      if (!ext.pm2Root) {
        return [];
      }

      const processes = await ext.pm2Root.getPM2Processes();
      return processes.map(process => ({
        name: process.name,
        status: process.status,
        cpu: process.cpu,
        memory: process.memory,
        pid: process.pid,
        uptime: process.uptime,
        restarts: process.restarts
      }));
    } catch (error) {
      return [];
    }
  }

  private static async getConfigFileInfo(): Promise<ConfigFileInfo[]> {
    try {
      if (!ext.pm2Root) {
        return [];
      }

      const configs = await ext.pm2Root.getPM2ConfigFiles();
      const configInfos: ConfigFileInfo[] = [];

      for (const config of configs) {
        try {
          const content = await fs.promises.readFile(config.path, 'utf8');
          configInfos.push({
            name: config.name,
            path: config.path,
            type: config.type,
            content: content.substring(0, 1000) // Limit content size
          });
        } catch (error) {
          configInfos.push({
            name: config.name,
            path: config.path,
            type: config.type
          });
        }
      }

      return configInfos;
    } catch (error) {
      return [];
    }
  }

  private static async getServiceGroupInfo(): Promise<ServiceGroupInfo[]> {
    try {
      if (!ext.pm2Root) {
        return [];
      }

      const groups = ext.pm2Root.getServiceGroups();
      return groups.map(group => ({
        name: group.name,
        services: group.services,
        type: group.type,
        description: group.description
      }));
    } catch (error) {
      return [];
    }
  }

  private static async getRecentCommands(): Promise<string[]> {
    // Get recent commands from workspace state
    const workspaceState = ext.context.workspaceState;
    return workspaceState.get('pm2.recentCommands', []);
  }

  private static async getActiveFiles(): Promise<string[]> {
    const activeFiles: string[] = [];
    
    // Get currently open editors
    const visibleEditors = vscode.window.visibleTextEditors;
    visibleEditors.forEach(editor => {
      if (editor.document.uri.scheme === 'file') {
        activeFiles.push(editor.document.uri.fsPath);
      }
    });

    return activeFiles;
  }

  static async getPm2ConfigPaths(): Promise<string[]> {
    const configFiles = await this.getConfigFileInfo();
    return configFiles.map(config => config.path);
  }

  static async addRecentCommand(command: string): Promise<void> {
    const workspaceState = ext.context.workspaceState;
    const recentCommands = workspaceState.get('pm2.recentCommands', []) as string[];
    
    // Add to beginning and limit to 10 commands
    const updatedCommands = [command, ...recentCommands.filter(cmd => cmd !== command)].slice(0, 10);
    await workspaceState.update('pm2.recentCommands', updatedCommands);
  }

  static formatContextForLLM(context: PM2ExtensionContext): string {
    return `PM2 Manager Extension Context:

WORKSPACE:
- Name: ${context.workspaceInfo.name}
- Path: ${context.workspaceInfo.path}
- Folders: ${context.workspaceInfo.folders.length}

RUNNING PROCESSES (${context.pm2Processes.length}):
${context.pm2Processes.map(proc => 
  `- ${proc.name}: ${proc.status} (CPU: ${proc.cpu}%, Memory: ${Math.round(proc.memory / 1024 / 1024)}MB, Restarts: ${proc.restarts})`
).join('\n')}

CONFIGURATION FILES (${context.configFiles.length}):
${context.configFiles.map(config => 
  `- ${config.name} (${config.type}): ${config.path}`
).join('\n')}

SERVICE GROUPS (${context.serviceGroups.length}):
${context.serviceGroups.map(group => 
  `- ${group.name} (${group.type}): [${group.services.join(', ')}]`
).join('\n')}

RECENT COMMANDS: ${context.recentCommands.join(', ')}

ACTIVE FILES (${context.activeFiles.length}):
${context.activeFiles.map(file => `- ${path.basename(file)}`).join('\n')}
`;
  }
}

