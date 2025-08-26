/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { Chore, User } from '../types';
import { PrizeIcon, CheckIcon, PencilIcon, InfoIcon } from './icons';

interface ChoreCardProps {
  chore: Chore;
  assignee?: User;
  currentUser: User;
  onUpdateChore: (chore: Chore) => void;
  onEdit: (chore: Chore) => void;
}

const priorityStyles = {
    High: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-l-red-500' },
    Medium: { text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-l-yellow-500' },
    Low: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-l-green-500' },
};

const ChoreCard: React.FC<ChoreCardProps> = ({ chore, assignee, currentUser, onUpdateChore, onEdit }) => {
  const { title, notes, points, status, dueDate, priority } = chore;

  const handleStatusChange = (newStatus: 'pending' | 'done') => {
    const updatedChore = { ...chore, status: newStatus };
    onUpdateChore(updatedChore);
    
    // Simulated Notifications
    if (newStatus === 'pending') {
      console.log(`[EMAIL to Parents]: Chore '${title}' is ready for approval from ${currentUser.name}.`);
    } else if (newStatus === 'done') {
       console.log(`[PUSH NOTIFICATION to ${assignee?.name}]: Your chore '${title}' was approved! You earned ${points} points.`);
    }
  };
  
  const isOverdue = new Date(dueDate) < new Date() && status === 'todo';
  const currentPriorityStyle = priorityStyles[priority] || priorityStyles.Medium;

  const statusStyles = {
    todo: isOverdue ? 'border-l-red-500' : 'border-l-blue-500',
    pending: 'border-l-yellow-500',
    done: 'border-l-green-500',
  };


  return (
    <div className={`bg-gray-800 rounded-lg shadow-lg p-4 flex flex-col justify-between border-l-4 transition-all duration-300 hover:shadow-cyan-500/10 hover:-translate-y-1 ${status === 'todo' ? currentPriorityStyle.border : statusStyles[status]}`}>
      <div>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-gray-100">{title}</h3>
          <div className="flex items-center gap-1 bg-yellow-400/10 text-yellow-300 font-bold py-1 px-2 rounded-full text-sm">
            <PrizeIcon className="w-4 h-4" />
            <span>{points}</span>
          </div>
        </div>
        {notes && (
            <div className="mt-2 p-2 bg-gray-700/50 rounded-md text-sm text-gray-300 flex items-start gap-2">
                <InfoIcon className="w-4 h-4 mt-0.5 shrink-0 text-cyan-400" />
                <p className="whitespace-pre-wrap">{notes}</p>
            </div>
        )}
        <div className="text-xs text-gray-500 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={`font-bold px-2 py-0.5 rounded-full ${currentPriorityStyle.bg} ${currentPriorityStyle.text}`}>
                {priority} Priority
            </span>
            <span>•</span>
            {isOverdue ? (
                <span className="font-bold text-red-400">OVERDUE</span>
            ) : (
                <span>Due: {new Date(dueDate).toLocaleDateString()}</span>
            )}
            {assignee && <span> • Assigned to {assignee.name}</span>}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        {currentUser.role === 'child' && currentUser.id === chore.assignedTo && status === 'todo' && (
          <button
            onClick={() => handleStatusChange('pending')}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
          >
            Mark as Done
          </button>
        )}
        {currentUser.role === 'parent' && status === 'pending' && (
           <>
            <button
                onClick={() => onEdit(chore)}
                className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
            >
                <PencilIcon className="w-4 h-4"/> Edit
            </button>
            <button
                onClick={() => handleStatusChange('done')}
                className="flex-grow flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
            >
                <CheckIcon className="w-4 h-4"/> Approve
            </button>
           </>
        )}
        {currentUser.role === 'parent' && status === 'todo' && (
             <button
                onClick={() => onEdit(chore)}
                className="w-full flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
            >
                <PencilIcon className="w-4 h-4"/> Edit Chore
            </button>
        )}

        {status === 'pending' && currentUser.role === 'child' && <p className="text-sm text-yellow-400 font-semibold text-right w-full">Pending Approval</p>}
        {status === 'done' && <p className="text-sm text-green-400 font-semibold text-right w-full">Completed!</p>}
      </div>
    </div>
  );
};

export default ChoreCard;