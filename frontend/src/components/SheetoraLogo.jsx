import React from 'react';
import { motion } from 'framer-motion';

const SheetoraLogo = ({ 
  size = 'md', 
  variant = 'full', 
  animated = true, 
  className = '',
  theme = 'gradient' 
}) => {
  const sizes = {
    xs: { container: 'h-6', icon: 'w-6 h-6', text: 'text-sm' },
    sm: { container: 'h-8', icon: 'w-8 h-8', text: 'text-base' },
    md: { container: 'h-10', icon: 'w-10 h-10', text: 'text-xl' },
    lg: { container: 'h-12', icon: 'w-12 h-12', text: 'text-2xl' },
    xl: { container: 'h-16', icon: 'w-16 h-16', text: 'text-3xl' },
    '2xl': { container: 'h-20', icon: 'w-20 h-20', text: 'text-4xl' }
  };

  const currentSize = sizes[size];

  // Professional Logo Icon Component - EXACT Match to User's Design
  const LogoIcon = ({ animated: iconAnimated = true }) => (
    <motion.div 
      className={`${currentSize.icon} relative flex items-center justify-center overflow-hidden ${
        theme === 'gradient' 
          ? 'bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 shadow-xl' 
          : theme === 'dark'
          ? 'bg-gray-800 border border-gray-600'
          : 'bg-white border border-gray-300 shadow-md'
      }`}
      style={{ 
        borderRadius: '22%',
        background: theme === 'gradient' 
          ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #8B5CF6 100%)' 
          : undefined
      }}
      initial={iconAnimated ? { scale: 0, opacity: 0 } : {}}
      animate={iconAnimated ? { scale: 1, opacity: 1 } : {}}
      transition={{ duration: 0.6, ease: "easeOut" }}
      whileHover={iconAnimated ? { 
        scale: 1.05,
        transition: { duration: 0.2 }
      } : {}}
    >
      {/* EXACT Spreadsheet Icon - Larger Grid Inside */}
      <div className="relative z-10 p-1.5">
        <svg 
          className="w-full h-full" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main White Grid Container - Larger to match reference */}
          <motion.rect 
            x="4" y="4" width="16" height="16" 
            fill="white" 
            rx="1.5"
            initial={iconAnimated ? { scale: 0, opacity: 0 } : {}}
            animate={iconAnimated ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          />
          
          {/* Grid Lines - Horizontal (3x3 grid) */}
          <motion.line 
            x1="4" y1="9.33" x2="20" y2="9.33" 
            stroke="#E5E7EB" 
            strokeWidth="0.8"
            initial={iconAnimated ? { pathLength: 0 } : {}}
            animate={iconAnimated ? { pathLength: 1 } : {}}
            transition={{ duration: 0.3, delay: 0.4 }}
          />
          <motion.line 
            x1="4" y1="14.67" x2="20" y2="14.67" 
            stroke="#E5E7EB" 
            strokeWidth="0.8"
            initial={iconAnimated ? { pathLength: 0 } : {}}
            animate={iconAnimated ? { pathLength: 1 } : {}}
            transition={{ duration: 0.3, delay: 0.5 }}
          />
          
          {/* Grid Lines - Vertical (3x3 grid) */}
          <motion.line 
            x1="9.33" y1="4" x2="9.33" y2="20" 
            stroke="#E5E7EB" 
            strokeWidth="0.8"
            initial={iconAnimated ? { pathLength: 0 } : {}}
            animate={iconAnimated ? { pathLength: 1 } : {}}
            transition={{ duration: 0.3, delay: 0.6 }}
          />
          <motion.line 
            x1="14.67" y1="4" x2="14.67" y2="20" 
            stroke="#E5E7EB" 
            strokeWidth="0.8"
            initial={iconAnimated ? { pathLength: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.3, delay: 0.7 }}
          />
          
          {/* Colored Data Cells - Larger and better positioned */}
          {/* Top Row */}
          <motion.rect 
            x="4.8" y="4.8" width="3.7" height="3.7" 
            fill="#10B981" 
            rx="0.4"
            initial={iconAnimated ? { scale: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.25, delay: 0.8 }}
          />
          <motion.rect 
            x="10.15" y="4.8" width="3.7" height="3.7" 
            fill="#3B82F6" 
            rx="0.4"
            initial={iconAnimated ? { scale: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.25, delay: 0.9 }}
          />
          <motion.rect 
            x="15.5" y="4.8" width="3.7" height="3.7" 
            fill="#8B5CF6" 
            rx="0.4"
            initial={iconAnimated ? { scale: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.25, delay: 1.0 }}
          />
          
          {/* Middle Row - First two cells */}
          <motion.rect 
            x="4.8" y="10.15" width="3.7" height="3.7" 
            fill="#F59E0B" 
            rx="0.4"
            initial={iconAnimated ? { scale: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.25, delay: 1.1 }}
          />
          <motion.rect 
            x="10.15" y="10.15" width="3.7" height="3.7" 
            fill="#EF4444" 
            rx="0.4"
            initial={iconAnimated ? { scale: 0 } : {}}
            animate={iconAnimated ? { scale: 1 } : {}}
            transition={{ duration: 0.25, delay: 1.2 }}
          />
        </svg>
      </div>

      {/* Enhanced Glow Effect */}
      {iconAnimated && (
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/10 opacity-40" style={{ borderRadius: '22%' }} />
      )}
    </motion.div>
  );

  // Text Component
  const LogoText = ({ animated: textAnimated = true }) => (
    <motion.span 
      className={`font-bold ${currentSize.text} bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 bg-clip-text text-transparent tracking-wide`}
      initial={textAnimated ? { opacity: 0, x: -20 } : {}}
      animate={textAnimated ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: 0.3, duration: 0.6 }}
      style={{
        fontFamily: "'Inter', 'Segoe UI', 'Roboto', sans-serif",
        letterSpacing: '0.02em'
      }}
    >
SheeTora
    </motion.span>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex ${className}`}>
        <LogoIcon animated={animated} />
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={`inline-flex ${className}`}>
        <LogoText animated={animated} />
      </div>
    );
  }

  // Full logo (default)
  return (
    <motion.div 
      className={`inline-flex items-center space-x-3 ${className}`}
      initial={animated ? { opacity: 0 } : {}}
      animate={animated ? { opacity: 1 } : {}}
      transition={{ duration: 0.5 }}
    >
      <LogoIcon animated={animated} />
      <LogoText animated={animated} />
    </motion.div>
  );
};

// Preset Logo Variations
// eslint-disable-next-line react-refresh/only-export-components
export const SheetoraLogoVariations = {
  // Navigation Logo
  Nav: (props) => (
    <SheetoraLogo 
      size="md" 
      variant="full" 
      animated={false} 
      {...props} 
    />
  ),

  // Hero Logo - Static version for auth pages
  Hero: (props) => (
    <SheetoraLogo 
      size="2xl" 
      variant="full" 
      animated={false} 
      {...props} 
    />
  ),

  // Animated Hero Logo - For landing/home page only
  HeroAnimated: (props) => (
    <SheetoraLogo 
      size="2xl" 
      variant="full" 
      animated={true} 
      {...props} 
    />
  ),

  // Favicon/Small Icon
  Favicon: (props) => (
    <SheetoraLogo 
      size="sm" 
      variant="icon" 
      animated={false} 
      theme="gradient"
      {...props} 
    />
  ),

  // Loading Logo
  Loading: (props) => (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
    >
      <SheetoraLogo 
        size="lg" 
        variant="icon" 
        animated={true} 
        {...props} 
      />
    </motion.div>
  ),

  // Watermark Logo
  Watermark: (props) => (
    <SheetoraLogo 
      size="xs" 
      variant="full" 
      animated={false} 
      className="opacity-60" 
      {...props} 
    />
  )
};

export default SheetoraLogo;
