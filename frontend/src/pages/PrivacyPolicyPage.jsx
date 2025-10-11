import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';

export default function PrivacyPolicyPage() {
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
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                <Icons.Shield className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Privacy Policy
            </h1>
            <p className={`text-xl ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              Your privacy is important to us. Learn how we protect your data.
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
                
                <h2 className="text-2xl font-bold mb-4">Information We Collect</h2>
                <p className="mb-6">
                  At SheeTora, we collect information to provide better services to our users. We collect information in the following ways:
                </p>
                
                <h3 className="text-xl font-semibold mb-3">Personal Information</h3>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Name and email address when you create an account</li>
                  <li>Profile information you choose to provide</li>
                  <li>Communication preferences</li>
                </ul>

                <h3 className="text-xl font-semibold mb-3">Data You Upload</h3>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Excel, CSV, and other data files you upload for analysis</li>
                  <li>Charts and visualizations you create</li>
                  <li>Analysis results and reports</li>
                </ul>

                <h3 className="text-xl font-semibold mb-3">Usage Information</h3>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>How you interact with our service</li>
                  <li>Features you use and time spent</li>
                  <li>Device and browser information</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">How We Use Your Information</h2>
                <p className="mb-4">We use the information we collect to:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Provide, maintain, and improve our services</li>
                  <li>Process and analyze your data to generate insights</li>
                  <li>Communicate with you about your account and our services</li>
                  <li>Ensure security and prevent fraud</li>
                  <li>Comply with legal obligations</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Data Security</h2>
                <p className="mb-6">
                  We implement appropriate security measures to protect your personal information against unauthorized access, 
                  alteration, disclosure, or destruction. This includes:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Encryption of data in transit and at rest</li>
                  <li>Regular security assessments and updates</li>
                  <li>Access controls and authentication</li>
                  <li>Secure data centers and infrastructure</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Data Sharing</h2>
                <p className="mb-6">
                  We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, 
                  except in the following circumstances:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>With your explicit consent</li>
                  <li>To comply with legal requirements</li>
                  <li>To protect our rights and safety</li>
                  <li>With trusted service providers who assist in our operations</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Your Rights</h2>
                <p className="mb-4">You have the right to:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Access your personal information</li>
                  <li>Correct inaccurate information</li>
                  <li>Delete your account and associated data</li>
                  <li>Export your data</li>
                  <li>Opt-out of marketing communications</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4 mt-8">Contact Us</h2>
                <p className="mb-4">
                  If you have any questions about this Privacy Policy, please contact us:
                </p>
                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                  <p><strong>Email:</strong> privacy@sheetora.com</p>
                  <p><strong>Address:</strong> SheeTora Analytics Platform</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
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
