import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';

export default function SupportPage() {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('faq');

  const faqs = [
    {
      question: "How do I upload my Excel files?",
      answer: "Navigate to the Upload page and either drag & drop your Excel files or click to browse. We support .xlsx, .xls, and .csv formats up to 50MB per file."
    },
    {
      question: "What chart types are available?",
      answer: "SheeTora supports bar charts, line charts, pie charts, scatter plots, and 3D visualizations. You can customize colors, labels, and export in multiple formats."
    },
    {
      question: "Is my data secure?",
      answer: "Yes! We use enterprise-grade encryption, secure data centers, and follow strict privacy policies. Your data is never shared with third parties without your consent."
    },
    {
      question: "Can I export my charts?",
      answer: "Absolutely! You can export your charts as PNG, PDF, or SVG files. You can also export your raw data analysis results."
    },
    {
      question: "Do you offer API access?",
      answer: "Yes, we provide REST API access for enterprise customers. Contact our sales team for API documentation and pricing."
    }
  ];

  const supportChannels = [
    {
      title: "Email Support",
      description: "Get help from our expert team",
      contact: "support@sheetora.com",
      icon: <Icons.Mail className="w-6 h-6" />,
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "Phone Support",
      description: "Speak directly with our specialists",
      contact: "+1 (555) 123-4567",
      icon: <Icons.Phone className="w-6 h-6" />,
      color: "from-green-500 to-emerald-500"
    },
    {
      title: "Live Chat",
      description: "Real-time assistance available",
      contact: "Available 24/7",
      icon: <Icons.MessageCircle className="w-6 h-6" />,
      color: "from-purple-500 to-pink-500"
    }
  ];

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
          className="max-w-6xl mx-auto px-6 pt-20 pb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center">
                <Icons.HelpCircle className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Support Center
            </h1>
            <p className={`text-xl ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              We're here to help you get the most out of SheeTora
            </p>
          </div>
        </motion.div>

        {/* Support Channels */}
        <motion.div 
          className="max-w-6xl mx-auto px-6 mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {supportChannels.map((channel, index) => (
              <motion.div
                key={index}
                className={`glass-card p-6 text-center ${
                  isDark ? '' : 'bg-white border shadow-theme-lg'
                }`}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${channel.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                  <div className="text-white">{channel.icon}</div>
                </div>
                <h3 className={`text-xl font-bold mb-2 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  {channel.title}
                </h3>
                <p className={`text-sm mb-4 ${
                  isDark ? 'text-white/70' : 'text-gray-600'
                }`}>
                  {channel.description}
                </p>
                <p className={`font-semibold ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`}>
                  {channel.contact}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div 
          className="max-w-6xl mx-auto px-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex justify-center space-x-4">
            {[
              { id: 'faq', label: 'FAQ', icon: <Icons.HelpCircle className="w-5 h-5" /> },
              { id: 'guides', label: 'Guides', icon: <Icons.BookOpen className="w-5 h-5" /> },
              { id: 'contact', label: 'Contact', icon: <Icons.MessageCircle className="w-5 h-5" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === tab.id
                    ? isDark
                      ? 'bg-white/10 text-white shadow-lg'
                      : 'bg-white text-gray-900 shadow-lg'
                    : isDark
                      ? 'text-white/60 hover:text-white hover:bg-white/5'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Content */}
        <motion.div 
          className="max-w-6xl mx-auto px-6 pb-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          {activeTab === 'faq' && (
            <div className={`glass-card p-8 ${
              isDark ? '' : 'bg-white border shadow-theme-lg'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Frequently Asked Questions
              </h2>
              <div className="space-y-6">
                {faqs.map((faq, index) => (
                  <div key={index} className="border-b border-gray-200/20 pb-6 last:border-b-0">
                    <h3 className={`text-lg font-semibold mb-3 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {faq.question}
                    </h3>
                    <p className={isDark ? 'text-white/70' : 'text-gray-600'}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'guides' && (
            <div className={`glass-card p-8 ${
              isDark ? '' : 'bg-white border shadow-theme-lg'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                User Guides
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "Getting Started", description: "Learn the basics of SheeTora", time: "5 min read" },
                  { title: "Data Upload Guide", description: "How to upload and prepare your data", time: "3 min read" },
                  { title: "Creating Charts", description: "Step-by-step chart creation", time: "7 min read" },
                  { title: "Advanced Analytics", description: "Unlock powerful insights", time: "10 min read" }
                ].map((guide, index) => (
                  <div key={index} className={`p-4 rounded-xl border transition-colors ${
                    isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <h3 className={`font-semibold mb-2 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {guide.title}
                    </h3>
                    <p className={`text-sm mb-2 ${
                      isDark ? 'text-white/70' : 'text-gray-600'
                    }`}>
                      {guide.description}
                    </p>
                    <span className={`text-xs ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}>
                      {guide.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className={`glass-card p-8 ${
              isDark ? '' : 'bg-white border shadow-theme-lg'
            }`}>
              <h2 className={`text-2xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Contact Us
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className={`text-lg font-semibold mb-4 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Get in Touch
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Icons.Mail className="w-5 h-5 text-blue-500" />
                      <span>support@sheetora.com</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Icons.Phone className="w-5 h-5 text-green-500" />
                      <span>+1 (555) 123-4567</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Icons.Clock className="w-5 h-5 text-purple-500" />
                      <span>24/7 Support Available</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className={`text-lg font-semibold mb-4 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Office Hours
                  </h3>
                  <div className="space-y-2">
                    <p>Monday - Friday: 9:00 AM - 6:00 PM PST</p>
                    <p>Saturday: 10:00 AM - 4:00 PM PST</p>
                    <p>Sunday: Emergency support only</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
