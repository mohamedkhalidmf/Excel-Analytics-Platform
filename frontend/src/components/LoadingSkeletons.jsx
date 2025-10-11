import React from 'react';

// Base skeleton component
const SkeletonBase = ({ className = '', children, ...props }) => (
  <div 
    className={`animate-pulse bg-white/10 rounded-lg ${className}`} 
    {...props}
  >
    {children}
  </div>
);

// Dashboard skeleton
export const DashboardSkeleton = () => (
  <div className="min-h-screen relative overflow-hidden">
    {/* Background */}
    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"></div>
    
    <div className="relative z-10">
      {/* Header skeleton */}
      <div className="glass-card mx-6 mt-6 rounded-2xl p-8">
        <div className="flex items-center space-x-4">
          <SkeletonBase className="w-16 h-16 rounded-2xl" />
          <div className="flex-1">
            <SkeletonBase className="h-8 w-64 mb-2" />
            <SkeletonBase className="h-4 w-96" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <SkeletonBase className="h-4 w-20" />
                <SkeletonBase className="w-8 h-8 rounded-lg" />
              </div>
              <SkeletonBase className="h-8 w-16 mb-2" />
              <SkeletonBase className="h-3 w-24" />
            </div>
          ))}
        </div>

        {/* Content sections skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="glass-card p-6">
            <div className="flex items-center space-x-3 mb-6">
              <SkeletonBase className="w-8 h-8 rounded-lg" />
              <SkeletonBase className="h-6 w-32" />
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl">
                  <SkeletonBase className="w-12 h-12 rounded-xl" />
                  <div className="flex-1">
                    <SkeletonBase className="h-4 w-32 mb-2" />
                    <SkeletonBase className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center space-x-3 mb-6">
              <SkeletonBase className="w-8 h-8 rounded-lg" />
              <SkeletonBase className="h-6 w-32" />
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl">
                  <SkeletonBase className="w-12 h-12 rounded-xl" />
                  <div className="flex-1">
                    <SkeletonBase className="h-4 w-40 mb-2" />
                    <SkeletonBase className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Chart skeleton
export const ChartSkeleton = ({ height = 400 }) => (
  <div className="glass-card p-6">
    <div className="flex items-center justify-between mb-6">
      <SkeletonBase className="h-6 w-48" />
      <SkeletonBase className="w-10 h-10 rounded-lg" />
    </div>
    <div className={`relative`} style={{ height: `${height}px` }}>
      <SkeletonBase className="w-full h-full rounded-xl" />
      {/* Chart elements overlay */}
      <div className="absolute inset-0 flex items-end justify-around p-4">
        {[...Array(8)].map((_, i) => (
          <SkeletonBase 
            key={i} 
            className="w-8 bg-white/20" 
            style={{ height: `${Math.random() * 60 + 20}%` }}
          />
        ))}
      </div>
    </div>
  </div>
);

