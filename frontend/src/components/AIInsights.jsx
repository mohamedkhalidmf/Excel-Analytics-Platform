import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import api from '../utils/axios';

const AIInsights = ({ uploadId, sheetName, onClose, setInsights }) => {
  const [insights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingStatus, setProcessingStatus] = useState('processing');
  const { isDark } = useTheme();

  const generateInsights = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Start AI analysis
      const response = await api.post('/insights/generate', {
        uploadId,
        sheetName
      });

      if (response.data.success) {
        const insightId = response.data.insightId;
        
        // Poll for completion
        pollInsightStatus(insightId);
      }
    } catch (err) {
      console.error('Failed to generate insights:', err);
      setError(err.response?.data?.message || 'Failed to generate insights');
      setLoading(false);
    }
  }, [uploadId, sheetName]);

  useEffect(() => {
    if (uploadId && sheetName) {
      generateInsights();
    }
  }, [uploadId, sheetName, generateInsights]);

  const pollInsightStatus = async (insightId) => {
    const maxAttempts = 30; // 30 seconds max
    let attempts = 0;

    const poll = async () => {
      try {
        const statusResponse = await api.get(`/insights/status/${insightId}`);
        const { status } = statusResponse.data;
        
        setProcessingStatus(status);

        if (status === 'completed') {
          // Fetch the completed insights
          const insightsResponse = await api.get(`/insights/${uploadId}/${sheetName}`);
          setInsights(insightsResponse.data.insight);
          setLoading(false);
        } else if (status === 'failed') {
          setError('AI analysis failed. Please try again.');
          setLoading(false);
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, 1000); // Poll every second
        } else {
          setError('Analysis is taking longer than expected. Please check back later.');
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to check insight status:', err);
        setError('Failed to check analysis status');
        setLoading(false);
      }
    };

    poll();
  };

  const StatCard = ({ title, value, description, icon, color = "blue" }) => {
    const colorClasses = {
      blue: "from-blue-500 to-cyan-500",
      green: "from-green-500 to-emerald-500",
      purple: "from-purple-500 to-pink-500",
      orange: "from-orange-500 to-red-500"
    };

    return (
      <div className="glass-card hover-lift relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-5 group-hover:opacity-10 transition-opacity`}></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-white/70">{title}</h3>
            <div className={`w-8 h-8 bg-gradient-to-r ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
              <span className="text-white text-lg">{icon}</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-white mb-1">{value}</p>
          <p className="text-xs text-white/60">{description}</p>
        </div>
      </div>
    );
  };

  const TrendIndicator = ({ trend }) => {
    const trendIcons = {
      increasing: { icon: '📈', color: 'text-green-400', bg: 'bg-green-500/20' },
      decreasing: { icon: '📉', color: 'text-red-400', bg: 'bg-red-500/20' },
      stable: { icon: '➡️', color: 'text-blue-400', bg: 'bg-blue-500/20' },
      volatile: { icon: '📊', color: 'text-orange-400', bg: 'bg-orange-500/20' }
    };

    const indicator = trendIcons[trend.trendType] || trendIcons.stable;

    return (
      <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-xl">
        <div className={`w-10 h-10 ${indicator.bg} rounded-lg flex items-center justify-center`}>
          <span className="text-lg">{indicator.icon}</span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-white">{trend.column}</p>
          <p className="text-xs text-white/60">{trend.description}</p>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${indicator.color} ${indicator.bg}`}>
          {Math.round(trend.confidence * 100)}%
        </div>
      </div>
    );
  };

  const CorrelationCard = ({ correlation }) => {
    const strength = correlation.strength;
    const strengthColors = {
      weak: 'text-yellow-400 bg-yellow-500/20',
      moderate: 'text-orange-400 bg-orange-500/20',
      strong: 'text-green-400 bg-green-500/20'
    };

    return (
      <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
        <div className="flex-1">
          <p className="text-sm font-medium text-white">
            {correlation.column1} ↔ {correlation.column2}
          </p>
          <p className="text-xs text-white/60">{correlation.description}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-white/80 text-sm">{correlation.coefficient.toFixed(3)}</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${strengthColors[strength]}`}>
            {strength}
          </span>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <motion.div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className={`glass-card max-w-md w-full mx-4 p-8 text-center ${
            isDark ? 'bg-gray-900/90' : 'bg-white/90'
          }`}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div 
            className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <span className="text-white text-2xl">🧠</span>
          </motion.div>
          <h3 className={`text-xl font-bold mb-4 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>AI Analysis in Progress</h3>
          <p className={`mb-6 ${
            isDark ? 'text-white/70' : 'text-gray-600'
          }`}>
            Our AI is analyzing your data to generate intelligent insights...
          </p>
          <div className="flex items-center justify-center space-x-2 mb-4">
            <motion.div 
              className="w-2 h-2 bg-blue-400 rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
            />
            <motion.div 
              className="w-2 h-2 bg-purple-400 rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.1 }}
            />
            <motion.div 
              className="w-2 h-2 bg-cyan-400 rounded-full"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
            />
          </div>
          <p className={`text-sm mb-4 ${
            isDark ? 'text-white/50' : 'text-gray-500'
          }`}>Status: {processingStatus}</p>
          <button
            onClick={onClose}
            className={`transition-colors ${
              isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Cancel
          </button>
        </motion.div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="glass-card max-w-md w-full mx-4 p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-2xl">⚠️</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-4">Analysis Failed</h3>
          <p className="text-white/70 mb-6">{error}</p>
          <div className="flex space-x-3">
            <button
              onClick={generateInsights}
              className="btn-primary flex-1"
            >
              Try Again
            </button>
            <button
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!insights) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="glass-card mb-6 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-2xl">🧠</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">AI Insights</h2>
                  <p className="text-white/70">Sheet: {sheetName}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
              >
                <span className="text-white text-xl">×</span>
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="glass-card mb-6 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <span className="mr-2">📋</span>
              Summary
            </h3>
            <p className="text-white/80 leading-relaxed">{insights.summary}</p>
          </div>

          {/* Statistics Overview */}
          {insights.statistics && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <StatCard
                title="Total Rows"
                value={insights.statistics.totalRows?.toLocaleString() || 0}
                description="Data points analyzed"
                icon="📊"
                color="blue"
              />
              <StatCard
                title="Data Quality"
                value={`${insights.statistics.dataQualityScore || 0}%`}
                description="Overall quality score"
                icon="✅"
                color="green"
              />
              <StatCard
                title="Numeric Columns"
                value={insights.statistics.numericColumns?.length || 0}
                description="Quantitative data fields"
                icon="🔢"
                color="purple"
              />
              <StatCard
                title="Missing Data"
                value={`${insights.statistics.missingDataPercentage?.toFixed(1) || 0}%`}
                description="Incomplete records"
                icon="⚠️"
                color="orange"
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Key Findings */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-2">🔍</span>
                Key Findings
              </h3>
              <div className="space-y-3">
                {insights.keyFindings?.map((finding, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-white/5 rounded-xl">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-xs font-bold">{index + 1}</span>
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed">{finding}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-2">💡</span>
                Recommendations
              </h3>
              <div className="space-y-3">
                {insights.recommendations?.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-white/5 rounded-xl">
                    <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-xs">💡</span>
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trends */}
            {insights.trends && insights.trends.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <span className="mr-2">📈</span>
                  Trends Analysis
                </h3>
                <div className="space-y-3">
                  {insights.trends.map((trend, index) => (
                    <TrendIndicator key={index} trend={trend} />
                  ))}
                </div>
              </div>
            )}

            {/* Correlations */}
            {insights.correlations && insights.correlations.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <span className="mr-2">🔗</span>
                  Correlations
                </h3>
                <div className="space-y-3">
                  {insights.correlations.map((correlation, index) => (
                    <CorrelationCard key={index} correlation={correlation} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Anomalies */}
          {insights.anomalies && insights.anomalies.length > 0 && (
            <div className="glass-card mt-6 p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-2">🚨</span>
                Anomalies Detected
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.anomalies.slice(0, 6).map((anomaly, index) => (
                  <div key={index} className="p-3 bg-white/5 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">{anomaly.column}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        anomaly.severity === 'high' ? 'text-red-400 bg-red-500/20' :
                        anomaly.severity === 'medium' ? 'text-orange-400 bg-orange-500/20' :
                        'text-yellow-400 bg-yellow-500/20'
                      }`}>
                        {anomaly.severity}
                      </span>
                    </div>
                    <p className="text-xs text-white/60">{anomaly.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="glass-card mt-6 p-4">
            <div className="flex items-center justify-between text-sm text-white/60">
              <div className="flex items-center space-x-4">
                <span>Analysis completed in {insights.processingTime}ms</span>
                <span>•</span>
                <span>Model: {insights.aiModel?.model || 'demo'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>Powered by</span>
                <span className="text-purple-400 font-medium">Sheetora AI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
