/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Runner {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  os: 'linux' | 'windows' | 'macos';
  labels: string[];
  version: string;
  lastActive: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
