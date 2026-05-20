/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Home, FileText, BookOpen, Bookmark, History, 
  AlertCircle, RefreshCw, BarChart2, Upload, 
  Archive, Settings, LogOut, GraduationCap
} from 'lucide-react';
import { User } from '../types';

interface SideBarProps {
  currentUser: User | null;
  activeView: string;
  onViewChange: (view: string) => void;
  onSwitchRole: (role: 'admin' | 'student') => void;
  onLogout: () => void;
}

export const SideBar: React.FC<SideBarProps> = ({ currentUser, activeView, onViewChange, onSwitchRole, onLogout }) => {
  const isAdmin = currentUser?.role === 'admin';

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, adminOnly: false },
    { id: 'past-papers', label: 'Past Papers', icon: FileText, adminOnly: false },
    { id: 'subjects', label: 'Subjects', icon: BookOpen, adminOnly: false },
    { id: 'saved-papers', label: 'Saved Papers', icon: Bookmark, adminOnly: false },
    { id: 'mistakes', label: 'Mistakes', icon: AlertCircle, adminOnly: false },
    { id: 'revision-activity', label: 'Revision Activity', icon: RefreshCw, adminOnly: false },
    { id: 'manage-archive', label: 'Manage Archive', icon: Archive, adminOnly: true },
    { id: 'admin-analytics', label: 'Analytics', icon: BarChart2, adminOnly: true }
  ];

  return (
    <nav 
      id="sidebar-container" 
      className="bg-[#0B0B0F] border-r border-white/5 shadow-[0_0_20px_rgba(111,225,255,0.03)] fixed left-0 top-0 h-full w-[280px] py-6 flex flex-col z-50 overflow-hidden"
    >
      {/* Brand logo container */}
      <div className="px-6 pb-6 pt-2 border-b border-white/5 mb-4 select-none">
        <div id="brand-header" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-baseline justify-center text-on-primary font-display-lg text-[22px] font-bold shadow-[0_0_15px_rgba(111,225,255,0.1)]">
            P
          </div>
          <div>
            <h1 className="font-display-lg text-[18px] font-bold text-primary tracking-tight leading-none">PaperGrid</h1>
            <p className="font-label-sm text-[8px] text-on-surface-variant uppercase tracking-widest mt-1">CBSE Premium Workspace</p>
          </div>
        </div>
      </div>

      {/* Primary items menu listing */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {menuItems.map((item) => {
          // Hide admin items if current user is an standard student
          if (item.adminOnly && !isAdmin) return null;

          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              id={`sidebar-nav-${item.id}`}
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 font-label-sm text-[10px] uppercase tracking-wider rounded-lg transition-all duration-300 text-left cursor-pointer ${
                isActive 
                  ? 'text-primary bg-white/5 border-l-4 border-primary shadow-[inset_4px_0_12px_rgba(111,225,255,0.03)] font-bold' 
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-white/10'
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-on-surface-variant'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Switch Sandbox Perspective Module */}
      <div className="px-4 py-3 bg-black/30 mx-3 rounded-lg border border-white/5 space-y-3 mb-4 select-none">
        <div className="flex items-center gap-1.5 text-secondary text-[8px] font-bold tracking-wider uppercase">
          <GraduationCap className="w-3 h-3 text-secondary" />
          Perspective Switcher
        </div>
        
        <div className="grid grid-cols-2 gap-1 p-0.5 bg-black/40 rounded-md">
          <button
            id="role-switch-student"
            onClick={() => onSwitchRole('student')}
            className={`py-1 text-[9px] uppercase font-bold tracking-widest rounded transition-all cursor-pointer ${!isAdmin ? 'bg-primary text-black font-semibold shadow-md' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Student
          </button>
          <button
            id="role-switch-admin"
            onClick={() => onSwitchRole('admin')}
            className={`py-1 text-[9px] uppercase font-bold tracking-widest rounded transition-all cursor-pointer ${isAdmin ? 'bg-secondary text-black font-semibold shadow-md' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            Admin (12k)
          </button>
        </div>
      </div>

      {/* Secondary items foot lists */}
      <div className="mt-auto px-2 pt-4 border-t border-white/5 space-y-1">
        
        {/* User context widget */}
        <div className="px-4 py-3 flex items-center gap-3 rounded-xl mx-2 bg-white/[0.02] border border-white/5 mb-3">
          <img 
            src={currentUser?.avatar} 
            alt="Profile Avatar" 
            className="w-8 h-8 rounded-full border border-white/10 shrink-0 select-none object-cover" 
          />
          <div className="truncate min-w-0 select-none">
            <div className="text-xs font-semibold text-on-surface truncate leading-tight">{currentUser?.name}</div>
            <div className="font-label-sm text-[8px] text-on-surface-variant uppercase mt-0.5 tracking-wider truncate flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isAdmin ? 'bg-secondary animate-pulse' : 'bg-primary animate-pulse'}`} />
              {isAdmin ? 'System Administrator' : 'Grade 12 Student'}
            </div>
          </div>
        </div>

        <button 
          id="sidebar-action-settings"
          onClick={() => onViewChange('home')}
          className="w-full flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-white/10 transition-all duration-300 rounded-lg text-left font-label-sm text-[10px] uppercase cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          <span>Account Settings</span>
        </button>
        
        <button 
          id="sidebar-action-logout"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-error hover:bg-error/10 transition-all duration-300 rounded-lg text-left font-label-sm text-[10px] uppercase cursor-pointer mt-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out System</span>
        </button>
      </div>
    </nav>
  );
};
