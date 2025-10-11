import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import AdvancedFileUpload from '../components/AdvancedFileUpload';
import URLImport from '../components/URLImport';
import CloudImport from '../components/CloudImport';
import Footer from '../components/Footer';

export default function UploadPage() {
  const [showAdvancedUpload, setShowAdvancedUpload] = useState(false);
  const [showURLImport, setShowURLImport] = useState(false);
  const [showCloudImport, setShowCloudImport] = useState(false);
  const [recentUploads, setRecentUploads] = useState([]);
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleUploadComplete = (completedFiles) => {
    setRecentUploads(prev => [...completedFiles, ...prev].slice(0, 5));
    setShowAdvancedUpload(false);
    setShowURLImport(false);
    setShowCloudImport(false);
    
    // Show success message or redirect
    if (completedFiles.length === 1) {
      // Navigate to analysis page for single file
      const uploadId = completedFiles[0].uploadData?.upload?._id;
      if (uploadId) {
        navigate(`/analysis?uploadId=${uploadId}`);
      } else {
        console.error('Upload ID not found in response:', completedFiles[0]);
      }
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <motion.div 
      className="min-h-screen relative overflow-hidden transition-all duration-300 bg-theme-primary text-theme-primary"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Ultra-modern animated background */}
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }`}>
        <div className={`absolute inset-0 ${
          isDark 
            ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20' 
            : 'bg-gradient-to-r from-blue-100/30 to-purple-100/30'
        }`}></div>
        
        {/* Floating background elements */}
        <motion.div 
          className={`absolute top-20 left-20 w-72 h-72 rounded-full blur-3xl ${
            isDark ? 'bg-blue-500/10' : 'bg-blue-400/20'
          }`}
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className={`absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-purple-500/10' : 'bg-purple-400/20'
          }`}
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -40, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="glass-card mx-4 sm:mx-6 mt-4 sm:mt-6 rounded-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <motion.div 
              className="text-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div 
                className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-white text-3xl">📤</span>
              </motion.div>
              <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-black mb-4 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Upload Your Data
              </h1>
              <p className={`text-base sm:text-lg lg:text-xl max-w-2xl mx-auto ${
                isDark ? 'text-white/70' : 'text-gray-600'
              }`}>
                Transform your Excel, CSV, and JSON files into powerful insights with SheeTora's advanced analytics platform
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Quick Upload Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
            <div 
              onClick={() => setShowAdvancedUpload(true)}
              className="glass-card hover-lift cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-5 group-hover:opacity-15 transition-opacity"></div>
              <div className="relative z-10 text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <span className="text-white text-2xl">🚀</span>
                </div>
                <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Advanced Upload</h3>
                <p className={`text-sm ${isDark ? 'text-white/70' : 'text-gray-600'}`}>Drag & drop multiple files with progress tracking</p>
              </div>
            </div>

            <div 
              onClick={() => setShowURLImport(true)}
              className="glass-card hover-lift cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-500 opacity-5 group-hover:opacity-15 transition-opacity"></div>
              <div className="relative z-10 text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <span className="text-white text-2xl">🔗</span>
                </div>
                <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>URL Import</h3>
                <p className={`text-sm ${isDark ? 'text-white/70' : 'text-gray-600'}`}>Import data directly from web URLs</p>
              </div>
            </div>

            <div 
              onClick={() => setShowCloudImport(true)}
              className="glass-card hover-lift cursor-pointer group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 opacity-5 group-hover:opacity-15 transition-opacity"></div>
              <div className="relative z-10 text-center p-8">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <span className="text-white text-2xl">☁️</span>
                </div>
                <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Cloud Import</h3>
                <p className={`text-sm ${isDark ? 'text-white/70' : 'text-gray-600'}`}>Connect to Google Drive, Dropbox, OneDrive</p>
              </div>
            </div>
          </div>

          {/* Supported Formats */}
          <div className="glass-card mb-12 p-8">
            <h2 className={`text-2xl font-bold mb-6 text-center ${isDark ? 'text-white' : 'text-gray-900'}`}>Supported File Formats</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-2xl">📊</span>
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>Excel Files</h3>
                <p className={`text-sm ${isDark ? 'text-white/60' : 'text-gray-600'}`}>.xlsx, .xls</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-2xl">📋</span>
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>CSV Files</h3>
                <p className={`text-sm ${isDark ? 'text-white/60' : 'text-gray-600'}`}>.csv</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-2xl">📄</span>
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>JSON Files</h3>
                <p className={`text-sm ${isDark ? 'text-white/60' : 'text-gray-600'}`}>.json</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-2xl">🔄</span>
                </div>
                <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>More Soon</h3>
                <p className={`text-sm ${isDark ? 'text-white/60' : 'text-gray-600'}`}>TSV, XML, API</p>
              </div>
            </div>
          </div>

          {/* Recent Uploads */}
          {recentUploads.length > 0 && (
            <div className="glass-card p-8">
              <h2 className={`text-2xl font-bold mb-6 flex items-center ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                <span className="mr-3">📁</span>
                Recent Uploads
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentUploads.map((upload, index) => (
                  <div key={index} className={`p-4 rounded-xl transition-colors ${
                    isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                        <span className="text-white">📄</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>{upload.name}</p>
                        <p className={`text-xs ${
                          isDark ? 'text-white/60' : 'text-gray-600'
                        }`}>
                          {formatFileSize(upload.size)} • {formatDate(new Date())}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Tips */}
          <div className="glass-card p-8 mt-8">
            <h2 className={`text-2xl font-bold mb-6 flex items-center ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              <span className="mr-3">💡</span>
              Upload Tips
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-400 text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>Clean Data</h4>
                    <p className={`text-sm ${
                      isDark ? 'text-white/60' : 'text-gray-600'
                    }`}>Remove empty rows and columns for better analysis</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-green-400 text-xs">✓</span>
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>Header Row</h4>
                    <p className={`text-sm ${
                      isDark ? 'text-white/60' : 'text-gray-600'
                    }`}>Include column headers in the first row</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-400 text-xs">i</span>
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>File Size</h4>
                    <p className={`text-sm ${
                      isDark ? 'text-white/60' : 'text-gray-600'
                    }`}>Maximum file size is 50MB per file</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-400 text-xs">i</span>
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>Multiple Sheets</h4>
                    <p className={`text-sm ${
                      isDark ? 'text-white/60' : 'text-gray-600'
                    }`}>Excel files with multiple sheets are fully supported</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Upload Modal */}
      {showAdvancedUpload && (
        <AdvancedFileUpload
          onUploadComplete={handleUploadComplete}
          onClose={() => setShowAdvancedUpload(false)}
        />
      )}

      {/* URL Import Modal */}
      {showURLImport && (
        <URLImport
          onUploadComplete={handleUploadComplete}
          onClose={() => setShowURLImport(false)}
        />
      )}

      {/* Cloud Import Modal */}
      {showCloudImport && (
        <CloudImport
          onUploadComplete={handleUploadComplete}
          onClose={() => setShowCloudImport(false)}
        />
      )}

      {/* Professional Footer */}
      <Footer />
    </motion.div>
  );
}
