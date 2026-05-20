/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Bell, HelpCircle, Shield, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onSearch?: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, onSearch }) => {
  const [searchValue, setSearchValue] = useState('');
  const [notificationsActive, setNotificationsActive] = useState(true);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    if (onSearch) onSearch(val);
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="bg-[#131313]/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center h-20 px-10 w-full sticky top-0 z-40 select-none">
      
      {/* Search Bar Block */}
      <div className="relative group w-[280px]">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
        <input 
          id="header-global-search"
          type="text"
          value={searchValue}
          onChange={handleSearchChange}
          placeholder="Search curriculum documents..."
          className="w-full bg-[#1c1b1b] border border-white/5 rounded-full pl-10 pr-4 py-2 font-body-md text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary h-10 transition-all group-hover:bg-[#201f1f] placeholder:text-on-surface-variant/40"
        />
      </div>

      {/* Right Tool Deck Actions */}
      <div className="flex items-center gap-6">
        
        {/* Help docs tag indicator */}
        <button 
          id="header-help-btn"
          className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-white/5 hover:text-primary transition-all cursor-pointer"
          title="PaperGrid User Documentation"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Notifications alarm toggle */}
        <button 
          id="header-notifications-btn"
          onClick={() => setNotificationsActive(!notificationsActive)}
          className={`w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/5 transition-all relative cursor-pointer ${notificationsActive ? 'text-primary' : 'text-on-surface-variant'}`}
          title="Revision schedules alarms"
        >
          <Bell className="w-5 h-5" />
          {notificationsActive && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full border border-[#131313] animate-pulse" />
          )}
        </button>

        {/* Dynamic active status security badge or avatar indicator */}
        <div className="flex items-center gap-2 pl-4 border-l border-white/10">
          {isAdmin ? (
            <div className="h-8 bg-secondary/10 border border-secondary/20 rounded-full px-3.5 flex items-center gap-1.5 text-secondary text-[8px] font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5 text-secondary" />
              <span>Admin Panel Mode</span>
            </div>
          ) : (
            <div className="h-8 bg-primary/10 border border-primary/20 rounded-full px-3.5 flex items-center gap-1.5 text-primary text-[8px] font-bold uppercase tracking-wider">
              <UserIcon className="w-3.5 h-3.5 text-primary" />
              <span>Academic Workspace Active</span>
            </div>
          )}
        </div>

      </div>

    </header>
  );
};
