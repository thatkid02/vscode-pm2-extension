import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { ext } from '../extensionVariables';
import { PM2AccordionItem } from '../tree/pm2/PM2AccordionItem';
import { PM2ProcessItem } from '../tree/pm2/PM2ProcessItem';
import { startAllInServices } from '../commands/pm2/startAllInServices';
import { stopAllInServices } from '../commands/pm2/stopAllInServices';
import { restartAllInServices } from '../commands/pm2/restartAllInServices';
import { deleteAllInServices } from '../commands/pm2/deleteAllInServices';
import { openTerminalForService } from '../commands/pm2/openTerminalForService';
import { duplicateProcess } from '../commands/pm2/duplicateProcess';
import * as pm2Utils from '../utils/pm2Utils';

suite('Bulk Operations Tests', () => {
  let sandbox: sinon.SinonSandbox;
  let mockAccordionItem: PM2AccordionItem;
  let mockProcessItem: PM2ProcessItem;

  setup(() => {
    sandbox = sinon.createSandbox();
    
    // Mock extension variables
    const refreshStub = sandbox.stub();
    const getAccordionChildrenStub = sandbox.stub();
    const getPM2ProcessesStub = sandbox.stub();
    
    ext.pm2Root = {
      refresh: refreshStub,
      getAccordionChildren: getAccordionChildrenStub,
      getPM2ProcessesPublic: getPM2ProcessesStub
    } as any;
    
    // Create mock items
    mockAccordionItem = new PM2AccordionItem(
      'Test Services',
      'services',
      vscode.TreeItemCollapsibleState.Expanded,
      3
    );
    
    const mockProcess = {
      pm_id: 1,
      name: 'test-app',
      status: 'online',
      cpu: 10,
      memory: 50000000,
      restarts: 0
    };
    
    mockProcessItem = new PM2ProcessItem(mockProcess, vscode.TreeItemCollapsibleState.None);
  });

  teardown(() => {
    sandbox.restore();
  });

  suite('Services Bulk Operations', () => {
    test('startAllInServices should confirm and start services', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Start All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Success');
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([mockProcessItem]);
      
      await startAllInServices();
      
      assert.ok(showWarningStub.calledOnce);
      assert.ok(withProgressStub.calledOnce);
      assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });

    test('startAllInServices should cancel when user cancels', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Cancel' as any);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command');
      
      await startAllInServices();
      
      assert.ok(showWarningStub.calledOnce);
      assert.ok(execStub.notCalled);
    });

    test('stopAllInServices should stop running services', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Stop All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Success');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([mockProcessItem]);
      
      await stopAllInServices();
      
      assert.ok(showWarningStub.calledOnce);
      assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });

    test('restartAllInServices should restart all services', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Restart All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Success');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([mockProcessItem]);
      
      await restartAllInServices();
      
      assert.ok(showWarningStub.calledOnce);
      assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });

    test('deleteAllInServices should confirm with modal and delete', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Delete All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Success');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([mockProcessItem]);
      
      await deleteAllInServices();
      
      assert.ok(showWarningStub.calledWith(
        sinon.match.string,
        { modal: true },
        sinon.match.any, sinon.match.any
      ));
      assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });
  });

  suite('Individual Service Operations', () => {
    test('openTerminalForService should create terminal with PM2 commands', async () => {
      const mockTerminal = {
        sendText: sandbox.stub(),
        show: sandbox.stub()
      };
      const createTerminalStub = sandbox.stub(vscode.window, 'createTerminal').returns(mockTerminal as any);
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      await openTerminalForService(mockProcessItem);
      
      assert.ok(createTerminalStub.calledOnce);
      assert.ok(mockTerminal.sendText.callCount > 5); // Multiple commands sent
      assert.ok(mockTerminal.show.calledOnce);
      assert.ok(showInfoStub.calledWith(`Opened terminal for ${mockProcessItem.process.name}`));
    });

    test('duplicateProcess should ask for name and duplicate', async () => {
      const showInputStub = sandbox.stub(vscode.window, 'showInputBox').resolves('test-app-copy');
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command')
        .onFirstCall().resolves('process info')  // show command
        .onSecondCall().resolves('success');      // start command
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      await duplicateProcess(mockProcessItem);
      
      assert.ok(showInputStub.calledOnce);
      assert.ok(withProgressStub.calledOnce);
      assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });

    test('duplicateProcess should cancel when no name provided', async () => {
      const showInputStub = sandbox.stub(vscode.window, 'showInputBox').resolves(undefined);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command');
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress');
      
      await duplicateProcess(mockProcessItem);
      
      assert.ok(showInputStub.calledOnce);
      assert.ok(execStub.notCalled);
      assert.ok(withProgressStub.notCalled);
    });

    test('duplicateProcess should validate input names', async () => {
      const showInputStub = sandbox.stub(vscode.window, 'showInputBox').resolves(undefined);
      
      // Call the function to trigger input box creation
      await duplicateProcess(mockProcessItem);
      
      // Test the validation function
      const inputOptions = showInputStub.getCall(0)?.args[0];
      if (inputOptions && inputOptions.validateInput) {
        assert.strictEqual(inputOptions.validateInput(''), 'Process name cannot be empty');
        assert.strictEqual(inputOptions.validateInput('  '), 'Process name cannot be empty');
        assert.strictEqual(inputOptions.validateInput('test-app'), 'New name must be different from original');
        assert.strictEqual(inputOptions.validateInput('new-name'), null);
      }
    });
  });

  suite('Error Handling', () => {
    test('should handle PM2 command failures gracefully', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Start All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').rejects(new Error('PM2 error'));
      const showErrorStub = sandbox.stub(vscode.window, 'showErrorMessage');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([mockProcessItem]);
      
      await startAllInServices();
      
      assert.ok(showErrorStub.calledWith(sinon.match(/Failed to start services/)));
    });

    test('should handle empty sections gracefully', async () => {
      const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Start All' as any);
      const withProgressStub = sandbox.stub(vscode.window, 'withProgress').callsArg(1);
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      (ext.pm2Root.getAccordionChildren as sinon.SinonStub).resolves([]);
      
      await startAllInServices();
      
      assert.ok(showInfoStub.calledOnce);
    });
  });
}); 