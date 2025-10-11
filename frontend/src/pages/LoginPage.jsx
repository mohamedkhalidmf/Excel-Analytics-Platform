import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { loginUser } from '../features/auth/authSlice';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import ThemeToggle from '../components/ThemeToggle';
import { SheetoraLogoVariations } from '../components/SheetoraLogo';
import Footer from '../components/Footer';
import { loadFormData, saveFormData, clearFormData } from '../utils/formPersistence';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);
  const { isDark } = useTheme();

  // Load saved form data on component mount
  useEffect(() => {
    const savedForm = loadFormData('login', { email: '', password: '' });
    if (savedForm.email) {
      setForm(savedForm);
    }
  }, []);

  const onChange = e => {
    const { name, value } = e.target;
    const newForm = { ...form, [name]: value };
    setForm(newForm);
    
    // Save form data to prevent loss on refresh
    saveFormData('login', newForm);
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!form.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!form.password) {
      errors.password = 'Password is required';
    } else if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    
    if (!validateForm()) return;
    
    try {
      const res = await dispatch(loginUser({ email: form.email, password: form.password }));
      if (res.meta.requestStatus === 'fulfilled') {
        // Clear saved form data on successful login
        clearFormData('login');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Form will stay filled, no refresh
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-theme-primary text-theme-primary" style={{ minHeight: '100vh' }}>
      {/* Premium Animated Background */}
      <div className="absolute inset-0">
        <div className={`absolute inset-0 ${
          isDark 
            ? 'bg-gradient-to-br from-slate-900 via-blue-950 to-purple-950' 
            : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'
        }`} />
        
        {/* Floating Data Particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${
              i % 4 === 0 ? 'w-2 h-2' : i % 4 === 1 ? 'w-3 h-3' : i % 4 === 2 ? 'w-4 h-4' : 'w-1 h-1'
            } ${
              isDark ? 'bg-blue-400/20' : 'bg-blue-500/30'
            }`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.random() * 20 - 10, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 4 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut"
            }}
          />
        ))}
        
        {/* Gradient Orbs */}
        <motion.div 
          className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-blue-500/10' : 'bg-blue-400/20'
          }`}
          animate={{ 
            scale: [1, 1.1, 1],
            x: [0, 30, 0],
            y: [0, -20, 0]
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
        <motion.div 
          className={`absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl ${
            isDark ? 'bg-purple-500/10' : 'bg-purple-400/20'
          }`}
          animate={{ 
            scale: [1.1, 1, 1.1],
            x: [0, -25, 0],
            y: [0, 20, 0]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md mx-auto"
        >
          {/* Ultimate Glassmorphism Card */}
          <div className={`backdrop-blur-2xl rounded-3xl border p-8 shadow-2xl ${
            isDark 
              ? 'bg-white/5 border-white/10 shadow-black/20' 
              : 'bg-white/95 border-gray-200 shadow-gray-900/10'
          }`} style={{ 
            backdropFilter: 'blur(24px)', 
            WebkitBackdropFilter: 'blur(24px)',
            boxShadow: isDark 
              ? '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)' 
              : '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(209, 213, 219, 0.5)'
          }}>
            
            {/* Premium Brand Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-center mb-8"
            >
              <div className="mb-6">
                <SheetoraLogoVariations.Hero />
              </div>
              <h1 className={`text-3xl font-black mb-3 ${
                isDark ? 'text-white drop-shadow-lg' : 'text-gray-900'
              }`}>
                Welcome Back
              </h1>
              <p className={`text-base ${
                isDark ? 'text-gray-100 drop-shadow-md' : 'text-gray-600'
              }`}>
                Sign in to SheeTora
              </p>
            </motion.div>

            {/* Enhanced Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl backdrop-blur-sm"
                >
                  <div className="flex items-center text-red-500 text-sm font-medium">
                    <Icons.AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Premium Login Form */}
            <form onSubmit={onSubmit} className="space-y-6">
              {/* Email Field */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                <label className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-100' : 'text-gray-700'
                }`}>
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.Mail className={`w-5 h-5 transition-colors ${
                      focusedField === 'email' ? 'text-blue-500' : 'text-gray-400'
                    }`} />
                  </div>
                  <input
                    name="email"
                    type="email"
                    required
                    className={`w-full px-4 py-4 pl-12 rounded-xl border-2 transition-all duration-300 ${
                      focusedField === 'email'
                        ? 'border-blue-500 ring-4 ring-blue-500/20 scale-[1.02]'
                        : validationErrors.email
                          ? 'border-red-500 ring-4 ring-red-500/20'
                          : isDark 
                            ? 'border-gray-600 hover:border-gray-500' 
                            : 'border-gray-300 hover:border-gray-400'
                    } bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`}
                    placeholder="Enter your email address"
                    value={form.email}
                    onChange={onChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
                <AnimatePresence>
                  {validationErrors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="mt-2 text-sm text-red-500 flex items-center font-medium"
                    >
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Password Field */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                <label className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-100' : 'text-gray-700'
                }`}>
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.Lock className={`w-5 h-5 transition-colors ${
                      focusedField === 'password' ? 'text-blue-500' : 'text-gray-400'
                    }`} />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className={`w-full px-4 py-4 pl-12 pr-12 rounded-xl border-2 transition-all duration-300 ${
                      focusedField === 'password'
                        ? 'border-blue-500 ring-4 ring-blue-500/20 scale-[1.02]'
                        : validationErrors.password
                          ? 'border-red-500 ring-4 ring-red-500/20'
                          : isDark 
                            ? 'border-gray-600 hover:border-gray-500' 
                            : 'border-gray-300 hover:border-gray-400'
                    } bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={onChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField('')}
                  />
                  <motion.button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-gray-600 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {showPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                  </motion.button>
                </div>
                <AnimatePresence>
                  {validationErrors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="mt-2 text-sm text-red-500 flex items-center font-medium"
                    >
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Remember & Forgot */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex items-center justify-between"
              >
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 text-blue-600 bg-transparent border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2" 
                  />
                  <span className={`ml-3 text-sm font-medium ${
                    isDark ? 'text-white drop-shadow-md' : 'text-gray-700'
                  }`}>
                    Remember me
                  </span>
                </label>
                <Link 
                  to="/forgot-password" 
                  className={`text-sm font-semibold transition-colors ${
                    isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                  }`}
                >
                  Forgot password?
                </Link>
              </motion.div>

              {/* Premium Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl"
                whileHover={{ scale: loading ? 1 : 1.02, y: -2 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3" />
                    Signing in...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Icons.LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </div>
                )}
              </motion.button>

              {/* Elegant Divider */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="relative my-8"
              >
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t-2 ${
                    isDark ? 'border-gray-600' : 'border-gray-300'
                  }`} />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className={`px-4 font-semibold ${
                    isDark ? 'bg-slate-900 text-white drop-shadow-md' : 'bg-slate-50 text-gray-500'
                  }`}>
                    Or continue with
                  </span>
                </div>
              </motion.div>

              {/* Premium Social Login */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                className="grid grid-cols-2 gap-4"
              >
                <motion.button
                  type="button"
                  className={`flex items-center justify-center px-6 py-4 border-2 rounded-xl font-semibold transition-all duration-300 ${
                    isDark 
                      ? 'border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/70 hover:border-gray-500' 
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  } backdrop-blur-sm shadow-lg hover:shadow-xl`}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icons.Google className="w-5 h-5 mr-3" />
                  Continue with Google
                </motion.button>

                <motion.button
                  type="button"
                  className={`flex items-center justify-center px-6 py-4 border-2 rounded-xl font-semibold transition-all duration-300 ${
                    isDark 
                      ? 'border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/70 hover:border-gray-500' 
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  } backdrop-blur-sm shadow-lg hover:shadow-xl`}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icons.GitHub className="w-5 h-5 mr-3" />
                  Continue with GitHub
                </motion.button>
              </motion.div>
            </form>

            {/* Premium Sign Up Link */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.6 }}
              className="mt-8 text-center"
            >
              <p className={`text-base ${
                isDark ? 'text-white drop-shadow-md' : 'text-gray-600'
              }`}>
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className={`font-semibold transition-colors ${
                    isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-500'
                  }`}
                >
                  Create one here
                </Link>
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Professional Footer */}
      <Footer />
    </div>
  );
}
