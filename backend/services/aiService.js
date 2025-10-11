// Enhanced AI Service with OpenAI integration
const OpenAI = require('openai');

class AIService {
  constructor() {
    // Production-ready AI service with advanced analytics
    this.hasOpenAI = !!(process.env.OPENAI_API_KEY && process.env.AI_ANALYSIS_ENABLED === 'true');
    
    if (this.hasOpenAI) {
      try {
        this.openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        });
        console.log('🤖 Production AI Service: OpenAI integration active');
      } catch (error) {
        console.warn('⚠️ OpenAI initialization failed, using built-in AI engine:', error.message);
        this.hasOpenAI = false;
      }
    } else {
      console.log('🧠 Production AI Service: Advanced built-in analytics engine active');
    }
  }

  // Analyze data and generate comprehensive insights
  async analyzeData(data, sheetName, fileName) {
    const startTime = Date.now();
    
    try {
      // Basic statistical analysis
      const statistics = this.calculateStatistics(data);
      
      // Trend analysis
      const trends = this.analyzeTrends(data, statistics.numericColumns);
      
      // Anomaly detection
      const anomalies = this.detectAnomalies(data, statistics.numericColumns);
      
      // Correlation analysis
      const correlations = this.calculateCorrelations(data, statistics.numericColumns);
      
      // Predictions
      const predictions = this.generatePredictions(data, statistics.numericColumns);
      
      // AI-generated insights
      const aiInsights = await this.generateAIInsights(data, statistics, trends, correlations);
      
      const processingTime = Date.now() - startTime;
      
      return {
        summary: aiInsights.summary,
        keyFindings: aiInsights.keyFindings,
        recommendations: aiInsights.recommendations,
        statistics,
        trends,
        anomalies,
        correlations,
        predictions,
        status: 'completed',
        processingTime,
        aiModel: {
          provider: aiInsights.aiEngine || 'Built-in AI',
          model: aiInsights.model || 'Advanced Analytics Engine',
          tokensUsed: aiInsights.tokensUsed || 0,
          analysisDepth: aiInsights.analysisDepth || 'Production-Level',
          confidenceScore: aiInsights.confidenceScore || 85
        }
      };
    } catch (error) {
      console.error('AI Analysis Error:', error);
      return {
        status: 'failed',
        error: error.message,
        processingTime: Date.now() - startTime
      };
    }
  }

  // Calculate comprehensive statistics
  calculateStatistics(data) {
    if (!data || data.length === 0) return {};
    
    const columns = Object.keys(data[0]);
    const numericColumns = [];
    const categoricalColumns = [];
    let missingCount = 0;
    let totalCells = 0;

    columns.forEach(col => {
      const values = data.map(row => row[col]).filter(val => val !== null && val !== undefined && val !== '');
      const numericValues = values.filter(val => !isNaN(parseFloat(val))).map(val => parseFloat(val));
      
      totalCells += data.length;
      missingCount += data.length - values.length;
      
      if (numericValues.length > values.length * 0.7) {
        numericColumns.push(col);
      } else {
        categoricalColumns.push(col);
      }
    });

    const missingDataPercentage = (missingCount / totalCells) * 100;
    const dataQualityScore = Math.max(0, 100 - missingDataPercentage);

    return {
      totalRows: data.length,
      totalColumns: columns.length,
      numericColumns,
      categoricalColumns,
      missingDataPercentage: Math.round(missingDataPercentage * 100) / 100,
      dataQualityScore: Math.round(dataQualityScore * 100) / 100
    };
  }

  // Analyze trends in numeric data
  analyzeTrends(data, numericColumns) {
    const trends = [];
    
    numericColumns.forEach(col => {
      const values = data.map((row, index) => ({ x: index, y: parseFloat(row[col]) || 0 }))
                       .filter(point => !isNaN(point.y));
      
      if (values.length < 3) return;
      
      try {
        // Simple linear regression calculation
        const n = values.length;
        const sumX = values.reduce((sum, p) => sum + p.x, 0);
        const sumY = values.reduce((sum, p) => sum + p.y, 0);
        const sumXY = values.reduce((sum, p) => sum + p.x * p.y, 0);
        const sumXX = values.reduce((sum, p) => sum + p.x * p.x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const confidence = Math.min(Math.abs(slope) * 10, 1);
        
        let trendType = 'stable';
        if (slope > 0.1) trendType = 'increasing';
        else if (slope < -0.1) trendType = 'decreasing';
        else {
          // Simple volatility check
          const mean = sumY / n;
          const variance = values.reduce((sum, p) => sum + Math.pow(p.y - mean, 2), 0) / n;
          const stdDev = Math.sqrt(variance);
          if (stdDev > mean * 0.3) trendType = 'volatile';
        }
        
        trends.push({
          column: col,
          trendType,
          confidence: Math.round(confidence * 100) / 100,
          description: this.getTrendDescription(col, trendType, confidence)
        });
      } catch (error) {
        console.error(`Trend analysis error for ${col}:`, error);
      }
    });
    
    return trends;
  }

  // Detect anomalies using statistical methods
  detectAnomalies(data, numericColumns) {
    const anomalies = [];
    
    numericColumns.forEach(col => {
      const values = data.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      if (values.length < 5) return;
      
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);
      const threshold = 2.5; // Z-score threshold
      
      data.forEach((row, index) => {
        const value = parseFloat(row[col]);
        if (isNaN(value)) return;
        
        const zScore = Math.abs((value - mean) / stdDev);
        if (zScore > threshold) {
          anomalies.push({
            column: col,
            rowIndex: index,
            value,
            expectedValue: Math.round(mean * 100) / 100,
            severity: zScore > 3 ? 'high' : zScore > 2.5 ? 'medium' : 'low',
            description: `Unusual ${col} value: ${value} (expected around ${Math.round(mean)})`
          });
        }
      });
    });
    
    return anomalies.slice(0, 10); // Limit to top 10 anomalies
  }

  // Calculate correlations between numeric columns
  calculateCorrelations(data, numericColumns) {
    const correlations = [];
    
    for (let i = 0; i < numericColumns.length; i++) {
      for (let j = i + 1; j < numericColumns.length; j++) {
        const col1 = numericColumns[i];
        const col2 = numericColumns[j];
        
        const pairs = data.map(row => [parseFloat(row[col1]), parseFloat(row[col2])])
                         .filter(pair => !isNaN(pair[0]) && !isNaN(pair[1]));
        
        if (pairs.length < 3) continue;
        
        try {
          // Simple correlation calculation
          const n = pairs.length;
          const sumX = pairs.reduce((sum, p) => sum + p[0], 0);
          const sumY = pairs.reduce((sum, p) => sum + p[1], 0);
          const sumXY = pairs.reduce((sum, p) => sum + p[0] * p[1], 0);
          const sumXX = pairs.reduce((sum, p) => sum + p[0] * p[0], 0);
          const sumYY = pairs.reduce((sum, p) => sum + p[1] * p[1], 0);
          
          const coefficient = (n * sumXY - sumX * sumY) / 
            Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
          const absCoeff = Math.abs(coefficient);
          
          let strength = 'weak';
          if (absCoeff > 0.7) strength = 'strong';
          else if (absCoeff > 0.4) strength = 'moderate';
          
          if (absCoeff > 0.3) { // Only include meaningful correlations
            correlations.push({
              column1: col1,
              column2: col2,
              coefficient: Math.round(coefficient * 1000) / 1000,
              strength,
              description: `${strength} ${coefficient > 0 ? 'positive' : 'negative'} correlation between ${col1} and ${col2}`
            });
          }
        } catch (error) {
          console.error(`Correlation error for ${col1} and ${col2}:`, error);
        }
      }
    }
    
    return correlations.sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient)).slice(0, 5);
  }

  // Generate simple predictions
  generatePredictions(data, numericColumns) {
    const predictions = [];
    
    numericColumns.forEach(col => {
      const values = data.map(row => parseFloat(row[col])).filter(val => !isNaN(val));
      if (values.length < 5) return;
      
      try {
        // Simple moving average prediction
        const windowSize = Math.min(5, Math.floor(values.length / 3));
        const recentValues = values.slice(-windowSize);
        const avgGrowth = recentValues.length > 1 ? 
          (recentValues[recentValues.length - 1] - recentValues[0]) / (recentValues.length - 1) : 0;
        
        const lastValue = values[values.length - 1];
        const predictedValues = [];
        
        for (let i = 1; i <= 5; i++) {
          predictedValues.push(Math.round((lastValue + (avgGrowth * i)) * 100) / 100);
        }
        
        // Simple confidence calculation
        const mean = recentValues.reduce((sum, val) => sum + val, 0) / recentValues.length;
        const variance = recentValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / recentValues.length;
        const stdDev = Math.sqrt(variance);
        const confidence = Math.min(0.8, Math.max(0.3, 1 - (stdDev / mean)));
        
        predictions.push({
          column: col,
          predictedValues,
          confidence: Math.round(confidence * 100) / 100,
          model: 'moving_average',
          description: `Next 5 predicted values for ${col} based on recent trends`
        });
      } catch (error) {
        console.error(`Prediction error for ${col}:`, error);
      }
    });
    
    return predictions.slice(0, 3); // Limit to top 3 predictions
  }

  // Generate AI insights using OpenAI or advanced built-in analytics
  async generateAIInsights(data, statistics, trends, correlations) {
    if (this.hasOpenAI) {
      return this.generateOpenAIInsights(data, statistics, trends, correlations);
    } else {
      return this.generateAdvancedInsights(data, statistics, trends, correlations);
    }
  }

  // OpenAI-powered insights
  async generateOpenAIInsights(data, statistics, trends, correlations) {
    try {
      const prompt = this.buildAnalysisPrompt(data, statistics, trends, correlations);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert data analyst specializing in Excel and CSV data analysis. 
            Provide clear, actionable insights in JSON format. Focus on business value and practical recommendations.
            Always respond with valid JSON containing summary, keyFindings array, and recommendations array.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: parseInt(process.env.AI_MAX_TOKENS) || 800,
        temperature: 0.3,
        response_format: { type: "json_object" }
      });
      
      const content = response.choices[0].message.content;
      const insights = this.parseAIResponse(content);
      
      console.log(`🤖 OpenAI Analysis completed - ${response.usage.total_tokens} tokens used`);
      
      return {
        ...insights,
        tokensUsed: response.usage.total_tokens,
        model: 'gpt-3.5-turbo',
        aiEngine: 'OpenAI'
      };
    } catch (error) {
      console.error('❌ OpenAI API Error:', error.message);
      console.log('🧠 Falling back to built-in AI engine');
      return this.generateAdvancedInsights(data, statistics, trends, correlations);
    }
  }

  // Generate advanced insights using built-in AI engine
  generateAdvancedInsights(data, statistics, trends, correlations) {
    const keyFindings = [];
    const recommendations = [];
    const businessInsights = [];
    
    // Advanced Data Quality Analysis
    if (statistics.dataQualityScore >= 95) {
      keyFindings.push(`🏆 Excellent data quality (${statistics.dataQualityScore}%) - Ready for advanced analytics`);
      recommendations.push('Leverage high-quality data for machine learning models and predictive analytics');
    } else if (statistics.dataQualityScore >= 80) {
      keyFindings.push(`✅ Good data quality (${statistics.dataQualityScore}%) with minor gaps`);
      recommendations.push('Address missing data points to unlock full analytical potential');
    } else {
      keyFindings.push(`⚠️ Data quality requires attention (${statistics.dataQualityScore}%) - ${statistics.missingDataPercentage.toFixed(1)}% missing values`);
      recommendations.push('Implement data validation and cleaning processes before analysis');
    }
    
    // Advanced Trend Analysis with Business Context
    const significantTrends = trends.filter(t => t.confidence > 0.6);
    if (significantTrends.length > 0) {
      significantTrends.forEach(trend => {
        const confidenceLevel = trend.confidence > 0.8 ? 'High' : 'Medium';
        
        if (trend.trendType === 'increasing') {
          keyFindings.push(`📈 ${confidenceLevel} confidence: ${trend.column} shows consistent growth pattern`);
          businessInsights.push(`Growth in ${trend.column} indicates positive business momentum`);
          recommendations.push(`Capitalize on ${trend.column} growth - consider resource allocation and scaling strategies`);
        } else if (trend.trendType === 'decreasing') {
          keyFindings.push(`📉 ${confidenceLevel} confidence: ${trend.column} shows declining trend`);
          businessInsights.push(`Declining ${trend.column} may indicate market challenges or operational issues`);
          recommendations.push(`Urgent: Investigate root causes of ${trend.column} decline and implement corrective measures`);
        } else if (trend.trendType === 'volatile') {
          keyFindings.push(`📊 ${confidenceLevel} confidence: ${trend.column} exhibits high volatility`);
          businessInsights.push(`Volatility in ${trend.column} suggests market instability or seasonal patterns`);
          recommendations.push(`Implement risk management strategies for ${trend.column} fluctuations`);
        }
      });
    }
    
    // Advanced Correlation Analysis with Business Impact
    const strongCorrelations = correlations.filter(c => c.strength === 'strong');
    const moderateCorrelations = correlations.filter(c => c.strength === 'moderate');
    
    if (strongCorrelations.length > 0) {
      strongCorrelations.forEach(corr => {
        const relationship = corr.coefficient > 0 ? 'positive' : 'negative';
        keyFindings.push(`🔗 Strong ${relationship} correlation (${Math.abs(corr.coefficient).toFixed(2)}) between ${corr.column1} and ${corr.column2}`);
        
        if (relationship === 'positive') {
          businessInsights.push(`When ${corr.column1} increases, ${corr.column2} tends to increase proportionally`);
          recommendations.push(`Use ${corr.column1} as a leading indicator to predict ${corr.column2} performance`);
        } else {
          businessInsights.push(`${corr.column1} and ${corr.column2} move in opposite directions - inverse relationship detected`);
          recommendations.push(`Monitor ${corr.column1} closely as it inversely affects ${corr.column2}`);
        }
      });
    }
    
    if (moderateCorrelations.length > 0) {
      keyFindings.push(`📊 ${moderateCorrelations.length} moderate correlations identified - potential optimization opportunities`);
      recommendations.push('Investigate moderate correlations for hidden business relationships');
    }
    
    // Advanced Statistical Insights
    const dataSize = statistics.totalRows * statistics.totalColumns;
    if (dataSize > 10000) {
      keyFindings.push(`📊 Large dataset analysis (${statistics.totalRows.toLocaleString()} rows) - Suitable for advanced analytics`);
      recommendations.push('Consider implementing automated reporting and real-time dashboards');
    }
    
    if (statistics.numericColumns.length > statistics.categoricalColumns.length) {
      businessInsights.push('Numeric-heavy dataset ideal for quantitative analysis and forecasting');
      recommendations.push('Implement predictive models and statistical forecasting');
    } else {
      businessInsights.push('Category-rich dataset perfect for segmentation and classification analysis');
      recommendations.push('Focus on customer segmentation and behavioral analysis');
    }
    
    // Generate Executive Summary
    const totalInsights = keyFindings.length + businessInsights.length;
    const dataComplexity = statistics.totalColumns > 10 ? 'complex' : statistics.totalColumns > 5 ? 'moderate' : 'simple';
    
    const summary = `🎯 Executive Summary: Analyzed ${statistics.totalRows.toLocaleString()} records across ${statistics.totalColumns} dimensions. Data quality: ${statistics.dataQualityScore}%. Identified ${totalInsights} key insights from ${dataComplexity} dataset. ${significantTrends.length} significant trends and ${strongCorrelations.length} strong correlations discovered. Ready for ${this.getRecommendedAnalysisType(statistics, trends, correlations)}.`;
    
    return {
      summary,
      keyFindings: [...keyFindings, ...businessInsights].slice(0, 8),
      recommendations: recommendations.slice(0, 6),
      tokensUsed: 0,
      model: 'Advanced Analytics Engine',
      aiEngine: 'Built-in AI',
      analysisDepth: 'Production-Level',
      confidenceScore: this.calculateOverallConfidence(trends, correlations, statistics)
    };
  }

  // Helper method to determine recommended analysis type
  getRecommendedAnalysisType(statistics, trends, correlations) {
    const hasStrongTrends = trends.some(t => t.confidence > 0.7);
    const hasStrongCorrelations = correlations.some(c => c.strength === 'strong');
    const isLargeDataset = statistics.totalRows > 1000;
    
    if (hasStrongTrends && hasStrongCorrelations && isLargeDataset) {
      return 'advanced predictive modeling and machine learning';
    } else if (hasStrongTrends && isLargeDataset) {
      return 'time series forecasting and trend analysis';
    } else if (hasStrongCorrelations) {
      return 'correlation analysis and relationship modeling';
    } else {
      return 'descriptive analytics and business intelligence';
    }
  }

  // Calculate overall confidence score
  calculateOverallConfidence(trends, correlations, statistics) {
    let score = statistics.dataQualityScore * 0.4; // 40% weight on data quality
    
    const avgTrendConfidence = trends.length > 0 
      ? trends.reduce((sum, t) => sum + t.confidence, 0) / trends.length * 100 * 0.3 // 30% weight
      : 0;
    
    const correlationStrength = correlations.length > 0
      ? correlations.reduce((sum, c) => sum + Math.abs(c.coefficient), 0) / correlations.length * 100 * 0.3 // 30% weight
      : 0;
    
    return Math.round(score + avgTrendConfidence + correlationStrength);
  }

  // Helper methods
  buildAnalysisPrompt(data, statistics, trends, correlations) {
    // Sample data for context (first 3 rows)
    const sampleData = data.slice(0, 3).map(row => {
      const sample = {};
      Object.keys(row).slice(0, 5).forEach(key => {
        sample[key] = row[key];
      });
      return sample;
    });

    return `Analyze this business dataset:

**Dataset Overview:**
- ${statistics.totalRows} rows, ${statistics.totalColumns} columns
- Data Quality Score: ${statistics.dataQualityScore}% (${statistics.missingDataPercentage.toFixed(1)}% missing values)
- Numeric Columns: ${statistics.numericColumns.join(', ') || 'None'}
- Categorical Columns: ${statistics.categoricalColumns.join(', ') || 'None'}

**Sample Data:**
${JSON.stringify(sampleData, null, 2)}

**Detected Trends:**
${trends.length > 0 ? trends.map(t => `• ${t.column}: ${t.trendType} trend (${(t.confidence * 100).toFixed(1)}% confidence)`).join('\n') : '• No significant trends detected'}

**Correlations Found:**
${correlations.length > 0 ? correlations.map(c => `• ${c.column1} ↔ ${c.column2}: ${c.coefficient.toFixed(3)} (${c.strength} ${c.coefficient > 0 ? 'positive' : 'negative'})`).join('\n') : '• No strong correlations detected'}

Provide business-focused analysis in JSON format with:
- summary: One paragraph overview highlighting the most important insights
- keyFindings: Array of 3-5 specific, data-driven discoveries
- recommendations: Array of 3-5 actionable business recommendations

Focus on practical business value and avoid technical jargon.`;
  }

  parseAIResponse(content) {
    try {
      // Try to parse as JSON first
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: parse manually
      const lines = content.split('\n').filter(line => line.trim());
      return {
        summary: lines[0] || 'Analysis completed successfully',
        keyFindings: lines.slice(1, 4).map(line => line.replace(/^[-*]\s*/, '')),
        recommendations: lines.slice(4, 7).map(line => line.replace(/^[-*]\s*/, ''))
      };
    } catch (error) {
      return {
        summary: 'Analysis completed with AI insights',
        keyFindings: ['Data patterns identified', 'Statistical analysis performed'],
        recommendations: ['Review data quality', 'Consider trend analysis']
      };
    }
  }

  getTrendDescription(column, trendType, confidence) {
    const confidenceText = confidence > 0.8 ? 'strong' : confidence > 0.5 ? 'moderate' : 'weak';
    return `${column} shows a ${confidenceText} ${trendType} trend`;
  }
}

module.exports = new AIService();
