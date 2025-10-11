import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

// Skeleton Table Component
export const SkeletonTable = ({ rows = 5, columns = 4 }) => {
  const { isDark } = useTheme();
  
  return (
    <div className={`rounded-xl border overflow-hidden ${
      isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-200 bg-white'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
      }`}>
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, index) => (
            <div
              key={index}
              className={`h-4 rounded animate-pulse ${
                isDark ? 'bg-gray-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
      
      {/* Rows */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div
                  key={colIndex}
                  className={`h-3 rounded animate-pulse ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}
                  style={{
                    animationDelay: `${(rowIndex * columns + colIndex) * 0.1}s`
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Spinner Loader Component
export const SpinnerLoader = ({ 
  size = 'md', 
  color = 'blue', 
  text = '', 
  className = '' 
}) => {
  const { isDark } = useTheme();
  
  const sizes = {
    xs: 'w-4 h-4',
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };
  
  const colors = {
    blue: 'border-blue-500',
    purple: 'border-purple-500',
    green: 'border-green-500',
    red: 'border-red-500',
    yellow: 'border-yellow-500',
    indigo: 'border-indigo-500'
  };
  
  return (
    <div className={`flex flex-col items-center justify-center space-y-3 ${className}`}>
      <motion.div
        className={`${sizes[size]} border-4 ${colors[color]} border-t-transparent rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      {text && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-sm font-medium ${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
};

// Pulse Loader Component
export const PulseLoader = ({ 
  dots = 3, 
  color = 'blue', 
  size = 'md',
  className = '' 
}) => {
  const sizes = {
    xs: 'w-1 h-1',
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };
  
  const colors = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    indigo: 'bg-indigo-500'
  };
  
  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {Array.from({ length: dots }).map((_, index) => (
        <motion.div
          key={index}
          className={`${sizes[size]} ${colors[color]} rounded-full`}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: index * 0.2,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// Skeleton Card Component
export const SkeletonCard = ({ className = '' }) => {
  const { isDark } = useTheme();
  
  return (
    <div className={`p-6 rounded-xl border ${
      isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-200 bg-white'
    } ${className}`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg animate-pulse ${
            isDark ? 'bg-gray-600' : 'bg-gray-300'
          }`} />
          <div className="flex-1 space-y-2">
            <div className={`h-4 w-3/4 rounded animate-pulse ${
              isDark ? 'bg-gray-600' : 'bg-gray-300'
            }`} />
            <div className={`h-3 w-1/2 rounded animate-pulse ${
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            }`} />
          </div>
        </div>
        
        {/* Content */}
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className={`h-3 rounded animate-pulse ${
                isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}
              style={{
                width: `${Math.random() * 40 + 60}%`,
                animationDelay: `${index * 0.1}s`
              }}
            />
          ))}
        </div>
        
        {/* Footer */}
        <div className="flex justify-between items-center pt-4">
          <div className={`h-8 w-20 rounded animate-pulse ${
            isDark ? 'bg-gray-600' : 'bg-gray-300'
          }`} />
          <div className={`h-8 w-16 rounded animate-pulse ${
            isDark ? 'bg-gray-600' : 'bg-gray-300'
          }`} />
        </div>
      </div>
    </div>
  );
};

// Loading Overlay Component
export const LoadingOverlay = ({ 
  isVisible, 
  text = 'Loading...', 
  spinner = true,
  className = '' 
}) => {
  const { isDark } = useTheme();
  
  if (!isVisible) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isDark ? 'bg-gray-900/80' : 'bg-white/80'
      } backdrop-blur-sm ${className}`}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`p-8 rounded-2xl ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } border shadow-2xl`}
      >
        <div className="flex flex-col items-center space-y-4">
          {spinner && <SpinnerLoader size="lg" text={text} />}
          {!spinner && (
            <motion.p
              className={`text-lg font-medium ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              {text}
            </motion.p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// Progress Bar Component
export const ProgressBar = ({ 
  progress = 0, 
  color = 'blue', 
  size = 'md',
  showPercentage = true,
  className = '' 
}) => {
  const { isDark } = useTheme();
  
  const sizes = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };
  
  const colors = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    indigo: 'bg-indigo-500'
  };
  
  return (
    <div className={`w-full ${className}`}>
      {showPercentage && (
        <div className="flex justify-between items-center mb-2">
          <span className={`text-sm font-medium ${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Progress
          </span>
          <span className={`text-sm font-medium ${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {Math.round(progress)}%
          </span>
        </div>
      )}
      <div className={`w-full ${sizes[size]} ${
        isDark ? 'bg-gray-700' : 'bg-gray-200'
      } rounded-full overflow-hidden`}>
        <motion.div
          className={`${sizes[size]} ${colors[color]} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export default {
  SkeletonTable,
  SpinnerLoader,
  PulseLoader,
  SkeletonCard,
  LoadingOverlay,
  ProgressBar
};
