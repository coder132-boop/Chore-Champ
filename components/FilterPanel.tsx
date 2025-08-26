/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { Chore, User, ChorePriority } from '../types';

interface ChoreEditorModalProps {
  onClose: () => void;
  onSaveChore: (chore: Omit<Chore, 'id'> | Chore) => void;
  familyMembers: User[];
  choreToEdit: Chore | null;
}

const ChoreEditorModal: React.FC<ChoreEditorModalProps> = ({ onClose, onSaveChore, familyMembers, choreToEdit }) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [points, setPoints] = useState(10);
  const [priority, setPriority] = useState<ChorePriority>('Medium');
  const [error, setError] = useState('');

  const isEditing = choreToEdit !== null;

  useEffect(() => {
    if (isEditing) {
      setTitle(choreToEdit.title);
      setNotes(choreToEdit.notes || '');
      setAssignedTo(choreToEdit.assignedTo);
      // Format date for input type="date" which requires 'yyyy-MM-dd'
      setDueDate(new Date(choreToEdit.dueDate).toISOString().split('T')[0]);
      setPoints(choreToEdit.points);
      setPriority(choreToEdit.priority);
    } else {
        // Set default due date to tomorrow for new chores
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setDueDate(tomorrow.toISOString().split('T')[0]);
    }
  }, [choreToEdit, isEditing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !assignedTo || !dueDate) {
      setError('Title, assignee, and due date are required.');
      return;
    }
    
    const choreData = {
      title: title.trim(),
      notes: notes.trim(),
      assignedTo,
      dueDate: new Date(dueDate).toISOString(), // Store as ISO string
      points: Number(points),
      status: choreToEdit?.status || 'todo', // Preserve status if editing, else default
      priority,
    };

    if (isEditing) {
      onSaveChore({ ...choreData, id: choreToEdit.id });
    } else {
      onSaveChore(choreData);
    }
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-lg text-white border border-gray-700 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold">{isEditing ? 'Edit Chore' : 'Add a New Chore'}</h2>
        
        {error && <p className="text-red-400 bg-red-500/10 p-2 rounded-md">{error}</p>}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Chore Title (e.g., 'Clean your room')"
            className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            required
          />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes or Comments (optional)"
            className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none h-24"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            >
              <option value="" disabled>Assign to...</option>
              {familyMembers.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
              min="0"
              placeholder="Points"
              className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ChorePriority)}
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 font-bold py-2 px-6 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" className="bg-blue-600 hover:bg-blue-500 font-bold py-2 px-6 rounded-lg transition-colors">
              {isEditing ? 'Save Changes' : 'Add Chore'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChoreEditorModal;