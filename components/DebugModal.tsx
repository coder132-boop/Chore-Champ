/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { Family, Role } from '../types';
import { UsersIcon, ParentIcon, ChildIcon } from './icons';

interface ManageFamilyModalProps {
  onClose: () => void;
  familyData: Family;
  onAddMember: (name: string, role: Role) => void;
}

const ManageFamilyModal: React.FC<ManageFamilyModalProps> = ({ onClose, familyData, onAddMember }) => {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<Role>('child');
  const [error, setError] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('Member name is required.');
      return;
    }
    setError('');
    onAddMember(newName.trim(), newRole);
    setNewName(''); // Reset form after submission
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
        <div>
            <h2 className="text-2xl font-bold mb-2">Manage Family: {familyData.name}</h2>
            <p className="text-gray-400">Your Family Code is: <span className="font-bold text-cyan-400 tracking-widest bg-gray-700 px-2 py-1 rounded-md">{familyData.familyCode}</span></p>
        </div>

        <div>
            <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">Family Members</h3>
            <div className="max-h-40 overflow-y-auto pr-2">
                <ul className="space-y-2">
                    {familyData.members.map(member => (
                        <li key={member.id} className="flex items-center bg-gray-700/50 p-2 rounded-md">
                           {member.role === 'parent' ? <ParentIcon className="w-6 h-6 mr-3 text-blue-400"/> : <ChildIcon className="w-6 h-6 mr-3 text-green-400"/>}
                           <span className="font-medium">{member.name}</span>
                           <span className="text-xs text-gray-400 ml-auto capitalize">({member.role})</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold mb-3 border-b border-gray-700 pb-2">Add New Member</h3>
            {error && <p className="text-red-400 bg-red-500/10 p-2 rounded-md mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="New Member's First Name"
                className="flex-grow bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                required
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as Role)}
                className="bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                  <option value="child">Child</option>
                  <option value="parent">Parent</option>
              </select>
              <button type="submit" className="bg-teal-600 hover:bg-teal-500 font-bold py-2 px-4 rounded-lg transition-colors">
                Add
              </button>
            </form>
        </div>
        
        <div className="flex justify-end mt-2">
          <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 font-bold py-2 px-6 rounded-lg transition-colors">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageFamilyModal;
