/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { User } from '../types';
import { HomeIcon, LogoutIcon } from './icons';

interface HeaderProps {
    user: User | null;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="w-full py-4 px-8 border-b border-gray-700 bg-gray-800/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
              <HomeIcon className="w-8 h-8 text-blue-400" />
              <h1 className="text-xl font-bold tracking-tight text-gray-100">
                Chore Champ
              </h1>
          </div>
          {user && (
              <div className="flex items-center gap-4">
                  <span className="text-gray-300 hidden sm:block">Welcome, <span className="font-bold">{user.name}</span>!</span>
                  <button 
                    onClick={onLogout}
                    className="flex items-center gap-2 bg-red-600/50 hover:bg-red-600/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    aria-label="Logout"
                  >
                      <LogoutIcon className="w-5 h-5" />
                      <span className="hidden sm:block">Logout</span>
                  </button>
              </div>
          )}
      </div>
    </header>
  );
};

export default Header;
