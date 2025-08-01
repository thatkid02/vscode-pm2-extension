import * as assert from 'assert';
import * as vscode from 'vscode';
import { PM2ProcessItem } from '../tree/pm2/PM2ProcessItem';
import { PM2ConfigItem } from '../tree/pm2/PM2ConfigItem';
import { PM2ServiceGroupItem } from '../tree/pm2/PM2ServiceGroupItem';
import { PM2AccordionItem } from '../tree/pm2/PM2AccordionItem';

suite('Tree Items Tests', () => {
  suite('PM2ProcessItem', () => {
    test('should create process item for running process', () => {
      const mockProcess = {
        pm_id: 1,
        name: 'test-app',
        status: 'online',
        cpu: 15.5,
        memory: 104857600, // 100MB
        restarts: 2
      };
      
      const item = new PM2ProcessItem(mockProcess, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.label, 'test-app');
      assert.strictEqual(item.tooltip, 'test-app (online)');
      assert.strictEqual(item.description, 'online • CPU: 15.5% • Memory: 100MB');
      assert.strictEqual(item.contextValue, 'pm2Process:running');
      assert.ok(item.iconPath instanceof vscode.ThemeIcon);
      assert.strictEqual((item.iconPath as vscode.ThemeIcon).id, 'play-circle');
    });

    test('should create process item for stopped process', () => {
      const mockProcess = {
        pm_id: 2,
        name: 'stopped-app',
        status: 'stopped',
        cpu: 0,
        memory: 0,
        restarts: 0
      };
      
      const item = new PM2ProcessItem(mockProcess, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.contextValue, 'pm2Process:stopped');
      assert.strictEqual((item.iconPath as vscode.ThemeIcon).id, 'stop-circle');
    });

    test('should format memory correctly', () => {
      const mockProcess = {
        pm_id: 3,
        name: 'memory-test',
        status: 'online',
        cpu: 5,
        memory: 2147483648, // 2GB
        restarts: 0
      };
      
      const item = new PM2ProcessItem(mockProcess, vscode.TreeItemCollapsibleState.None);
      
             assert.ok(typeof item.description === 'string' && item.description.includes('Memory: 2048MB'));
    });
  });

  suite('PM2ConfigItem', () => {
    test('should create config item for ecosystem file', () => {
      const mockConfig = {
        name: 'my-ecosystem',
        path: '/path/to/ecosystem.config.js',
        type: 'ecosystem' as const
      };
      
      const item = new PM2ConfigItem(mockConfig, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.label, 'my-ecosystem');
      assert.strictEqual(item.tooltip, 'my-ecosystem (ecosystem)');
      assert.strictEqual(item.description, 'ecosystem');
      assert.strictEqual(item.contextValue, 'pm2Config:ecosystem');
      assert.strictEqual((item.iconPath as vscode.ThemeIcon).id, 'settings-gear');
    });

    test('should create config item for package.json', () => {
      const mockConfig = {
        name: 'package-config',
        path: '/path/to/package.json',
        type: 'package' as const
      };
      
      const item = new PM2ConfigItem(mockConfig, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.contextValue, 'pm2Config:package');
      assert.strictEqual((item.iconPath as vscode.ThemeIcon).id, 'package');
    });

    test('should create config item for script file', () => {
      const mockConfig = {
        name: 'script-config',
        path: '/path/to/script.js',
        type: 'script' as const
      };
      
      const item = new PM2ConfigItem(mockConfig, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.contextValue, 'pm2Config:script');
      assert.strictEqual((item.iconPath as vscode.ThemeIcon).id, 'file-code');
    });
  });

  suite('PM2ServiceGroupItem', () => {
    test('should create service group item', () => {
      const mockGroup = {
        id: 'group-1',
        name: 'Web Services',
        type: 'custom' as const,
        services: ['app1', 'app2']
      };
      
      const item = new PM2ServiceGroupItem(mockGroup, vscode.TreeItemCollapsibleState.Collapsed);
      
      assert.strictEqual(item.label, 'Web Services');
      assert.strictEqual(item.tooltip, 'Web Services (2 services)');
      assert.strictEqual(item.description, '2 services');
      assert.strictEqual(item.contextValue, 'pm2ServiceGroup:custom');
      assert.strictEqual(item.collapsibleState, vscode.TreeItemCollapsibleState.Collapsed);
    });

    test('should handle empty service group', () => {
      const mockGroup = {
        id: 'empty-group',
        name: 'Empty Group',
        type: 'custom' as const,
        services: []
      };
      
      const item = new PM2ServiceGroupItem(mockGroup, vscode.TreeItemCollapsibleState.None);
      
      assert.strictEqual(item.description, '0 services');
      assert.strictEqual(item.tooltip, 'Empty Group (0 services)');
    });
  });

  suite('PM2AccordionItem', () => {
         test('should create accordion item for registered services section', () => {
       const item = new PM2AccordionItem(
         'Registered Services',
         'registeredServices',
         vscode.TreeItemCollapsibleState.Expanded
       );
       
       assert.strictEqual(item.label, 'Registered Services');
       assert.strictEqual(item.contextValue, 'pm2Accordion:registeredServices');
       assert.strictEqual(item.collapsibleState, vscode.TreeItemCollapsibleState.Expanded);
       assert.ok(item.iconPath instanceof vscode.ThemeIcon);
     });

    test('should create accordion item for services section', () => {
      const item = new PM2AccordionItem(
        'Services',
        'services',
        vscode.TreeItemCollapsibleState.Collapsed
      );
      
      assert.strictEqual(item.contextValue, 'pm2Accordion:services');
    });
  });
}); 