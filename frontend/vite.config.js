import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Enable React Fast Refresh for better development experience
      fastRefresh: true,
      // Optimize React in production
      jsxRuntime: 'automatic'
    })
  ],
  
  // Build optimizations for cross-platform performance
  build: {
    target: ['es2015', 'chrome58', 'firefox57', 'safari11'], // Better browser support
    minify: 'terser',
    sourcemap: false, // Disable sourcemaps for production to reduce bundle size
    chunkSizeWarningLimit: 1000, // Increase chunk size warning limit
    rollupOptions: {
      output: {
        // Optimized chunk splitting for better caching and loading
        manualChunks: {
          // Core React chunks
          'react-core': ['react', 'react-dom'],
          'react-router': ['react-router-dom'],
          'redux-toolkit': ['@reduxjs/toolkit', 'react-redux'],
          
          // UI and visualization chunks
          'charts': ['chart.js', 'react-chartjs-2', 'chartjs-plugin-zoom'],
          'three-js': ['three'],
          
          // Utility chunks
          'utils': ['axios', 'date-fns'],
          
          // Animation and UI libraries
          'animations': ['framer-motion'],
          
          // Split large pages into separate chunks
          'dashboard': ['./src/pages/Dashboard.jsx'],
          'analysis': ['./src/pages/AnalysisPage.jsx'],
          'upload': ['./src/pages/UploadPage.jsx']
        },
        // Optimize file naming for better caching
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'], // Remove specific console methods
        passes: 2 // Multiple compression passes for better optimization
      },
      mangle: {
        safari10: true // Fix Safari 10 issues
      }
    },
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Optimize assets
    assetsInlineLimit: 4096 // Inline assets smaller than 4kb
  },
  
  // Development server
  server: {
    port: 5173,
    host: '0.0.0.0', // Allow external connections
    open: false, // Don't auto-open browser
    cors: true,
    hmr: {
      port: 5173,
      host: 'localhost',
      overlay: false,  // Disable error overlay to prevent issues
      clientPort: 5173 // Ensure client connects to correct port
    },
    // Fix WebSocket connection issues
    ws: {
      port: 5173,
      host: 'localhost'
    }
  },
  
  // Preview server (for production build testing)
  preview: {
    port: 4173,
    host: true
  },
  
  // Path resolution
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@components': resolve(__dirname, 'src/components'),
      '@pages': resolve(__dirname, 'src/pages'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@features': resolve(__dirname, 'src/features')
    }
  },
  
  // Environment variables
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString())
  },
  
  // CSS optimization
  css: {
    devSourcemap: true
  },
  
  // Dependency optimization for faster dev server startup
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      'react-router-dom', 
      '@reduxjs/toolkit', 
      'react-redux',
      'axios',
      'chart.js',
      'react-chartjs-2',
      'framer-motion',
      'jspdf'
    ],
    exclude: ['three'], // Exclude large libraries that don't need pre-bundling
    force: false, // Only force when needed
    esbuildOptions: {
      target: 'es2020'
    }
  },
  
  // Performance optimizations
  esbuild: {
    // Drop console and debugger in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Enable tree shaking
    treeShaking: true
  }
})
