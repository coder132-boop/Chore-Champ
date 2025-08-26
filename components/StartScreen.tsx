/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { Family, User } from '../types';
import { UserIcon } from './icons';

interface LoginScreenProps {
  onLogin: (user: User) => void;
  familyData: Family | null;
  onCreateNewFamily: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, familyData, onCreateNewFamily }) => {
  const [activeTab, setActiveTab] = useState<'parent' | 'child'>('parent');
  const [familyCode, setFamilyCode] = useState('');
  const [childName, setChildName] = useState('');
  const [error, setError] = useState('');

  const handleChildLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!familyData) {
      setError("Family data not loaded. Please refresh.");
      return;
    }
    if (familyData.familyCode.toLowerCase() !== familyCode.trim().toLowerCase()) {
      setError('Invalid Family Code.');
      return;
    }
    const user = familyData.members.find(
      (m) => m.role === 'child' && m.name.toLowerCase() === childName.trim().toLowerCase()
    );
    if (user) {
      onLogin(user);
    } else {
      setError('Child with that name not found in this family.');
    }
  };

  const handleParentLogin = (parent: User) => {
    setError('');
    onLogin(parent);
  };

  const parentMembers = familyData?.members.filter(m => m.role === 'parent') || [];

  const renderParentLogin = () => (
    <div className="animate-fade-in flex flex-col gap-3 mt-6">
        <p className="text-center text-gray-400 mb-2">Select your profile to continue.</p>
        {parentMembers.length > 0 ? (
          parentMembers.map(parent => (
            <button
              key={parent.id}
              onClick={() => handleParentLogin(parent)}
              className="w-full flex items-center gap-4 bg-gray-700 hover:bg-blue-500 text-white font-semibold py-3 px-5 rounded-lg transition-colors"
            >
              <UserIcon className="w-6 h-6" />
              <span>Login as {parent.name}</span>
            </button>
          ))
        ) : (
          <p className="text-center text-gray-500">No parent accounts found.</p>
        )}
    </div>
  );

  const renderChildLogin = () => (
    <form onSubmit={handleChildLogin} className="animate-fade-in flex flex-col gap-4 mt-6">
        <p className="text-center text-gray-400 mb-2">Enter the family code and your name.</p>
        <input
          type="text"
          value={familyCode}
          onChange={(e) => setFamilyCode(e.target.value)}
          placeholder="Family Code (e.g., 1234)"
          className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
          required
        />
        <input
          type="text"
          value={childName}
          onChange={(e) => setChildName(e.target.value)}
          placeholder="Your First Name (e.g., Bart)"
          className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-green-500 focus:outline-none"
          required
        />
        <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg transition-colors mt-2">
          Login
        </button>
    </form>
  );

  return (
    <div className="w-full max-w-md mx-auto flex-grow flex flex-col justify-center">
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl shadow-2xl p-8 backdrop-blur-md relative">
        <h2 className="text-3xl font-bold text-center mb-6">Login to {familyData?.name}</h2>
        
        <div className="flex border-b border-gray-600">
          <button 
            onClick={() => { setActiveTab('parent'); setError(''); }}
            className={`flex-1 py-3 text-center font-semibold transition-colors ${activeTab === 'parent' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'}`}
          >
            Parent Login
          </button>
          <button 
            onClick={() => { setActiveTab('child'); setError(''); }}
            className={`flex-1 py-3 text-center font-semibold transition-colors ${activeTab === 'child' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-400 hover:text-white'}`}
          >
            Child Login
          </button>
        </div>

        {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-md mt-4 text-center">{error}</p>}
        
        {activeTab === 'parent' ? renderParentLogin() : renderChildLogin()}
      </div>

      <div className="mt-6 text-center">
        <button 
          onClick={onCreateNewFamily} 
          className="bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
        >
          Create a new family account
        </button>
      </div>
    </div>
  );
};

export default LoginScreen;