/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE.md in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { refreshAllProviders } from '../../utils/refreshProviders';

export async function refreshProcesses(): Promise<void> {
  await refreshAllProviders();
}
