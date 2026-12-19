/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as cp from 'child_process';

/**
 * Execute PM2 without invoking a shell.
 *
 * Passing arguments as an array prevents process names, config paths and
 * other workspace-controlled values from being interpreted as shell syntax.
 * The string form is kept for backwards compatibility and is split on
 * whitespace only; it is never evaluated by a shell.
 */
export function execPM2Command(command: string | readonly (string | number)[]): Promise<string> {
  const args = typeof command === 'string'
    ? command.trim().split(/\s+/).filter(Boolean)
    : command.map(String);

  if (args.length === 0) {
    return Promise.reject(new Error('PM2 command arguments cannot be empty'));
  }

  const executable = process.platform === 'win32' ? 'pm2.cmd' : 'pm2';

  return new Promise((resolve, reject) => {
    cp.execFile(
      executable,
      args,
      { windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
      if (error) {
        if (stderr) {
          error.message = `${error.message}\n${stderr.trim()}`;
        }
        reject(error);
        return;
      }
      resolve(stdout);
      }
    );
  });
}

/**
 * Quote a value for safe interpolation into a terminal command line.
 */
export function quoteShellArg(value: string): string {
  if (process.platform === 'win32') {
    // PowerShell and POSIX shells accept single-quoted strings with doubled
    // single quotes as escapes.
    return `'${value.replace(/'/g, "''")}'`;
  }
  return `'${value.replace(/'/g, `'\\''`)}'`;
}
