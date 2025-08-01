import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { ext } from '../extensionVariables';
import { PM2TreeDataProvider } from '../tree/pm2/PM2TreeDataProvider';
import { PM2AccordionItem } from '../tree/pm2/PM2AccordionItem';

suite('PM2 Manager Extension Test Suite', () => {
  let context: vscode.ExtensionContext;
  let sandbox: sinon.SinonSandbox;

  setup(() => {
    sandbox = sinon.createSandbox();
    context = {
      subscriptions: [],
      workspaceState: {
        get: sandbox.stub(),
        update: sandbox.stub()
      },
      globalState: {
        get: sandbox.stub(),
        update: sandbox.stub()
      },
      extensionPath: '/test/path',
      storagePath: '/test/storage',
      globalStoragePath: '/test/global',
      logPath: '/test/log'
    } as any;
  });

  teardown(() => {
    sandbox.restore();
  });

  suite('Extension Infrastructure', () => {
    test('should have extension variables defined', () => {
      assert.ok(ext !== undefined, 'Extension variables should be available');
    });

    test('should be able to create PM2TreeDataProvider', () => {
      const provider = new PM2TreeDataProvider();
      assert.ok(provider instanceof PM2TreeDataProvider, 'Should create PM2TreeDataProvider instance');
    });

    test('should handle extension context properly', () => {
      // Test that we can set up extension context
      ext.context = context;
      assert.strictEqual(ext.context, context, 'Extension context should be settable');
    });
  });

  suite('Tree Data Provider', () => {
    test('should create tree data provider', () => {
      const provider = new PM2TreeDataProvider();
      assert.ok(provider.getTreeItem, 'Should have getTreeItem method');
      assert.ok(provider.getChildren, 'Should have getChildren method');
      assert.ok(provider.refresh, 'Should have refresh method');
    });

    test('should handle tree item creation', () => {
      const provider = new PM2TreeDataProvider();
      const mockItem = new PM2AccordionItem(
        'Test Item',
        'registeredServices',
        vscode.TreeItemCollapsibleState.None
      );
      
      const result = provider.getTreeItem(mockItem);
      assert.strictEqual(result, mockItem, 'Should return the same tree item');
    });
  });
});
