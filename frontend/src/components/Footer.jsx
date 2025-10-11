import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from './Icons';

export default function Footer() {
  const { isDark } = useTheme();
  const quickLinks = [
    { name: 'Home', href: '/dashboard' },
    { name: 'Upload Data', href: '/upload' },
    { name: 'Analysis', href: '/analysis' },
    { name: 'Admin Panel', href: '/admin' },
    { name: 'Support', href: '/support' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Feedback', href: '/feedback' }
  ];

  const features = [
    'Real-time Data Processing',
    'Advanced Chart Generation',
    'Enterprise Security',
    'Multi-format Export',
    'Cloud Storage Integration',
    '24/7 Technical Support',
    'Custom Analytics Dashboard'
  ];

  return (
    <footer className={`relative overflow-hidden transition-all duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800' 
        : 'bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50'
    }`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Company Info - Matching Image 1 */}
          <motion.div 
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <div>
                <h3 className={`text-2xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  Sheetora
                </h3>
                <p className={`text-sm ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  Data Analytics Platform
                </p>
              </div>
            </div>
            
            <p className={`text-lg font-medium mb-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Transform Your Data Into
            </p>
            <p className={`text-2xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent`}>
              Powerful Insights
            </p>

            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                  <Icons.Mail className="w-4 h-4 text-white" />
                </div>
                <a href="mailto:support@sheetora.com" className={`transition-colors hover:text-blue-500 ${
                  isDark ? 'text-white/80' : 'text-gray-700'
                }`}>
                  support@sheetora.com
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                  <Icons.Phone className="w-4 h-4 text-white" />
                </div>
                <a href="tel:+15551234567" className={`transition-colors hover:text-blue-500 ${
                  isDark ? 'text-white/80' : 'text-gray-700'
                }`}>
                  +1 (555) 123-4567
                </a>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div 
            className="lg:col-span-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className={`text-xl font-bold mb-6 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.href}
                    className={`transition-colors duration-300 hover:text-blue-500 ${
                      isDark ? 'text-white/70 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Features */}
          <motion.div 
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className={`text-xl font-bold mb-6 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Platform Features
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                  <span className={`${
                    isDark ? 'text-white/80' : 'text-gray-700'
                  }`}>
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div 
          className={`mt-16 pt-8 border-t ${
            isDark ? 'border-white/10' : 'border-gray-200'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className={`text-sm ${
              isDark ? 'text-white/60' : 'text-gray-500'
            }`}>
              Copyright © 2025. SheeTora Analytics Platform. All rights reserved.
            </p>
            <div className="flex items-center space-x-6">
              <Link 
                to="/privacy-policy" 
                className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Privacy Policy
              </Link>
              <Link 
                to="/terms" 
                className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Terms of Service
              </Link>
              <Link 
                to="/cookie-policy" 
                className={`text-sm transition-colors duration-300 ${
                  isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Cookie Policy
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
