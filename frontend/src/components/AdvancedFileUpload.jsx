import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import api from '../utils/axios';

export default function AdvancedFileUpload({ onUploadComplete, onClose }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  // const [uploadProgress, setUploadProgress] = useState({});
  const [completedFiles, setCompletedFiles] = useState([]);
  const { isDark } = useTheme();

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending', // pending, uploading, completed, error
      progress: 0,
      error: null
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
      'application/json': ['.json']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: true
  });

  const uploadFile = async (fileItem) => {
    const formData = new FormData();
    formData.append('file', fileItem.file);

    try {
      setFiles(prev => prev.map(f => 
        f.id === fileItem.id ? { ...f, status: 'uploading', progress: 0 } : f
      ));

      const response = await api.post('/uploads', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setFiles(prev => prev.map(f => 
            f.id === fileItem.id ? { ...f, progress } : f
          ));
        }
      });

      setFiles(prev => prev.map(f => 
        f.id === fileItem.id ? { 
          ...f, 
          status: 'completed', 
          progress: 100,
          uploadData: response.data 
        } : f
      ));

      setCompletedFiles(prev => [...prev, {
        ...fileItem,
        uploadData: response.data
      }]);

    } catch (error) {
      console.error('Upload failed:', error);
      setFiles(prev => prev.map(f => 
        f.id === fileItem.id ? { 
          ...f, 
          status: 'error', 
          error: error.response?.data?.message || 'Upload failed'
        } : f
      ));
    }
  };

  const uploadAllFiles = async () => {
    setUploading(true);
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    // Upload files sequentially to avoid overwhelming the server
    for (const fileItem of pendingFiles) {
      await uploadFile(fileItem);
    }
    
    setUploading(false);
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'uploading': return '📤';
      case 'completed': return '✅';
      case 'error': return '❌';
      default: return '📄';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-400';
      case 'uploading': return 'text-blue-400';
      case 'completed': return 'text-green-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const handleComplete = () => {
    onUploadComplete(completedFiles);
    onClose();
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
        className={`glass-card max-w-4xl w-full max-h-[90vh] overflow-hidden ${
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
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-2xl">📤</span>
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>Advanced File Upload</h2>
              <p className={isDark ? 'text-white/70' : 'text-gray-600'}>
                Upload multiple files with progress tracking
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

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Drop Zone */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 mb-6 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-blue-400 bg-blue-500/10'
                : isDark
                  ? 'border-white/30 hover:border-white/50 hover:bg-white/5'
                  : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <motion.div
              animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-3xl">📁</span>
              </div>
              {isDragActive ? (
                <p className="text-xl text-blue-500 font-semibold">Drop files here...</p>
              ) : (
                <>
                  <p className={`text-xl font-semibold mb-2 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Drag & drop files here, or click to browse
                  </p>
                  <p className={isDark ? 'text-white/60' : 'text-gray-600'}>
                    Supports: .xlsx, .xls, .csv, .json (max 50MB each)
                  </p>
                </>
              )}
            </motion.div>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-3 mb-6">
              <h3 className={`text-lg font-bold flex items-center ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                <span className="mr-2">📋</span>
                Files ({files.length})
              </h3>
              
              <AnimatePresence>
                {files.map((fileItem) => (
                  <motion.div
                    key={fileItem.id}
                    className={`glass-card p-4 ${
                      isDark ? 'bg-white/5' : 'bg-gray-50 border border-gray-200'
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <span className={`text-2xl ${getStatusColor(fileItem.status)}`}>
                          {getStatusIcon(fileItem.status)}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                          {fileItem.file.name}
                        </p>
                        <p className={`text-sm ${
                          isDark ? 'text-white/60' : 'text-gray-600'
                        }`}>
                          {formatFileSize(fileItem.file.size)}
                        </p>
                        {fileItem.error && (
                          <p className="text-red-400 text-sm mt-1">{fileItem.error}</p>
                        )}
                      </div>

                      {fileItem.status === 'uploading' && (
                        <div className="flex-shrink-0 w-32">
                          <div className={`rounded-full h-2 overflow-hidden ${
                            isDark ? 'bg-white/10' : 'bg-gray-200'
                          }`}>
                            <motion.div
                              className="bg-blue-500 h-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${fileItem.progress}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                          <p className={`text-xs mt-1 text-center ${
                            isDark ? 'text-white/60' : 'text-gray-600'
                          }`}>
                            {fileItem.progress}%
                          </p>
                        </div>
                      )}

                      {fileItem.status === 'pending' && (
                        <button
                          onClick={() => removeFile(fileItem.id)}
                          className="flex-shrink-0 w-8 h-8 bg-red-500/20 hover:bg-red-500/30 rounded-lg flex items-center justify-center transition-colors"
                        >
                          <span className="text-red-400 text-sm">×</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Action Buttons */}
          {files.length > 0 && (
            <div className={`flex items-center justify-between pt-4 border-t ${
              isDark ? 'border-white/10' : 'border-gray-200'
            }`}>
              <div className={isDark ? 'text-white/70' : 'text-gray-600'}>
                {files.filter(f => f.status === 'completed').length} of {files.length} completed
              </div>
              
              <div className="flex space-x-3">
                {completedFiles.length > 0 && (
                  <button
                    onClick={handleComplete}
                    className="btn-primary"
                  >
                    <span className="mr-2">✅</span>
                    Done ({completedFiles.length})
                  </button>
                )}
                
                {files.some(f => f.status === 'pending') && (
                  <button
                    onClick={uploadAllFiles}
                    disabled={uploading}
                    className="btn-secondary"
                  >
                    {uploading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <span className="mr-2">🚀</span>
                        Upload All
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
