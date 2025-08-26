/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { HomeIcon } from './icons';

interface FamilySetupProps {
  onCreateFamily: (familyName: string, parentName: string) => void;
}

const FamilySetup: React.FC<FamilySetupProps> = ({ onCreateFamily }) => {
  const [familyName, setFamilyName] = useState('');
  const [parentName, setParentName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyName.trim() || !parentName.trim()) {
      setError('Both family name and your name are required.');
      return;
    }
    onCreateFamily(familyName.trim(), parentName.trim());
  };

  return (
    <div className="w-full max-w-md mx-auto flex-grow flex flex-col justify-center animate-fade-in">
      <div className="bg-gray-800/50 border border-gray-700 rounded-2xl shadow-2xl p-8 backdrop-blur-md">
        <div className="flex flex-col items-center justify-center mb-6">
          <HomeIcon className="w-12 h-12 text-blue-400 mb-2" />
          <h2 className="text-3xl font-bold text-center">Welcome to Chore Champ!</h2>
          <p className="text-center text-gray-400 mt-2">Let's set up your family account to get started.</p>
        </div>
        {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-md mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            placeholder="Your Family Name (e.g., The Smiths)"
            className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Family Name"
            required
          />
          <input
            type="text"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="Your First Name (Parent)"
            className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Your First Name"
            required
          />
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-colors mt-2">
            Create Family & Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default FamilySetup;
