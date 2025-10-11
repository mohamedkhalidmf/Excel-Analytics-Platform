import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

export default function CloudImport({ onUploadComplete, onClose }) {
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const { isDark } = useTheme();

  const providers = [
    {
      id: 'google-drive',
      name: 'Google Drive',
      icon: '📁',
      color: 'from-blue-500 to-blue-600',
      description: 'Import from Google Drive'
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: '📦',
      color: 'from-blue-600 to-indigo-600',
      description: 'Import from Dropbox'
    },
    {
      id: 'onedrive',
      name: 'OneDrive',
      icon: '☁️',
      color: 'from-blue-500 to-cyan-500',
      description: 'Import from Microsoft OneDrive'
    }
  ];

  const handleConnect = async (provider) => {
    setSelectedProvider(provider.id);
    setConnecting(true);

    // Simulate connection process
    setTimeout(() => {
      setConnecting(false);
      alert(`${provider.name} integration coming soon! This feature will be available in the next update.`);
    }, 2000);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className={`glass-card max-w-lg w-full ${
          isDark ? 'bg-gray-900/90' : 'bg-white/90'
        }`}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDark ? 'border-white/10' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-2xl">☁️</span>
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>Cloud Import</h2>
              <p className={isDark ? 'text-white/70' : 'text-gray-600'}>
                Connect to your cloud storage
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              isDark 
                ? 'bg-white/10 hover:bg-white/20 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {providers.map((provider) => (
              <motion.button
                key={provider.id}
                onClick={() => handleConnect(provider)}
                disabled={connecting}
                className={`w-full p-4 bg-gradient-to-r ${provider.color} rounded-xl text-white font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed`}
                whileHover={{ scale: connecting ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">{provider.icon}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-bold">{provider.name}</h3>
                    <p className="text-white/80 text-sm">{provider.description}</p>
                  </div>
                  {connecting && selectedProvider === provider.id ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  ) : (
                    <span className="text-white/60">→</span>
                  )}
                </div>
              </motion.button>
            ))}
          </div>

          <div className={`mt-6 p-4 rounded-lg ${
            isDark ? 'bg-white/5' : 'bg-blue-50'
          }`}>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-400 text-xs">i</span>
              </div>
              <div>
                <h4 className={`font-medium ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Coming Soon</h4>
                <p className={`text-sm ${
                  isDark ? 'text-white/60' : 'text-gray-600'
                }`}>
                  Cloud storage integrations are currently in development. 
                  You'll be able to directly import files from your favorite cloud providers soon!
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={onClose}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                isDark 
                  ? 'bg-white/10 hover:bg-white/20 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
