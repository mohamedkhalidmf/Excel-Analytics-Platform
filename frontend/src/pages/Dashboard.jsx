import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import api from '../utils/axios';
import AIInsights from '../components/AIInsights';
import Footer from '../components/Footer';
import { Icons } from '../components/Icons';

// Enhanced Stats Card Component with Theme Support
const StatsCard = ({ title, value, change, icon, color = "blue" }) => {
  const { isDark } = useTheme();
  
  const gradients = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500", 
    purple: "from-purple-500 to-pink-500",
    indigo: "from-indigo-500 to-purple-500"
  };

  return (
    <div className={`glass-card group hover-lift relative overflow-hidden h-full ${
      isDark ? '' : 'bg-white border shadow-theme-lg'
    }`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradients[color]} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
      
      <div className="relative z-10 p-6 h-full flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-medium mb-2 ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>{title}</h3>
            <p className={`text-3xl font-black ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>{value}</p>
          </div>
          <div className={`w-12 h-12 bg-gradient-to-r ${gradients[color]} rounded-xl flex items-center justify-center shadow-lg flex-shrink-0 ml-3`}>
            <div className="text-white">{icon}</div>
          </div>
        </div>
        {change && (
          <div className="flex items-center space-x-2 mt-auto">
            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm ${
              change.startsWith('+') 
                ? 'bg-green-500/30 text-green-600 dark:bg-green-500/20 dark:text-green-400' 
                : 'bg-red-500/30 text-red-600 dark:bg-red-500/20 dark:text-red-400'
            }`}>
              {change}
            </span>
            <span className={`text-sm font-medium ${
              isDark ? 'text-white/60' : 'text-gray-600'
            }`}>vs last week</span>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Quick Action Button Component with Theme Support
const QuickActionButton = ({ to, title, description, icon, color = "blue" }) => {
  const { isDark } = useTheme();
  
  const gradients = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    purple: "from-purple-500 to-pink-500"
  };

  return (
    <Link to={to} className={`glass-card group hover-lift relative overflow-hidden block ${
      isDark ? '' : 'bg-white border shadow-theme-lg'
    }`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradients[color]} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}></div>
      
      <div className="relative z-10 p-6 flex items-center space-x-4">
        <div className={`w-14 h-14 bg-gradient-to-r ${gradients[color]} rounded-xl flex items-center justify-center shadow-lg`}>
          <div className="text-white">{icon}</div>
        </div>
        <div className="flex-1">
          <h3 className={`text-lg font-bold transition-colors ${
            isDark 
              ? 'text-white group-hover:text-cyan-300' 
              : 'text-gray-900 group-hover:text-blue-600'
          }`}>{title}</h3>
          <p className={`text-sm ${
            isDark ? 'text-white/70' : 'text-gray-600'
          }`}>{description}</p>
        </div>
        <div className={isDark ? 'text-white/50' : 'text-gray-400'}>
          <Icons.ArrowRight className="w-6 h-6" />
        </div>
      </div>
    </Link>
  );
};

