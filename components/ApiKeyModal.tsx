import React, { useState, useEffect } from 'react';
import { useApiKey } from '../hooks/useApiKey';
import { KeyIcon } from './icons';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const { apiKey, saveApiKey } = useApiKey();
  const [inputKey, setInputKey] = useState('');

  useEffect(() => {
    if (apiKey) {
      setInputKey(apiKey);
    } else {
      setInputKey('');
    }
  }, [apiKey, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputKey.trim()) {
      saveApiKey(inputKey.trim());
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 w-full max-w-md m-4 border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center">
            <KeyIcon className="w-6 h-6 mr-2 text-blue-600 dark:text-blue-400" />
            Set Gemini API Key
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Your API key is stored securely in your browser's local storage and is never sent to our servers.
        </p>
        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label htmlFor="api-key-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              API Key
            </label>
            <input
              id="api-key-input"
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-700 dark:text-slate-100"
              placeholder="Enter your Gemini API key"
              required
            />
          </div>
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:focus:ring-offset-slate-800"
              disabled={!inputKey.trim()}
            >
              Save Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
