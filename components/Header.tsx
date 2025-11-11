import React from 'react';
import { EyeIcon, KeyIcon } from './icons';

interface HeaderProps {
  onApiKeyClick: () => void;
  isApiKeySet: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onApiKeyClick, isApiKeySet }) => {
  return (
    <header className="bg-white dark:bg-slate-800 shadow-md border-b border-slate-200 dark:border-slate-700">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <EyeIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            Ocularysis AI
          </h1>
        </div>
        <button
          onClick={onApiKeyClick}
          className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800
            ${isApiKeySet 
              ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50' 
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600'
            }`}
        >
          <KeyIcon className="h-4 w-4 mr-2" />
          {isApiKeySet ? 'API Key Set' : 'Set API Key'}
        </button>
      </div>
    </header>
  );
};
