'use client';

import React from 'react';
import { useTheme } from './ThemeProvider';
import {
  Sparkles,
  Sun,
  Moon,
  Shield,
  Menu,
  GraduationCap,
  ChevronDown,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  onToggleSidebar: () => void;
  selectedDepartment: string;
  onSelectDepartment: (dept: string) => void;
  userRole?: string;
}

const DEPARTMENTS = ['General', 'CSE', 'ECE', 'Mechanical', 'Civil'];

export function Header({
  onToggleSidebar,
  selectedDepartment,
  onSelectDepartment,
  userRole,
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 border-b border-border-dark dark:border-border-dark border-border-light bg-surface-light dark:bg-surface-dark px-4 flex items-center justify-between z-20 sticky top-0 transition-colors">
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="p-2 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark dark:hover:text-text-primaryDark transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-md">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-heading font-bold text-lg tracking-tight text-text-primaryLight dark:text-text-primaryDark">
                Campus<span className="text-primary">Mind</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold border border-primary/20">
                RAG 2.0
              </span>
            </div>
            <p className="text-[11px] text-text-muted hidden sm:block">
              Ashgrove Institute of Technology
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Department Selector */}
        <div className="relative flex items-center">
          <Layers className="w-4 h-4 text-text-muted absolute left-2.5 pointer-events-none hidden sm:block" />
          <select
            value={selectedDepartment}
            onChange={(e) => onSelectDepartment(e.target.value)}
            className="text-xs sm:text-sm pl-2 sm:pl-8 pr-7 py-1.5 rounded-lg bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark text-text-primaryLight dark:text-text-primaryDark focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none font-medium"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'General' ? 'All / General' : `${dept} Dept`}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute right-2 pointer-events-none" />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark dark:hover:text-text-primaryDark transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-secondary" />
          ) : (
            <Moon className="w-4 h-4 text-text-muted" />
          )}
        </button>

        {/* Admin Link */}
        <Link
          href="/admin"
          className="flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-surface-lightMuted dark:bg-surface-darkMuted hover:bg-primary/15 text-text-muted hover:text-primary border border-border-light dark:border-border-dark transition-all"
        >
          <Shield className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Admin KB</span>
        </Link>
      </div>
    </header>
  );
}
