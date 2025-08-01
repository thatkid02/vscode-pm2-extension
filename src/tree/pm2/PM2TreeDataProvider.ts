/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';
import * as cp from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { PM2Process, PM2ConfigFile } from './PM2Types';
import { PM2ProcessItem } from './PM2ProcessItem';
import { PM2ConfigItem } from './PM2ConfigItem';
import { PM2ServiceGroup } from './PM2ServiceGroup';
import { PM2ServiceGroupItem } from './PM2ServiceGroupItem';
import { PM2AccordionItem } from './PM2AccordionItem';

export class PM2TreeDataProvider implements vscode.TreeDataProvider<PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem | undefined | null | void> = new vscode.EventEmitter<PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem | undefined | null | void> = this._onDidChangeTreeData.event;

  private serviceGroups: PM2ServiceGroup[] = [];
  private searchFilter = {
    registeredServices: '',
    services: ''
  };

  constructor() {
    this.loadServiceGroups();
  }

  refresh(): void {
    this.loadServiceGroups();
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem): Promise<(PM2AccordionItem | PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem)[]> {
    if (!element) {
      // Root level - show accordion sections
      return this.getAccordionSections();
    } else if (element instanceof PM2AccordionItem) {
      // Show content within accordion sections
      return this.getAccordionChildren(element);
    } else if (element instanceof PM2ServiceGroupItem) {
      // Show services within a group
      return this.getGroupChildren(element.group);
    }
    
    return [];
  }

  private async getAccordionSections(): Promise<PM2AccordionItem[]> {
    const sections: PM2AccordionItem[] = [];

    // Get counts for each section
    const [processes, configs] = await Promise.all([
      this.getPM2Processes(),
      this.getPM2ConfigFiles()
    ]);

    // Get workspace folder name
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    const workspaceName = workspaceFolder ? workspaceFolder.name : 'Workspace';

    // Workspace folder accordion (configs that are not running)
    sections.push(new PM2AccordionItem(
      workspaceName,
      'registeredServices',
      vscode.TreeItemCollapsibleState.Expanded,
      configs.length
    ));

    // Services accordion (processes and groups)
    const ungroupedProcesses = this.getUngroupedProcesses(processes);
    const servicesCount = ungroupedProcesses.length + this.serviceGroups.length;
    sections.push(new PM2AccordionItem(
      'services',
      'services',
      vscode.TreeItemCollapsibleState.Expanded,
      servicesCount
    ));

    return sections;
  }

  private getUngroupedProcesses(processes: PM2Process[]): PM2Process[] {
    const groupedServices = new Set<string>();
    this.serviceGroups.forEach(group => {
      group.services.forEach(service => groupedServices.add(service));
    });

    return processes.filter(process => !groupedServices.has(process.name));
  }

  public async getAccordionChildren(accordion: PM2AccordionItem): Promise<(PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem)[]> {
    switch (accordion.type) {
      case 'registeredServices':
        return this.getFilteredRegisteredServices();
      case 'services':
        return this.getFilteredServices();
      default:
        return [];
    }
  }

  private async getFilteredRegisteredServices(): Promise<PM2ConfigItem[]> {
    const filter = this.searchFilter.registeredServices.toLowerCase();
    const configs = await this.getPM2ConfigFiles();

    // Filter configs (these are services that can be started but aren't running)
    const filteredConfigs = filter 
      ? configs.filter(config => config.name.toLowerCase().includes(filter))
      : configs;
    
    return filteredConfigs.map(config => new PM2ConfigItem(config, vscode.TreeItemCollapsibleState.None));
  }

  private async getFilteredServices(): Promise<(PM2ProcessItem | PM2ServiceGroupItem)[]> {
    const filter = this.searchFilter.services.toLowerCase();
    const processes = await this.getPM2Processes();
    const items: (PM2ProcessItem | PM2ServiceGroupItem)[] = [];

    // Add service groups first
    const filteredGroups = filter 
      ? this.serviceGroups.filter(group => group.name.toLowerCase().includes(filter))
      : this.serviceGroups;
    
    filteredGroups.forEach(group => 
      items.push(new PM2ServiceGroupItem(group, vscode.TreeItemCollapsibleState.Collapsed))
    );

    // Add ungrouped processes
    const groupedServices = new Set<string>();
    this.serviceGroups.forEach(group => {
      group.services.forEach(service => groupedServices.add(service));
    });

    const filteredProcesses = filter 
      ? processes.filter(process => process.name.toLowerCase().includes(filter))
      : processes;

    filteredProcesses
      .filter(process => !groupedServices.has(process.name))
      .forEach(process => items.push(new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None)));

    return items;
  }

  // Search methods
  public searchRegisteredServices(query: string): void {
    this.searchFilter.registeredServices = query;
    this.refresh();
  }

  public searchServices(query: string): void {
    this.searchFilter.services = query;
    this.refresh();
  }

  public clearAllSearches(): void {
    this.searchFilter = {
      registeredServices: '',
      services: ''
    };
    this.refresh();
  }

  private async getRootChildren(): Promise<(PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem)[]> {
    try {
      const [processes, configs] = await Promise.all([
        this.getPM2Processes(),
        this.getPM2ConfigFiles()
      ]);

      const items: (PM2ProcessItem | PM2ConfigItem | PM2ServiceGroupItem)[] = [];
      
      // Load service groups
      await this.loadServiceGroups();
      
      // Add service groups first
      if (this.serviceGroups.length > 0) {
        const groupItems = this.serviceGroups.map(group => new PM2ServiceGroupItem(group, vscode.TreeItemCollapsibleState.Collapsed));
        items.push(...groupItems);
      }
      
      // Get grouped service names
      const groupedServices = new Set<string>();
      this.serviceGroups.forEach(group => {
        group.services.forEach(service => groupedServices.add(service));
      });
      
      // Add ungrouped running processes
      const ungroupedProcesses = processes.filter(process => !groupedServices.has(process.name));
      const processItems = ungroupedProcesses.map((process: PM2Process) => new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None));
      items.push(...processItems);
      
      // Add available config files if any (these are always ungrouped)
      if (configs.length > 0) {
        const configItems = configs.map((config: PM2ConfigFile) => new PM2ConfigItem(config, vscode.TreeItemCollapsibleState.None));
        items.push(...configItems);
      }
      
      return items;
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to get PM2 data: ${error}`);
      return [];
    }
  }

  private async getGroupChildren(group: PM2ServiceGroup): Promise<PM2ProcessItem[]> {
    try {
      const processes = await this.getPM2Processes();
      const groupProcesses = processes.filter(process => group.services.includes(process.name));
      return groupProcesses.map(process => new PM2ProcessItem(process, vscode.TreeItemCollapsibleState.None));
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to get group children: ${error}`);
      return [];
    }
  }

  public getPM2Processes(): Promise<PM2Process[]> {
    return new Promise((resolve, reject) => {
      cp.exec('pm2 jlist', (error, stdout, stderr) => {
        if (error) {
          if (error.message.includes('command not found')) {
            vscode.window.showErrorMessage('PM2 is not installed or not in PATH');
          }
          reject(error);
          return;
        }

        try {
          const data = JSON.parse(stdout);
          const processes: PM2Process[] = data.map((item: any) => ({
            pm_id: item.pm_id,
            name: item.name,
            status: item.pm2_env.status,
            pid: item.pid,
            cpu: item.monit.cpu,
            memory: item.monit.memory,
            uptime: item.pm2_env.pm_uptime,
            restarts: item.pm2_env.restart_time
          }));
          resolve(processes);
        } catch (parseError) {
          reject(parseError);
        }
      });
    });
  }

  public async getPM2ConfigFiles(): Promise<PM2ConfigFile[]> {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) {
      return [];
    }

    const configs: PM2ConfigFile[] = [];

    for (const folder of workspaceFolders) {
      const folderPath = folder.uri.fsPath;
      
      // Look for .pm2 files
      const pm2Files = await this.findPM2Files(folderPath);
      for (const file of pm2Files) {
        const configName = await this.getConfigName(file) || path.basename(path.dirname(file));
        configs.push({
          name: configName,
          path: file,
          type: 'ecosystem'
        });
      }

      // Look for ecosystem.config.js files
      const ecosystemFiles = await this.findFiles(folderPath, ['ecosystem.config.js', 'ecosystem.config.json']);
      for (const file of ecosystemFiles) {
        const configName = await this.getConfigName(file) || path.basename(path.dirname(file));
        configs.push({
          name: configName,
          path: file,
          type: 'ecosystem'
        });
      }

      // Look for package.json files with PM2 scripts
      const packageFiles = await this.findFiles(folderPath, ['package.json']);
      for (const file of packageFiles) {
        if (await this.hasPM2Scripts(file)) {
          configs.push({
            name: `${path.basename(path.dirname(file))}/package.json`,
            path: file,
            type: 'package'
          });
        }
      }
    }

    return configs;
  }

  private async findFiles(dirPath: string, patterns: string[]): Promise<string[]> {
    const files: string[] = [];
    
    try {
      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isFile() && patterns.includes(entry.name)) {
          files.push(fullPath);
        } else if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          // Recursively search subdirectories (but skip hidden dirs and node_modules)
          const subFiles = await this.findFiles(fullPath, patterns);
          files.push(...subFiles);
        }
      }
    } catch (error) {
      // Ignore errors (e.g., permission denied)
    }
    
    return files;
  }

  private async findPM2Files(dirPath: string): Promise<string[]> {
    const files: string[] = [];
    
    try {
      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isFile() && entry.name.includes('.pm2')) {
          files.push(fullPath);
        } else if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          // Recursively search subdirectories (but skip hidden dirs and node_modules)
          const subFiles = await this.findPM2Files(fullPath);
          files.push(...subFiles);
        }
      }
    } catch (error) {
      // Ignore errors (e.g., permission denied)
    }
    
    return files;
  }

  private async hasPM2Scripts(packageJsonPath: string): Promise<boolean> {
    try {
      const content = await fs.promises.readFile(packageJsonPath, 'utf8');
      const packageJson = JSON.parse(content);
      
      if (packageJson.scripts) {
        const scripts = Object.values(packageJson.scripts) as string[];
        return scripts.some(script => script.includes('pm2'));
      }
    } catch (error) {
      // Ignore errors
    }
    
    return false;
  }

  private async getConfigName(configPath: string): Promise<string | null> {
    try {
      const content = await fs.promises.readFile(configPath, 'utf8');
      const ext = path.extname(configPath).toLowerCase();
      
      let config: any;
      
      if (ext === '.json') {
        config = JSON.parse(content);
      } else if (ext === '.js' || configPath.includes('.pm2')) {
        // For JS files and .pm2 files, try to extract name from common patterns
        // Look for name property in various formats
        const nameMatches = content.match(/name\s*:\s*['"`]([^'"`]+)['"`]/);
        if (nameMatches) {
          return nameMatches[1];
        }
        
        // Look for apps array with name
        const appsMatch = content.match(/apps\s*:\s*\[\s*\{[^}]*name\s*:\s*['"`]([^'"`]+)['"`]/);
        if (appsMatch) {
          return appsMatch[1];
        }
        
        // Try to evaluate as module.exports for JS files
        if (ext === '.js') {
          try {
            // Simple evaluation for basic JS config files
            const moduleExports = eval(content.replace(/module\.exports\s*=/, ''));
            if (moduleExports) {
              if (moduleExports.name) {
                return moduleExports.name;
              }
              if (moduleExports.apps && moduleExports.apps[0] && moduleExports.apps[0].name) {
                return moduleExports.apps[0].name;
              }
            }
          } catch (evalError) {
            // If eval fails, continue with regex parsing
          }
        }
        
        return null;
      }
      
      // For JSON configs
      if (config) {
        if (config.name) {
          return config.name;
        }
        if (config.apps && config.apps[0] && config.apps[0].name) {
          return config.apps[0].name;
        }
      }
      
    } catch (error) {
      // Ignore errors and fall back to directory name
    }
    
    return null;
  }

  private async loadServiceGroups(): Promise<void> {
    try {
      const workspaceFolders = vscode.workspace.workspaceFolders;
      if (!workspaceFolders) {
        return;
      }

      const groupsFilePath = path.join(workspaceFolders[0].uri.fsPath, '.vscode', 'pm2-service-groups.json');
      
      if (await this.fileExists(groupsFilePath)) {
        const content = await fs.promises.readFile(groupsFilePath, 'utf8');
        const config = JSON.parse(content);
        this.serviceGroups = config.groups || [];
      } else {
        // Auto-detect service groups from similar named processes
        await this.autoDetectServiceGroups();
      }
    } catch (error) {
      // Ignore errors and use empty groups
      this.serviceGroups = [];
    }
  }

  private async autoDetectServiceGroups(): Promise<void> {
    try {
      const processes = await this.getPM2Processes();
      const groupMap = new Map<string, string[]>();

      // Group processes by common prefixes
      processes.forEach(process => {
        const parts = process.name.split('-');
        if (parts.length > 1) {
          const prefix = parts[0];
          if (!groupMap.has(prefix)) {
            groupMap.set(prefix, []);
          }
          groupMap.get(prefix)!.push(process.name);
        }
      });

      // Create groups for prefixes with multiple services
      this.serviceGroups = [];
      groupMap.forEach((services, prefix) => {
        if (services.length > 1) {
          this.serviceGroups.push({
            name: `${prefix} services`,
            services: services,
            type: 'detected',
            description: `Auto-detected group for ${prefix}-* services`
          });
        }
      });
    } catch (error) {
      this.serviceGroups = [];
    }
  }

  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.promises.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  public async saveServiceGroups(): Promise<void> {
    try {
      const workspaceFolders = vscode.workspace.workspaceFolders;
      if (!workspaceFolders) {
        return;
      }

      const vscodeDir = path.join(workspaceFolders[0].uri.fsPath, '.vscode');
      await fs.promises.mkdir(vscodeDir, { recursive: true });
      
      const groupsFilePath = path.join(vscodeDir, 'pm2-service-groups.json');
      const config = { groups: this.serviceGroups };
      
      await fs.promises.writeFile(groupsFilePath, JSON.stringify(config, null, 2));
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to save service groups: ${error}`);
    }
  }

  public addServiceGroup(group: PM2ServiceGroup): void {
    this.serviceGroups.push(group);
    this.saveServiceGroups();
    this.refresh();
  }

  public removeServiceGroup(groupName: string): void {
    this.serviceGroups = this.serviceGroups.filter(group => group.name !== groupName);
    this.saveServiceGroups();
    this.refresh();
  }

  public getServiceGroups(): PM2ServiceGroup[] {
    return this.serviceGroups;
  }

  // Public method for accessing PM2 processes from commands
  public async getPM2ProcessesPublic(): Promise<PM2Process[]> {
    return this.getPM2Processes();
  }
}