export default function Dashboard() {
  // const { user } = useSelector(state => state.auth);
  const { isDark } = useTheme();
  const [stats, setStats] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        const [uploadsRes, analysesRes] = await Promise.all([
          api.get('/uploads').catch(() => ({ data: { uploads: [] } })),
          api.get('/analyses').catch(() => ({ data: { analyses: [] } }))
        ]);

        const uploads = uploadsRes.data.uploads || [];
        const analyses = analysesRes.data.analyses || [];

        setRecentUploads(uploads.slice(0, 5));
        
        setStats({
          totalUploads: uploads.length,
          totalAnalyses: analyses.length,
          totalDataSize: (uploads.reduce((sum, upload) => sum + (upload.size || 0), 0) / (1024 * 1024)).toFixed(1),
          totalInsights: 0
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setStats({
          totalUploads: 0,
          totalAnalyses: 0,
          totalDataSize: '0',
          totalInsights: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden transition-all duration-300 bg-theme-primary text-theme-primary">
      
      {/* Professional Background */}
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }`}>
        <motion.div 
          className={`absolute top-20 left-20 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-blue-500/5' : 'bg-blue-400/10'
          }`}
          animate={{ scale: [1, 1.05, 1], x: [0, 20, 0], y: [0, -10, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className={`absolute bottom-20 right-20 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-purple-500/5' : 'bg-purple-400/10'
          }`}
          animate={{ scale: [1.05, 1, 1.05], x: [0, -20, 0], y: [0, 15, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10">
        {/* IMPRESSIVE HERO SECTION */}
        <div className="relative mx-6 mt-6 overflow-hidden rounded-3xl">
          <div className={`absolute inset-0 ${
            isDark 
              ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600' 
              : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600'
          }`}>
            <div className={`absolute inset-0 ${isDark ? 'bg-black/20' : 'bg-black/10'}`}></div>
          </div>

          <motion.div 
            className="absolute top-10 right-20 w-32 h-32 bg-white/10 rounded-full blur-2xl"
            animate={{ y: [0, -20, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative max-w-7xl mx-auto px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Left: Value Proposition */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <motion.div 
                  className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-4"
                  whileHover={{ scale: 1.05 }}
                >
                  <Icons.Sparkles className="w-4 h-4 text-white mr-2" />
                  <span className="text-white text-sm font-medium">AI-Powered Data Platform</span>
                </motion.div>
                
                <h1 className="text-5xl md:text-6xl font-black text-white mb-4 leading-tight">
                  Transform Excel Data Into
                  <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                    Powerful Insights
                  </span>
                </h1>
                
                <p className="text-xl text-white/90 mb-8 leading-relaxed">
                  Upload, analyze, and visualize your data with interactive 2D/3D charts. 
                  Get AI-powered insights in seconds.
                </p>

                {/* Quick Stats */}
                <div className="flex flex-wrap gap-6 mb-8">
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                      <Icons.Upload className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {loading ? (
                          <div className="w-8 h-6 bg-white/20 rounded animate-pulse"></div>
                        ) : (
                          stats?.totalUploads || 0
                        )}
                      </div>
                      <p className="text-sm text-white/70">Files Uploaded</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                      <Icons.Chart className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white">
                        {loading ? (
                          <div className="w-8 h-6 bg-white/20 rounded animate-pulse"></div>
                        ) : (
                          stats?.totalAnalyses || 0
                        )}
                      </div>
                      <p className="text-sm text-white/70">Charts Created</p>
                    </div>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-wrap gap-4">
                  <Link 
                    to="/upload"
                    className="group px-8 py-4 bg-white text-purple-600 rounded-xl font-bold text-lg hover:bg-white/90 transition-all duration-300 flex items-center space-x-2 shadow-2xl"
                  >
                    <Icons.Upload className="w-5 h-5" />
                    <span>Upload Excel File</span>
                    <Icons.ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link 
                    to="/analysis"
                    className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white rounded-xl font-bold text-lg hover:bg-white/20 transition-all duration-300 flex items-center space-x-2 border border-white/30"
                  >
                    <Icons.Chart className="w-5 h-5" />
                    <span>Create Chart</span>
                  </Link>
                </div>
              </motion.div>

              {/* Right: Visual Flow Diagram */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="hidden lg:block"
              >
                <div className="space-y-6">
                  {[
                    { icon: <Icons.Upload className="w-6 h-6" />, title: "Upload Excel", desc: ".xls, .xlsx, .csv" },
                    { icon: <Icons.Target className="w-6 h-6" />, title: "Select X/Y Axes", desc: "Dynamic mapping" },
                    { icon: <Icons.Chart className="w-6 h-6" />, title: "Generate Charts", desc: "2D & 3D visuals" },
                    { icon: <Icons.Download className="w-6 h-6" />, title: "Export & Share", desc: "PNG, PDF formats" }
                  ].map((step, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        {step.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white font-bold text-lg">{step.title}</h3>
                        <p className="text-white/70 text-sm">{step.desc}</p>
                      </div>
                      <Icons.ArrowRight className="w-5 h-5 text-white/40" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-12">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Platform Analytics
            </h2>
            <p className={`text-xl max-w-2xl mx-auto ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              Real-time insights into your data analytics platform performance
            </p>
          </motion.div>

          {/* Primary Stats Cards - Better Organized */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.3 }}
              whileHover={{ y: -5 }}
              className="w-full"
            >
              <StatsCard
                title="Active Users Today"
                value="12,847"
                change="+18%"
                icon={<Icons.Users className="w-6 h-6" />}
                color="blue"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.4 }}
              whileHover={{ y: -5 }}
              className="w-full"
            >
              <StatsCard
                title="Files Processed"
                value="89,234"
                change="+24%"
                icon={<Icons.TrendingUp className="w-6 h-6" />}
                color="green"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.5 }}
              whileHover={{ y: -5 }}
              className="w-full"
            >
              <StatsCard
                title="Data Insights Generated"
                value="156.8K"
                change="+31%"
                icon={<Icons.Sparkles className="w-6 h-6" />}
                color="purple"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.6 }}
              whileHover={{ y: -5 }}
              className="w-full"
            >
              <StatsCard
                title="Enterprise Clients"
                value="2,450"
                change="+12%"
                icon={<Icons.Building className="w-6 h-6" />}
                color="indigo"
              />
            </motion.div>
          </motion.div>

          {/* Performance Metrics Section */}
          <motion.div 
            className="mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            <div className="text-center mb-8">
              <h3 className={`text-2xl font-bold mb-2 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                System Performance
              </h3>
              <p className={`text-sm ${
                isDark ? 'text-white/60' : 'text-gray-600'
              }`}>
                Real-time platform health and performance metrics
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <motion.div 
                className={`glass-card p-8 text-center ${
                  isDark ? '' : 'bg-white border shadow-theme-lg'
                }`}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Icons.TrendingUp className="w-10 h-10 text-white" />
                </div>
                <h3 className={`text-3xl font-black mb-3 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>99.9%</h3>
                <p className={`text-lg font-semibold mb-2 ${
                  isDark ? 'text-white/90' : 'text-gray-800'
                }`}>Uptime Guarantee</p>
                <p className="text-green-500 text-sm font-medium">24/7 Monitoring Active</p>
              </motion.div>
              
              <motion.div 
                className={`glass-card p-8 text-center ${
                  isDark ? '' : 'bg-white border shadow-theme-lg'
                }`}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Icons.Database className="w-10 h-10 text-white" />
                </div>
                <h3 className={`text-3xl font-black mb-3 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>45.2TB</h3>
                <p className={`text-lg font-semibold mb-2 ${
                  isDark ? 'text-white/90' : 'text-gray-800'
                }`}>Data Processed</p>
                <p className="text-blue-500 text-sm font-medium">This Month</p>
              </motion.div>
              
              <motion.div 
                className={`glass-card p-8 text-center ${
                  isDark ? '' : 'bg-white border shadow-theme-lg'
                }`}
                whileHover={{ y: -5, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Icons.Lightning className="w-10 h-10 text-white" />
                </div>
                <h3 className={`text-3xl font-black mb-3 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>2.3s</h3>
                <p className={`text-lg font-semibold mb-2 ${
                  isDark ? 'text-white/90' : 'text-gray-800'
                }`}>Avg Processing Time</p>
                <p className="text-purple-500 text-sm font-medium">Lightning Fast</p>
              </motion.div>
            </div>
          </motion.div>

          {/* Quick Actions Section */}
          <motion.div 
            className="mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Icons.Lightning className="w-6 h-6 text-white" />
                </div>
                <h2 className={`text-3xl font-black ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Quick Actions</h2>
              </div>
              <p className={`text-lg ${
                isDark ? 'text-white/70' : 'text-gray-600'
              }`}>
                Get started with your data analysis journey
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <QuickActionButton
                  to="/upload"
                  title="Upload Data"
                  description="Upload Excel or CSV files for instant analysis"
                  icon={<Icons.Upload className="w-8 h-8" />}
                  color="blue"
                />
              </motion.div>
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <QuickActionButton
                  to="/analysis"
                  title="Create Visualization"
                  description="Generate stunning charts and insights"
                  icon={<Icons.Chart className="w-8 h-8" />}
                  color="green"
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <div className={`glass-card p-6 ${
            isDark ? '' : 'bg-white border shadow-theme-lg'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Icons.Upload className="w-5 h-5 text-white" />
                </div>
                <h3 className={`text-xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Recent Uploads</h3>
              </div>
              <Link to="/upload" className={`text-sm font-medium transition-colors ${
                isDark 
                  ? 'text-cyan-300 hover:text-cyan-200' 
                  : 'text-blue-600 hover:text-blue-500'
              }`}>
                View all →
              </Link>
            </div>
            
            {recentUploads.length > 0 ? (
              <div className="space-y-4">
                {recentUploads.map(upload => (
                  <div key={upload._id} className={`flex items-center space-x-4 p-4 rounded-xl transition-colors ${
                    isDark 
                      ? 'bg-white/5 hover:bg-white/10' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}>
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <Icons.File className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-bold truncate ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>{upload.originalName}</p>
                      <p className={`text-xs ${
                        isDark ? 'text-white/60' : 'text-gray-600'
                      }`}>{formatDate(upload.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icons.Upload className="w-8 h-8 text-white" />
                </div>
                <p className={`mb-4 ${
                  isDark ? 'text-white/70' : 'text-gray-600'
                }`}>No uploads yet</p>
                <Link to="/upload" className="btn-primary">Upload your first file</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Professional Footer */}
      <Footer />
    </div>
  );
}