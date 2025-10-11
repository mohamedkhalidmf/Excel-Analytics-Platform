import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { registerUser } from '../features/auth/authSlice';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import ThemeToggle from '../components/ThemeToggle';
import { SheetoraLogoVariations } from '../components/SheetoraLogo';
import Footer from '../components/Footer';
import { loadFormData, saveFormData } from '../utils/formPersistence';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);
  const { isDark } = useTheme();

  // Load saved form data on component mount
  useEffect(() => {
    const savedForm = loadFormData('register', { name: '', email: '', password: '', confirmPassword: '' });
    if (savedForm.email || savedForm.name) {
      setForm(savedForm);
      if (savedForm.password) {
        setPasswordStrength(calculatePasswordStrength(savedForm.password));
      }
    }
  }, []);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const onChange = e => {
    const { name, value } = e.target;
    const newForm = { ...form, [name]: value };
    setForm(newForm);
    
    // Save form data to prevent loss on refresh
    saveFormData('register', newForm);
    
    if (name === 'password') setPasswordStrength(calculatePasswordStrength(value));
    if (validationErrors[name]) setValidationErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Full name is required';
    if (!form.email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Invalid email address';
    if (!form.password) errors.password = 'Password is required';
    else if (passwordStrength < 3) errors.password = 'Password too weak';
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    
    if (!validateForm()) return;
    
    try {
      const res = await dispatch(registerUser({ name: form.name.trim(), email: form.email, password: form.password }));
      if (res.meta.requestStatus === 'fulfilled') {
        // Clear saved form data on successful registration
        clearFormData('register');
        navigate('/login'); // Redirect to login after successful registration
      }
    } catch (error) {
      console.error('Registration error:', error);
      // Form will stay filled, no refresh
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500';
    if (passwordStrength <= 2) return 'bg-orange-500';
    if (passwordStrength <= 3) return 'bg-yellow-500';
    if (passwordStrength <= 4) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    if (passwordStrength <= 1) return 'Very Weak';
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 3) return 'Fair';
    if (passwordStrength <= 4) return 'Good';
    return 'Strong';
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-theme-primary text-theme-primary" style={{ minHeight: '100vh' }}>
      {/* Premium Background */}
      <div className="absolute inset-0">
        <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-br from-slate-900 via-purple-950 to-blue-950' : 'bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50'}`} />
        {[...Array(18)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${i % 3 === 0 ? 'w-3 h-3' : i % 3 === 1 ? 'w-2 h-2' : 'w-4 h-4'} ${isDark ? 'bg-purple-400/20' : 'bg-purple-500/30'}`}
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ y: [0, -40, 0], x: [0, Math.random() * 30 - 15, 0], opacity: [0.2, 0.9, 0.2], scale: [1, 1.4, 1] }}
            transition={{ duration: 5 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 4, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="absolute top-6 right-6 z-20"><ThemeToggle /></div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4 py-8">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8 }} className="w-full max-w-md mx-auto">
          <div className={`backdrop-blur-2xl rounded-3xl border p-8 shadow-2xl ${isDark ? 'bg-white/5 border-white/10' : 'bg-white/95 border-gray-200'}`} style={{ backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
            
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-center mb-8">
              <div className="mb-6">
                <SheetoraLogoVariations.Hero />
              </div>
              <h1 className={`text-3xl font-black mb-3 ${isDark ? 'text-white drop-shadow-lg' : 'text-gray-900'}`}>Create Account</h1>
              <p className={`text-base ${isDark ? 'text-gray-100 drop-shadow-md' : 'text-gray-600'}`}>Join SheeTora today</p>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="flex items-center text-red-500 text-sm font-medium">
                    <Icons.AlertCircle className="w-5 h-5 mr-3" />
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={onSubmit} className="space-y-5">
              {/* Name Field */}
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>Full Name</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.User className={`w-5 h-5 transition-colors ${focusedField === 'name' ? 'text-purple-500' : 'text-gray-400'}`} />
                  </div>
                  <input name="name" type="text" required className={`w-full px-4 py-4 pl-12 rounded-xl border-2 transition-all duration-300 ${focusedField === 'name' ? 'border-purple-500 ring-4 ring-purple-500/20 scale-[1.02]' : isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'} bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`} placeholder="Enter your full name" value={form.name} onChange={onChange} onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField('')} />
                </div>
                <AnimatePresence>
                  {validationErrors.name && (
                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="mt-2 text-sm text-red-500 flex items-center font-medium">
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Email Field */}
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>Email Address</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.Mail className={`w-5 h-5 transition-colors ${focusedField === 'email' ? 'text-purple-500' : 'text-gray-400'}`} />
                  </div>
                  <input name="email" type="email" required className={`w-full px-4 py-4 pl-12 rounded-xl border-2 transition-all duration-300 ${focusedField === 'email' ? 'border-purple-500 ring-4 ring-purple-500/20 scale-[1.02]' : isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'} bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`} placeholder="Enter your email" value={form.email} onChange={onChange} onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField('')} />
                </div>
                <AnimatePresence>
                  {validationErrors.email && (
                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="mt-2 text-sm text-red-500 flex items-center font-medium">
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Password Field */}
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.Lock className={`w-5 h-5 transition-colors ${focusedField === 'password' ? 'text-purple-500' : 'text-gray-400'}`} />
                  </div>
                  <input name="password" type={showPassword ? 'text' : 'password'} required className={`w-full px-4 py-4 pl-12 pr-12 rounded-xl border-2 transition-all duration-300 ${focusedField === 'password' ? 'border-purple-500 ring-4 ring-purple-500/20 scale-[1.02]' : isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'} bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`} placeholder="Create a strong password" value={form.password} onChange={onChange} onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField('')} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-gray-600">
                    {showPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                  </button>
                </div>
                {form.password && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center space-x-3">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all duration-500 ${getStrengthColor()}`} style={{ width: `${(passwordStrength / 5) * 100}%` }} />
                    </div>
                    <span className={`text-xs font-bold ${passwordStrength <= 2 ? 'text-red-500' : passwordStrength <= 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                      {getStrengthText()}
                    </span>
                  </motion.div>
                )}
                <AnimatePresence>
                  {validationErrors.password && (
                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="mt-2 text-sm text-red-500 flex items-center font-medium">
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Confirm Password */}
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-100' : 'text-gray-700'}`}>Confirm Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <Icons.Lock className={`w-5 h-5 transition-colors ${focusedField === 'confirmPassword' ? 'text-purple-500' : 'text-gray-400'}`} />
                  </div>
                  <input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} required className={`w-full px-4 py-4 pl-12 pr-12 rounded-xl border-2 transition-all duration-300 ${focusedField === 'confirmPassword' ? 'border-purple-500 ring-4 ring-purple-500/20 scale-[1.02]' : isDark ? 'border-gray-600 hover:border-gray-500' : 'border-gray-300 hover:border-gray-400'} bg-white text-gray-900 placeholder-gray-500 focus:outline-none backdrop-blur-sm font-medium`} placeholder="Confirm your password" value={form.confirmPassword} onChange={onChange} onFocus={() => setFocusedField('confirmPassword')} onBlur={() => setFocusedField('')} />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-gray-600">
                    {showConfirmPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
                  </button>
                </div>
                <AnimatePresence>
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="mt-2 text-sm text-red-500 font-medium">
                      Passwords don't match
                    </motion.p>
                  )}
                </AnimatePresence>
                <AnimatePresence>
                  {validationErrors.confirmPassword && (
                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="mt-2 text-sm text-red-500 flex items-center font-medium">
                      <Icons.AlertCircle className="w-4 h-4 mr-1" />
                      {validationErrors.confirmPassword}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Terms */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="flex items-start space-x-3">
                <input type="checkbox" required className="mt-1 w-4 h-4 text-purple-600 border-2 border-gray-300 rounded focus:ring-purple-500" />
                <span className={`text-sm font-medium ${isDark ? 'text-white drop-shadow-md' : 'text-gray-600'}`}>
                  I agree to the{' '}
                  <a href="#" className={`underline transition-colors ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'}`}>Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className={`underline transition-colors ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'}`}>Privacy Policy</a>
                </span>
              </motion.div>

              {/* Submit Button */}
              <motion.button type="submit" disabled={loading || form.password !== form.confirmPassword} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-purple-500/20 disabled:opacity-50 transition-all duration-300 shadow-xl hover:shadow-2xl" whileHover={{ scale: loading ? 1 : 1.02, y: -2 }} whileTap={{ scale: loading ? 1 : 0.98 }}>
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3" />
                    Creating account...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Icons.UserPlus className="w-5 h-5 mr-2" />
                    Create Account
                  </div>
                )}
              </motion.button>
            </form>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }} className="mt-8 text-center">
              <p className={`text-base ${isDark ? 'text-white drop-shadow-md' : 'text-gray-600'}`}>
                Already have an account?{' '}
                <Link to="/login" className={`font-semibold transition-colors ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'}`}>
                  Sign in here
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
