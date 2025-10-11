import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';

export default function CookiePolicyPage() {
  const { isDark } = useTheme();

  return (
    <div className="min-h-screen bg-theme-primary text-theme-primary">
      {/* Background */}
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }`}>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.div 
          className="max-w-4xl mx-auto px-6 pt-20 pb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl flex items-center justify-center">
                <Icons.Settings className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Cookie Policy
            </h1>
            <p className={`text-xl ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              Learn how we use cookies to improve your experience
            </p>
            <p className={`text-sm mt-2 ${
              isDark ? 'text-white/50' : 'text-gray-500'
            }`}>
              Last updated: October 6, 2024
            </p>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div 
          className="max-w-4xl mx-auto px-6 pb-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className={`glass-card p-8 ${
            isDark ? '' : 'bg-white border shadow-theme-lg'
          }`}>
            <div className="prose prose-lg max-w-none">
              <div className={isDark ? 'text-white' : 'text-gray-900'}>
                
                <h2 className="text-2xl font-bold mb-4">What Are Cookies?</h2>
                <p className="mb-6">
                  Cookies are small text files that are stored on your computer or mobile device when you visit a website. 
                  They help websites remember information about your visit, which can make your next visit easier and the 
                  site more useful to you.
                </p>

                <h2 className="text-2xl font-bold mb-4">How We Use Cookies</h2>
                <p className="mb-4">SheeTora uses cookies for several purposes:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>To remember your login status and keep you signed in</li>
                  <li>To remember your preferences (like theme settings)</li>
                  <li>To analyze how you use our website and improve our services</li>
                  <li>To provide personalized content and recommendations</li>
                  <li>To ensure security and prevent fraud</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Types of Cookies We Use</h2>
                
                <h3 className="text-xl font-semibold mb-3">Essential Cookies</h3>
                <p className="mb-4">
                  These cookies are necessary for the website to function properly. They enable core functionality 
                  such as security, network management, and accessibility.
                </p>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6">
                  <p className="text-sm"><strong>Examples:</strong> Authentication tokens, session management, security settings</p>
                </div>

                <h3 className="text-xl font-semibold mb-3">Functional Cookies</h3>
                <p className="mb-4">
                  These cookies allow us to remember choices you make and provide enhanced, more personal features.
                </p>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-6">
                  <p className="text-sm"><strong>Examples:</strong> Theme preferences, language settings, dashboard customizations</p>
                </div>

                <h3 className="text-xl font-semibold mb-3">Analytics Cookies</h3>
                <p className="mb-4">
                  These cookies help us understand how visitors interact with our website by collecting and 
                  reporting information anonymously.
                </p>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg mb-6">
                  <p className="text-sm"><strong>Examples:</strong> Page views, time spent on site, popular features, error tracking</p>
                </div>

                <h3 className="text-xl font-semibold mb-3">Performance Cookies</h3>
                <p className="mb-4">
                  These cookies help us improve the performance of our website by understanding which areas 
                  of our site are most popular and how users navigate through the site.
                </p>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg mb-6">
                  <p className="text-sm"><strong>Examples:</strong> Load times, server performance metrics, feature usage statistics</p>
                </div>

                <h2 className="text-2xl font-bold mb-4 mt-8">Third-Party Cookies</h2>
                <p className="mb-6">
                  We may also use third-party services that set cookies on your device. These services help us 
                  provide better functionality and analyze our website performance:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li><strong>Google Analytics:</strong> To understand website usage and improve our services</li>
                  <li><strong>Authentication Services:</strong> To provide secure login functionality</li>
                  <li><strong>Content Delivery Networks:</strong> To improve website loading speed</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Managing Your Cookie Preferences</h2>
                <p className="mb-4">You have several options for managing cookies:</p>
                
                <h3 className="text-xl font-semibold mb-3">Browser Settings</h3>
                <p className="mb-4">
                  Most web browsers allow you to control cookies through their settings. You can:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Block all cookies</li>
                  <li>Block third-party cookies only</li>
                  <li>Delete cookies when you close your browser</li>
                  <li>Allow cookies from specific websites only</li>
                </ul>

                <h3 className="text-xl font-semibold mb-3">Our Cookie Settings</h3>
                <p className="mb-6">
                  We provide cookie preference controls within our application. You can access these settings 
                  from your account dashboard to customize which types of cookies you want to allow.
                </p>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg mb-6">
                  <p className="text-sm">
                    <strong>Note:</strong> Disabling certain cookies may affect the functionality of our website 
                    and limit your ability to use some features.
                  </p>
                </div>

                <h2 className="text-2xl font-bold mb-4 mt-8">Cookie Retention</h2>
                <p className="mb-6">
                  Different cookies have different lifespans:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li><strong>Session Cookies:</strong> Deleted when you close your browser</li>
                  <li><strong>Persistent Cookies:</strong> Remain on your device for a set period (typically 30 days to 2 years)</li>
                  <li><strong>Authentication Cookies:</strong> Expire after a period of inactivity for security</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Updates to This Policy</h2>
                <p className="mb-6">
                  We may update this Cookie Policy from time to time to reflect changes in our practices or 
                  for other operational, legal, or regulatory reasons. We will notify you of any material 
                  changes by posting the updated policy on our website.
                </p>

                <h2 className="text-2xl font-bold mb-4 mt-8">Contact Us</h2>
                <p className="mb-4">
                  If you have any questions about our use of cookies, please contact us:
                </p>
                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                  <p><strong>Email:</strong> privacy@sheetora.com</p>
                  <p><strong>Subject:</strong> Cookie Policy Inquiry</p>
                  <p><strong>Address:</strong> SheeTora Analytics Platform</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
