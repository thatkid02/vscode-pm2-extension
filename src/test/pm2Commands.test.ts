import * as assert from 'assert';
import * as vscode from 'vscode';
import * as sinon from 'sinon';
import { ext } from '../extensionVariables';
import { PM2ProcessItem } from '../tree/pm2/PM2ProcessItem';
import { PM2ConfigItem } from '../tree/pm2/PM2ConfigItem';
import { PM2ServiceGroupItem } from '../tree/pm2/PM2ServiceGroupItem';
import { startProcess } from '../commands/pm2/startProcess';
import { stopProcess } from '../commands/pm2/stopProcess';
import { restartProcess } from '../commands/pm2/restartProcess';
import { deleteProcess } from '../commands/pm2/deleteProcess';
import { addProcess } from '../commands/pm2/addProcess';
import { viewLogs } from '../commands/pm2/viewLogs';
import { stopAll } from '../commands/pm2/stopAll';
import { refreshProcesses } from '../commands/pm2/refreshProcesses';
import * as pm2Utils from '../utils/pm2Utils';

suite('PM2 Commands Tests', () => {
  let sandbox: sinon.SinonSandbox;
  let mockProcessItem: PM2ProcessItem;
  let mockConfigItem: PM2ConfigItem;
  let mockGroupItem: PM2ServiceGroupItem;

  setup(() => {
    sandbox = sinon.createSandbox();
    
         // Mock extension variables
     const refreshStub = sandbox.stub();
     ext.pm2Root = {
       refresh: refreshStub
     } as any;
    
    // Create mock items
    const mockProcess = {
      pm_id: 1,
      name: 'test-app',
      status: 'online',
      cpu: 10,
      memory: 50000000,
      restarts: 0
    };
    
    const mockConfig = {
      name: 'test-config',
      path: '/path/to/config.js',
      type: 'ecosystem' as const
    };
    
    const mockGroup = {
      id: '1',
      name: 'test-group',
      type: 'custom' as const,
      services: []
    };
    
    mockProcessItem = new PM2ProcessItem(mockProcess, vscode.TreeItemCollapsibleState.None);
    mockConfigItem = new PM2ConfigItem(mockConfig, vscode.TreeItemCollapsibleState.None);
    mockGroupItem = new PM2ServiceGroupItem(mockGroup, vscode.TreeItemCollapsibleState.None);
  });

  teardown(() => {
    sandbox.restore();
  });

  suite('Process Management Commands', () => {
    test('startProcess should start PM2 process and refresh tree', async () => {
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Process started');
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
             await startProcess(mockProcessItem);
       
       assert.ok(execStub.calledWith(`start ${mockProcessItem.process.pm_id}`));
       assert.ok(showInfoStub.calledWith(`Started ${mockProcessItem.process.name}`));
       assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
    });

    test('startProcess should handle errors gracefully', async () => {
      const error = new Error('Failed to start process');
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').rejects(error);
      const showErrorStub = sandbox.stub(vscode.window, 'showErrorMessage');
      
      await startProcess(mockProcessItem);
      
      assert.ok(showErrorStub.calledWith(`Failed to start process: ${error}`));
    });

    test('stopProcess should stop PM2 process', async () => {
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Process stopped');
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      await stopProcess(mockProcessItem);
      
      assert.ok(execStub.calledWith(`stop ${mockProcessItem.process.pm_id}`));
      assert.ok(showInfoStub.calledWith(`Stopped ${mockProcessItem.process.name}`));
    });

    test('restartProcess should restart PM2 process', async () => {
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Process restarted');
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      await restartProcess(mockProcessItem);
      
      assert.ok(execStub.calledWith(`restart ${mockProcessItem.process.pm_id}`));
      assert.ok(showInfoStub.calledWith(`Restarted ${mockProcessItem.process.name}`));
    });

         test('deleteProcess should confirm before deletion', async () => {
       const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Delete' as any);
       const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Process deleted');
       const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
       
       await deleteProcess(mockProcessItem);
       
       assert.ok(showWarningStub.calledOnce);
       // Test that the functions are called correctly
       assert.ok(execStub.calledWith(`delete ${mockProcessItem.process.pm_id}`));
       assert.ok(showInfoStub.calledWith(`Deleted ${mockProcessItem.process.name}`));
     });

         test('deleteProcess should not delete when cancelled', async () => {
       const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves(undefined);
       const execStub = sandbox.stub(pm2Utils, 'execPM2Command');
       
       await deleteProcess(mockProcessItem);
       
       assert.ok(showWarningStub.calledOnce);
       assert.ok(execStub.notCalled);
     });
  });

  suite('Utility Commands', () => {
    test('addProcess should prompt for script and name', async () => {
      const showInputStub = sandbox.stub(vscode.window, 'showInputBox')
        .onFirstCall().resolves('app.js')
        .onSecondCall().resolves('my-app');
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('Process added');
      const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
      
      await addProcess();
      
      assert.strictEqual(showInputStub.callCount, 2);
      assert.ok(execStub.calledWith('start app.js --name my-app'));
      assert.ok(showInfoStub.calledWith('Started my-app'));
    });

    test('addProcess should handle cancellation', async () => {
      const showInputStub = sandbox.stub(vscode.window, 'showInputBox').resolves(undefined);
      const execStub = sandbox.stub(pm2Utils, 'execPM2Command');
      
      await addProcess();
      
      assert.ok(execStub.notCalled);
    });

    test('viewLogs should create terminal with logs command', async () => {
      const mockTerminal = {
        sendText: sandbox.stub(),
        show: sandbox.stub()
      };
      const createTerminalStub = sandbox.stub(vscode.window, 'createTerminal').returns(mockTerminal as any);
      
      await viewLogs(mockProcessItem);
      
             assert.ok(createTerminalStub.calledWith(sinon.match.string));
      assert.ok(mockTerminal.sendText.calledWith(`pm2 logs ${mockProcessItem.process.name} --lines 100`));
      assert.ok(mockTerminal.show.calledOnce);
    });

         test('stopAll should confirm before stopping all processes', async () => {
       const showWarningStub = sandbox.stub(vscode.window, 'showWarningMessage').resolves('Stop All' as any);
       const execStub = sandbox.stub(pm2Utils, 'execPM2Command').resolves('All processes stopped');
       const showInfoStub = sandbox.stub(vscode.window, 'showInformationMessage');
       
       await stopAll();
       
       assert.ok(showWarningStub.calledOnce);
       // Test that the functions are called correctly
       assert.ok(execStub.calledWith('stop all'));
       assert.ok(showInfoStub.calledWith('Stopped all PM2 processes'));
     });

         test('refreshProcesses should refresh the tree', async () => {
       await refreshProcesses();
       
       assert.ok((ext.pm2Root.refresh as sinon.SinonStub).calledOnce);
     });
  });
}); 