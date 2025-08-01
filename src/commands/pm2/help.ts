/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

export async function showHelp(): Promise<void> {
  const helpContent = `
# PM2 Manager Extension Help

## Getting Started
- **Refresh**: Click the refresh icon to update the PM2 processes list
- **Add Process**: Click the + icon to add a new PM2 process
- **Stop All**: Click the stop icon to stop all running processes

## Services Accordion
When you expand the "Services" accordion, you'll see bulk operation buttons:
- **Start All Services**: Start all stopped processes and service groups
- **Stop All Services**: Stop all running processes and service groups  
- **Restart All Services**: Restart all processes and service groups
- **Delete All Services**: Delete all processes and service groups

## Service Groups
- Right-click on service groups to manage them
- Use bulk operations to affect all services in a group

## Individual Processes
- Right-click on individual processes for specific actions
- View logs, restart, stop, or delete individual processes

## Keyboard Shortcuts
- \`Ctrl+Shift+R\` (Mac: \`Cmd+Shift+R\`): Refresh processes
- \`Ctrl+Shift+S\` (Mac: \`Cmd+Shift+S\`): Stop all processes

## PM2 Commands
The extension uses standard PM2 commands:
- \`pm2 start\` - Start a process
- \`pm2 stop\` - Stop a process  
- \`pm2 restart\` - Restart a process
- \`pm2 delete\` - Delete a process
- \`pm2 logs\` - View process logs
- \`pm2 jlist\` - List all processes

For more information, visit: https://pm2.keymetrics.io/
  `;

  const doc = await vscode.workspace.openTextDocument({
    content: helpContent,
    language: 'markdown'
  });
  
  await vscode.window.showTextDocument(doc);
} 