// Table skeleton
export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="glass-card p-6">
    <div className="flex items-center justify-between mb-6">
      <SkeletonBase className="h-6 w-32" />
      <SkeletonBase className="h-8 w-24 rounded-lg" />
    </div>
    
    {/* Table header */}
    <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {[...Array(columns)].map((_, i) => (
        <SkeletonBase key={i} className="h-4 w-full" />
      ))}
    </div>
    
    {/* Table rows */}
    <div className="space-y-3">
      {[...Array(rows)].map((_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {[...Array(columns)].map((_, colIndex) => (
            <SkeletonBase key={colIndex} className="h-8 w-full" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

// Upload skeleton
export const UploadSkeleton = () => (
  <div className="min-h-screen relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"></div>
    
    <div className="relative z-10">
      {/* Header */}
      <div className="glass-card mx-6 mt-6 rounded-2xl p-8">
        <div className="text-center">
          <SkeletonBase className="w-20 h-20 rounded-2xl mx-auto mb-6" />
          <SkeletonBase className="h-8 w-64 mx-auto mb-4" />
          <SkeletonBase className="h-4 w-96 mx-auto" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Upload options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-card p-8 text-center">
              <SkeletonBase className="w-16 h-16 rounded-2xl mx-auto mb-4" />
              <SkeletonBase className="h-6 w-32 mx-auto mb-2" />
              <SkeletonBase className="h-4 w-48 mx-auto" />
            </div>
          ))}
        </div>

        {/* File formats */}
        <div className="glass-card p-8">
          <SkeletonBase className="h-6 w-48 mx-auto mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="text-center">
                <SkeletonBase className="w-16 h-16 rounded-xl mx-auto mb-3" />
                <SkeletonBase className="h-4 w-20 mx-auto mb-1" />
                <SkeletonBase className="h-3 w-16 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Analysis skeleton
export const AnalysisSkeleton = () => (
  <div className="min-h-screen relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"></div>
    
    <div className="relative z-10">
      {/* Header */}
      <div className="glass-card mx-6 mt-6 rounded-2xl p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <SkeletonBase className="w-16 h-16 rounded-2xl" />
            <div>
              <SkeletonBase className="h-8 w-48 mb-2" />
              <SkeletonBase className="h-4 w-64" />
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-white/10 rounded-xl p-1">
            {[...Array(3)].map((_, i) => (
              <SkeletonBase key={i} className="h-10 w-24 rounded-lg" />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Configuration panel */}
        <div className="glass-card mb-8 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <SkeletonBase className="w-8 h-8 rounded-lg" />
            <SkeletonBase className="h-6 w-32" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i}>
                <SkeletonBase className="h-4 w-24 mb-2" />
                <SkeletonBase className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => (
              <div key={i}>
                <SkeletonBase className="h-4 w-20 mb-2" />
                <SkeletonBase className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>

        {/* Chart area */}
        <ChartSkeleton height={500} />
      </div>
    </div>
  </div>
);

// Card skeleton
export const CardSkeleton = ({ className = '' }) => (
  <div className={`glass-card p-6 ${className}`}>
    <div className="flex items-center justify-between mb-4">
      <SkeletonBase className="h-4 w-24" />
      <SkeletonBase className="w-8 h-8 rounded-lg" />
    </div>
    <SkeletonBase className="h-8 w-16 mb-2" />
    <SkeletonBase className="h-3 w-20" />
  </div>
);

// List item skeleton
export const ListItemSkeleton = () => (
  <div className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl">
    <SkeletonBase className="w-12 h-12 rounded-xl" />
    <div className="flex-1">
      <SkeletonBase className="h-4 w-32 mb-2" />
      <SkeletonBase className="h-3 w-24" />
    </div>
    <SkeletonBase className="w-8 h-8 rounded-lg" />
  </div>
);

// Button skeleton
export const ButtonSkeleton = ({ className = '' }) => (
  <SkeletonBase className={`h-10 w-24 rounded-lg ${className}`} />
);

// Text skeleton
export const TextSkeleton = ({ lines = 3, className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    {[...Array(lines)].map((_, i) => (
      <SkeletonBase 
        key={i} 
        className={`h-4 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`} 
      />
    ))}
  </div>
);

// Loading spinner with text
export const LoadingSpinner = ({ text = 'Loading...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`loading-spinner ${sizeClasses[size]} mb-4`}></div>
      <p className="text-white/70 text-sm">{text}</p>
    </div>
  );
};

// Page loading overlay
export const PageLoadingOverlay = ({ text = 'Loading...' }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
    <div className="glass-card p-8 text-center">
      <div className="w-16 h-16 loading-spinner mx-auto mb-4"></div>
      <p className="text-white text-lg font-medium">{text}</p>
    </div>
  </div>
);

// Page loader for route transitions
export const PageLoader = ({ className = '' }) => (
  <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center ${className}`}>
    <div className="text-center">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
      </div>
      <div className="animate-pulse">
        <div className="h-4 bg-white/20 rounded w-32 mx-auto mb-2"></div>
        <div className="h-3 bg-white/10 rounded w-24 mx-auto"></div>
      </div>
    </div>
  </div>
);

export default {
  DashboardSkeleton,
  ChartSkeleton,
  TableSkeleton,
  UploadSkeleton,
  AnalysisSkeleton,
  CardSkeleton,
  ListItemSkeleton,
  ButtonSkeleton,
  TextSkeleton,
  LoadingSpinner,
  PageLoadingOverlay,
  PageLoader
};
