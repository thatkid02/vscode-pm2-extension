/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export interface PM2ServiceGroup {
  name: string;
  services: string[];
  type: 'custom' | 'detected';
  description?: string;
}

export interface ServiceGroupConfig {
  groups: PM2ServiceGroup[];
}
