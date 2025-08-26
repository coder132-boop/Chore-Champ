/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo } from 'react';
import { Family, User, Chore, Role, ChorePriority } from '../types';
import ChoreCard from './AdjustmentPanel'; // Re-using AdjustmentPanel as ChoreCard
import ChoreEditorModal from './FilterPanel'; // Re-using FilterPanel as ChoreEditorModal
import ManageFamilyModal from './DebugModal'; // Re-using DebugModal as ManageFamilyModal
import Spinner from './Spinner';
import { PlusIcon, SuggestionIcon, ReminderIcon, ChevronUpIcon, ChevronDownIcon, UsersIcon } from './icons';

interface DashboardProps {
  user: User;
  familyData: Family;
  onUpdateChore: (chore: Chore) => void;
  onAddChore: (chore: Omit<Chore, 'id'>) => void;
  onAddMember: (name: string, role: Role) => void;
  onSendReminders: () => Promise<void>;
  onGetSuggestions: () => Promise<void>;
  isLoading: boolean;
}

type SortKey = 'dueDate' | 'assignee' | 'status' | 'points' | 'priority';
type SortDirection = 'asc' | 'desc';

const Dashboard: React.FC<DashboardProps> = ({ user, familyData, onUpdateChore, onAddChore, onAddMember, onSendReminders, onGetSuggestions, isLoading }) => {
  const [isChoreModalOpen, setIsChoreModalOpen] = useState(false);
  const [choreToEdit, setChoreToEdit] = useState<Chore | null>(null);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  
  const { members, chores } = familyData;

  const myChores = chores.filter(c => c.assignedTo === user.id).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const sortedChores = useMemo(() => {
    const statusOrder = { pending: 1, todo: 2, done: 3 };
    const priorityOrder: Record<ChorePriority, number> = { High: 1, Medium: 2, Low: 3 };
    const membersMap = new Map(members.map(m => [m.id, m.name]));

    return [...chores].sort((a, b) => {
        let valA: string | number, valB: string | number;

        switch (sortKey) {
            case 'assignee':
                valA = membersMap.get(a.assignedTo) || '';
                valB = membersMap.get(b.assignedTo) || '';
                break;
            case 'status':
                valA = statusOrder[a.status];
                valB = statusOrder[b.status];
                break;
            case 'points':
                valA = a.points;
                valB = b.points;
                break;
            case 'priority':
                valA = priorityOrder[a.priority];
                valB = priorityOrder[b.priority];
                break;
            case 'dueDate':
            default:
                valA = new Date(a.dueDate).getTime();
                valB = new Date(b.dueDate).getTime();
                break;
        }
        
        if (valA < valB) {
            return sortDirection === 'asc' ? -1 : 1;
        }
        if (valA > valB) {
            return sortDirection === 'asc' ? 1 : -1;
        }
        // Secondary sort by due date
        if (sortKey !== 'dueDate') {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
    });
  }, [chores, sortKey, sortDirection, members]);
  
  const allChores = sortedChores;

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleOpenEditModal = (chore: Chore) => {
    setChoreToEdit(chore);
    setIsChoreModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setChoreToEdit(null);
    setIsChoreModalOpen(true);
  };

  const handleSaveChore = (choreData: Omit<Chore, 'id'> | Chore) => {
    if ('id' in choreData) {
        onUpdateChore(choreData as Chore);
    } else {
        onAddChore(choreData as Omit<Chore, 'id'>);
    }
  };

  const getAssignee = (chore: Chore) => members.find(m => m.id === chore.assignedTo);
  
  const renderChoreList = (title: string, choreList: Chore[]) => (
    <div className="bg-gray-800/50 p-4 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
      {choreList.length === 0 ? (
        <p className="text-gray-400">No chores here. Great job!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {choreList.map(chore => (
            <ChoreCard 
              key={chore.id} 
              chore={chore} 
              assignee={getAssignee(chore)}
              currentUser={user}
              onUpdateChore={onUpdateChore}
              onEdit={handleOpenEditModal}
            />
          ))}
        </div>
      )}
    </div>
  );
  
  const SortButton: React.FC<{ sortValue: SortKey, children: React.ReactNode }> = ({ sortValue, children }) => {
    const isActive = sortKey === sortValue;
    return (
      <button
        onClick={() => handleSort(sortValue)}
        className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors ${
          isActive
            ? 'bg-blue-600 text-white font-semibold'
            : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
        }`}
      >
        {children}
        {isActive && (
          sortDirection === 'asc' ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />
        )}
      </button>
    );
  };


  return (
    <div className="w-full animate-fade-in flex flex-col gap-6">
      {user.role === 'parent' && (
        <div className="flex flex-col gap-4">
            <div className="bg-gray-800/50 p-4 rounded-lg flex flex-wrap items-center justify-center gap-4">
                <h2 className="text-lg font-semibold text-gray-200 w-full text-center sm:w-auto">Parent Controls</h2>
                <div className="flex-grow h-px bg-gray-700 hidden sm:block"></div>
                 <button 
                    onClick={() => setIsFamilyModalOpen(true)}
                    className="flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    <UsersIcon className="w-5 h-5"/>
                    <span>Manage Family</span>
                </button>
                <button 
                    onClick={onSendReminders}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-yellow-800 disabled:cursor-wait"
                >
                    {isLoading ? <Spinner /> : <ReminderIcon className="w-5 h-5"/>}
                    <span>Send Reminders</span>
                </button>
                <button 
                    onClick={onGetSuggestions}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-purple-800 disabled:cursor-wait"
                >
                    {isLoading ? <Spinner /> : <SuggestionIcon className="w-5 h-5"/>}
                    <span>Get Chore Ideas</span>
                </button>
                <button 
                    onClick={handleOpenAddModal}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    <PlusIcon className="w-5 h-5"/>
                    <span>Add New Chore</span>
                </button>
            </div>
            <div className="bg-gray-800/50 p-3 rounded-lg flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold text-gray-400 mr-2">Sort by:</span>
                <SortButton sortValue="dueDate">Due Date</SortButton>
                <SortButton sortValue="priority">Priority</SortButton>
                <SortButton sortValue="assignee">Assignee</SortButton>
                <SortButton sortValue="status">Status</SortButton>
                <SortButton sortValue="points">Points</SortButton>
            </div>
        </div>
      )}
      
      {user.role === 'child' ? (
        <>
            {renderChoreList("My To-Do Chores", myChores.filter(c => c.status !== 'done'))}
            {renderChoreList("My Completed Chores", myChores.filter(c => c.status === 'done'))}
        </>
      ) : (
        <>
            {renderChoreList("Pending Approval", allChores.filter(c => c.status === 'pending'))}
            {renderChoreList("All To-Do Chores", allChores.filter(c => c.status === 'todo'))}
            {renderChoreList("Completed Chores", allChores.filter(c => c.status === 'done'))}
        </>
      )}

      {isChoreModalOpen && (
        <ChoreEditorModal 
            onClose={() => setIsChoreModalOpen(false)} 
            onSaveChore={handleSaveChore}
            familyMembers={members}
            choreToEdit={choreToEdit}
        />
      )}
      {isFamilyModalOpen && (
          <ManageFamilyModal
            onClose={() => setIsFamilyModalOpen(false)}
            familyData={familyData}
            onAddMember={onAddMember}
          />
      )}
    </div>
  );
};

export default Dashboard;