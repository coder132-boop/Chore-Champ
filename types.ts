/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type Role = 'parent' | 'child';

export interface User {
  id: string;
  name: string;
  role: Role;
}

export type ChoreStatus = 'todo' | 'pending' | 'done';
export type ChorePriority = 'High' | 'Medium' | 'Low';

export interface Chore {
  id: string;
  title: string;
  notes?: string;
  assignedTo: string; // User ID
  dueDate: string; // ISO string
  points: number;
  status: ChoreStatus;
  priority: ChorePriority;
}

export interface Family {
  id: string;
  name: string;
  familyCode: string;
  members: User[];
  chores: Chore[];
}