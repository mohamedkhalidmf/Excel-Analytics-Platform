import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';
import { Icons } from './Icons';

const MobileNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { isDark } = useTheme();
  const [showMenu, setShowMenu] = useState(false);
  const [canInstall, setCanInstall] = useState(false);

  // Listen for PWA install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredPrompt = e;
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      console.log('✅ PWA was installed');
      setCanInstall(false);
      window.deferredPrompt = null;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (!user || location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  // Optimize touch interactions
  // const handleTouchStart = (e) => {
  //   // Prevent 300ms click delay on mobile
  //   e.preventDefault();
  // };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
    setShowMenu(false);
  };

  // Handle Settings button
  const handleSettings = () => {
    // For now, show a modal or navigate to settings page
    alert('Settings feature coming soon! You can change theme using the toggle above.');
    setShowMenu(false);
  };

  // Handle Help & Support
  const handleHelp = () => {
    // Open help documentation or support page
    window.open('mailto:support@sheetora.com?subject=Help Request&body=Hi, I need help with...', '_blank');
    setShowMenu(false);
  };

  // Handle About
  const handleAbout = () => {
    alert(`SheeTora v1.0\n\nAdvanced Excel Analytics Platform\n\nTransform your Excel data into powerful insights with AI-powered analytics.\n\nDeveloped with ❤️ for data professionals.`);
    setShowMenu(false);
  };

  // Handle Install App (PWA)
  const handleInstallApp = () => {
    if (window.deferredPrompt) {
      window.deferredPrompt.prompt();
      window.deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('✅ User accepted the install prompt');
          alert('App installed successfully! You can now use SheeTora offline.');
        } else {
          console.log('❌ User dismissed the install prompt');
        }
        window.deferredPrompt = null;
      });
    } else {
      // Fallback for browsers that don't support PWA installation
      alert('To install SheeTora:\n\n1. Open browser menu (⋮)\n2. Select "Add to Home Screen" or "Install App"\n3. Follow the prompts\n\nThis will allow you to use SheeTora like a native app!');
    }
    setShowMenu(false);
  };

  const navItems = [
    { path: '/dashboard', icon: Icons.Home, label: 'Dashboard' },
    { path: '/upload', icon: Icons.Upload, label: 'Upload' },
    { path: '/analysis', icon: Icons.Chart, label: 'Analysis' },
    { path: '/admin', icon: Icons.Admin, label: 'Admin' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Bottom Navigation - Optimized for touch */}
      <div className="fixed bottom-0 left-0 right-0 z-40 block md:hidden">
        <div className={`backdrop-blur-xl border-t px-2 py-1 ${
          isDark 
            ? 'bg-gray-900/90 border-gray-700/30' 
            : 'bg-white/90 border-gray-200/30'
        }`}>
          <div className="flex justify-around items-center max-w-sm mx-auto">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center p-3 rounded-2xl transition-all duration-200 min-h-[60px] min-w-[60px] ${
                    isActive(item.path)
                      ? 'bg-blue-500/20 text-blue-400 scale-105 shadow-lg'
                      : isDark 
                        ? 'text-gray-400 hover:text-blue-400 hover:bg-gray-800/50 active:scale-95'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-100/50 active:scale-95'
                  }`}
                >
                  <IconComponent className="w-6 h-6 mb-1 filter drop-shadow-sm" />
                  <span className="text-xs font-medium leading-tight text-center">{item.label}</span>
                  {isActive(item.path) && (
                    <div className="absolute -top-1 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  )}
                </Link>
              );
            })}
            
            {/* Profile/Menu Button */}
            <button
              onClick={() => setShowMenu(!showMenu)}
              className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 min-h-[60px] min-w-[60px] ${
                showMenu
                  ? 'bg-purple-500/20 text-purple-400 scale-110'
                  : isDark
                    ? 'text-gray-400 hover:text-purple-400 hover:bg-gray-800/50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-100/50'
              }`}
            >
              <Icons.User className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {showMenu && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMenu(false)}
          ></div>
          
          <div className="absolute bottom-0 left-0 right-0 glass-card rounded-t-3xl p-6 animate-slide-up">
            {/* User Info */}
            <div className="flex items-center space-x-4 mb-6 p-4 bg-white/5 rounded-2xl">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <h3 className="text-white font-semibold">{user?.name || 'User'}</h3>
                <p className="text-white/60 text-sm">{user?.email}</p>
              </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center space-x-3">
                  <Icons.Sparkles className="w-5 h-5" />
                  <span className={isDark ? 'text-white' : 'text-gray-900'}>Theme</span>
                </div>
                <ThemeToggle size="sm" />
              </div>
              
              <button
                onClick={handleSettings}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                  isDark 
                    ? 'text-white/80 hover:text-white hover:bg-white/5' 
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icons.Settings className="w-5 h-5" />
                <span>Settings</span>
              </button>
              
              <button
                onClick={handleHelp}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                  isDark 
                    ? 'text-white/80 hover:text-white hover:bg-white/5' 
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icons.HelpCircle className="w-5 h-5" />
                <span>Help & Support</span>
              </button>
              
              <button
                onClick={handleAbout}
                className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                  isDark 
                    ? 'text-white/80 hover:text-white hover:bg-white/5' 
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icons.Info className="w-5 h-5" />
                <span>About</span>
              </button>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleInstallApp}
                className={`w-full flex items-center justify-center space-x-2 p-3 rounded-xl font-medium transition-all shadow-lg hover:shadow-xl ${
                  canInstall 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white' 
                    : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white'
                }`}
              >
                {canInstall ? (
                  <Icons.Phone className="w-5 h-5" />
                ) : (
                  <Icons.Globe className="w-5 h-5" />
                )}
                <span>{canInstall ? 'Install App' : 'App Info'}</span>
              </button>
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 p-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-medium hover:from-red-600 hover:to-pink-600 transition-all"
              >
                <Icons.LogIn className="w-5 h-5 rotate-180" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowMenu(false)}
              className="absolute top-4 right-4 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
            >
              <Icons.X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Spacer for bottom navigation */}
      <div className="h-20 block md:hidden"></div>
    </>
  );
};

export default MobileNavigation;
