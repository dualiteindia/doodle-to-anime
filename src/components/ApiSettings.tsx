import React, { useState } from 'react';
import { Settings, Eye, EyeOff, Check } from 'lucide-react';
import { ApiKeys } from '../types';

interface ApiSettingsProps {
  apiKeys: ApiKeys;
  setApiKeys: (keys: ApiKeys) => void;
}

export const ApiSettings: React.FC<ApiSettingsProps> = ({ apiKeys, setApiKeys }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);

  return (
    <div className="w-full max-w-3xl mx-auto mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors mb-2 focus:outline-none"
      >
        <Settings size={16} />
        {isOpen ? 'Hide API Settings' : 'Configure Higgsfield API Keys'}
      </button>

      {isOpen && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">API Key</label>
              <input
                type="text"
                value={apiKeys.apiKey}
                onChange={(e) => setApiKeys({ ...apiKeys, apiKey: e.target.value })}
                placeholder="Enter your hf-api-key"
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">API Secret</label>
              <div className="relative">
                <input
                  type={showSecrets ? "text" : "password"}
                  value={apiKeys.apiSecret}
                  onChange={(e) => setApiKeys({ ...apiKeys, apiSecret: e.target.value })}
                  placeholder="Enter your hf-secret"
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowSecrets(!showSecrets)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showSecrets ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
            <Check size={12} className="text-green-500" />
            Keys are stored in your browser's memory only.
          </p>
        </div>
      )}
    </div>
  );
};
