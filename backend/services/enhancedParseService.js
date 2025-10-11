const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

class EnhancedParseService {
  constructor() {
    this.supportedFormats = ['.xlsx', '.xls', '.csv'];
    this.maxFileSize = 20 * 1024 * 1024; // 20MB
    this.maxRows = 50000; // Maximum rows to process
  }

  /**
   * Parse Excel/CSV file and extract structured data
   */
  async parseFile(filePath, options = {}) {
    try {
      const {
        maxRows = this.maxRows,
        inferTypes = true,
        sanitizeHeaders = true,
        generateSummary = true
      } = options;

      // Validate file
      this.validateFile(filePath);

      // Read workbook
      const workbook = XLSX.readFile(filePath, { 
        cellDates: true,
        cellNF: false,
        cellText: false
      });

      const result = {
        fileName: path.basename(filePath),
        fileSize: fs.statSync(filePath).size,
        sheets: [],
        summary: null,
        parseTime: Date.now()
      };

      // Process each sheet
      for (const sheetName of workbook.SheetNames) {
        const sheetData = await this.parseSheet(workbook, sheetName, {
          maxRows,
          inferTypes,
          sanitizeHeaders
        });
        
        if (sheetData.rows.length > 0) {
          result.sheets.push(sheetData);
        }
      }

      // Generate overall summary
      if (generateSummary) {
        result.summary = this.generateFileSummary(result);
      }

      result.parseTime = Date.now() - result.parseTime;
      return result;

    } catch (error) {
      console.error('Parse error details:', error);
      console.error('Error stack:', error.stack);
      throw new Error(`Failed to parse file: ${error.message}`);
    }
  }

  /**
   * Parse individual sheet
   */
  async parseSheet(workbook, sheetName, options = {}) {
    const { maxRows, inferTypes, sanitizeHeaders } = options;
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON with null values for empty cells
    let jsonData = XLSX.utils.sheet_to_json(worksheet, { 
      defval: null,
      raw: false,
      dateNF: 'yyyy-mm-dd'
    });

    if (jsonData.length === 0) {
      return {
        name: sheetName,
        headers: [],
        rows: [],
        rowCount: 0,
        columnCount: 0,
        summary: null,
        sampleRows: []
      };
    }

    // Limit rows if necessary
    if (jsonData.length > maxRows) {
      jsonData = jsonData.slice(0, maxRows);
    }

    // Get and sanitize headers
    let headers = Object.keys(jsonData[0]);
    if (sanitizeHeaders) {
      const headerMap = {};
      headers = headers.map(header => {
        const sanitized = this.sanitizeHeader(header);
        headerMap[header] = sanitized;
        return sanitized;
      });

      // Rename keys in data
      jsonData = jsonData.map(row => {
        const newRow = {};
        Object.keys(row).forEach(key => {
          newRow[headerMap[key]] = row[key];
        });
        return newRow;
      });
    }

    // Infer column types
    const columnTypes = inferTypes ? this.inferColumnTypes(jsonData, headers) : {};

    // Process data with type conversion
    const processedData = this.processRowData(jsonData, columnTypes);

    // Generate sheet summary
    const summary = this.generateSheetSummary(processedData, headers, columnTypes);

    return {
      name: sheetName,
      headers,
      rows: processedData,
      rowCount: processedData.length,
      columnCount: headers.length,
      columnTypes,
      summary,
      sampleRows: processedData.slice(0, Math.min(10, processedData.length))
    };
  }

  /**
   * Validate file before processing
   */
  validateFile(filePath) {
    if (!fs.existsSync(filePath)) {
      throw new Error('File does not exist');
    }

    const stats = fs.statSync(filePath);
    if (stats.size > this.maxFileSize) {
      throw new Error(`File size exceeds maximum limit of ${this.maxFileSize / (1024 * 1024)}MB`);
    }

    const ext = path.extname(filePath).toLowerCase();
    if (!this.supportedFormats.includes(ext)) {
      throw new Error(`Unsupported file format: ${ext}`);
    }
  }

  /**
   * Sanitize column headers
   */
  sanitizeHeader(header) {
    return String(header)
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^\w\-]/g, '')
      .replace(/^_+|_+$/g, '')
      .slice(0, 100) || 'unnamed_column';
  }

  /**
   * Infer data types for columns
   */
  inferColumnTypes(data, headers) {
    const types = {};
    const sampleSize = Math.min(100, data.length);
    const sampleData = data.slice(0, sampleSize);

    headers.forEach(header => {
      const values = sampleData
        .map(row => row[header])
        .filter(val => val !== null && val !== undefined && val !== '');

      if (values.length === 0) {
        types[header] = 'empty';
        return;
      }

      // Check for different data types
      const numericCount = values.filter(val => this.isNumeric(val)).length;
      const dateCount = values.filter(val => this.isDate(val)).length;
      const booleanCount = values.filter(val => this.isBoolean(val)).length;
      const emailCount = values.filter(val => this.isEmail(val)).length;
      const urlCount = values.filter(val => this.isUrl(val)).length;

      const total = values.length;
      const numericRatio = numericCount / total;
      const dateRatio = dateCount / total;
      const booleanRatio = booleanCount / total;
      const emailRatio = emailCount / total;
      const urlRatio = urlCount / total;

      // Determine type based on ratios
      if (booleanRatio > 0.8) {
        types[header] = 'boolean';
      } else if (numericRatio > 0.8) {
        types[header] = this.hasDecimals(values) ? 'decimal' : 'integer';
      } else if (dateRatio > 0.6) {
        types[header] = 'date';
      } else if (emailRatio > 0.8) {
        types[header] = 'email';
      } else if (urlRatio > 0.8) {
        types[header] = 'url';
      } else {
        types[header] = 'text';
      }
    });

    return types;
  }

  /**
   * Process row data with type conversion
   */
  processRowData(data, columnTypes) {
    return data.map(row => {
      const processedRow = {};
      
      Object.keys(row).forEach(key => {
        let value = row[key];
        const type = columnTypes[key];

        // Convert based on inferred type
        switch (type) {
          case 'integer':
            value = value !== null && value !== '' ? parseInt(value, 10) : null;
            break;
          case 'decimal':
            value = value !== null && value !== '' ? parseFloat(value) : null;
            break;
          case 'boolean':
            value = this.parseBoolean(value);
            break;
          case 'date':
            value = this.parseDate(value);
            break;
          default:
            // Keep as string, but clean up
            value = value !== null && value !== undefined ? String(value).trim() : null;
        }

        processedRow[key] = value;
      });

      return processedRow;
    });
  }

  /**
   * Generate summary for entire file
   */
  generateFileSummary(result) {
    const totalRows = result.sheets.reduce((sum, sheet) => sum + sheet.rowCount, 0);
    const totalColumns = result.sheets.reduce((sum, sheet) => sum + sheet.columnCount, 0);
    
    return {
      totalSheets: result.sheets.length,
      totalRows,
      totalColumns,
      fileSize: result.fileSize,
      parseTime: result.parseTime,
      insights: this.generateFileInsights(result)
    };
  }

  /**
   * Generate summary for individual sheet
   */
  generateSheetSummary(data, headers, columnTypes) {
    const summary = {
      rowCount: data.length,
      columnCount: headers.length,
      columnTypes: { ...columnTypes },
      dataQuality: {},
      insights: []
    };

    // Analyze data quality
    headers.forEach(header => {
      const values = data.map(row => row[header]);
      const nonNullValues = values.filter(val => val !== null && val !== undefined && val !== '');
      
      summary.dataQuality[header] = {
        completeness: (nonNullValues.length / data.length * 100).toFixed(1),
        uniqueValues: new Set(nonNullValues).size,
        nullCount: data.length - nonNullValues.length
      };

      // Add statistics for numeric columns
      if (columnTypes[header] === 'integer' || columnTypes[header] === 'decimal') {
        const numericValues = nonNullValues.filter(val => !isNaN(val));
        if (numericValues.length > 0) {
          summary.dataQuality[header].min = Math.min(...numericValues);
          summary.dataQuality[header].max = Math.max(...numericValues);
          summary.dataQuality[header].avg = (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2);
        }
      }
    });

    // Generate insights
    summary.insights = this.generateSheetInsights(summary, headers, columnTypes);

    return summary;
  }

  /**
   * Generate insights for file
   */
  generateFileInsights(result) {
    const insights = [];
    
    if (result.sheets.length > 1) {
      insights.push(`File contains ${result.sheets.length} sheets - consider analyzing each separately`);
    }

    // Calculate totalRows from sheets since summary isn't created yet
    const totalRows = result.sheets.reduce((sum, sheet) => sum + sheet.rowCount, 0);
    if (totalRows > 10000) {
      insights.push(`Large dataset detected (${totalRows.toLocaleString()} rows) - perfect for statistical analysis`);
    }

    if (result.parseTime > 5000) {
      insights.push('Large file processing completed - consider breaking into smaller chunks for faster analysis');
    }

    return insights;
  }

  /**
   * Generate insights for sheet
   */
  generateSheetInsights(summary, headers, columnTypes) {
    const insights = [];
    
    // Data completeness insights
    const lowCompletenessColumns = Object.entries(summary.dataQuality)
      .filter(([_, quality]) => parseFloat(quality.completeness) < 70)
      .map(([col]) => col);
    
    if (lowCompletenessColumns.length > 0) {
      insights.push(`Low data completeness in: ${lowCompletenessColumns.join(', ')}`);
    }

    // Numeric columns for analysis
    const numericColumns = Object.entries(columnTypes)
      .filter(([_, type]) => type === 'integer' || type === 'decimal')
      .map(([col]) => col);
    
    if (numericColumns.length > 0) {
      insights.push(`${numericColumns.length} numeric columns available for statistical analysis`);
    }

    // High cardinality columns
    const highCardinalityColumns = Object.entries(summary.dataQuality)
      .filter(([_, quality]) => quality.uniqueValues / summary.rowCount > 0.9)
      .map(([col]) => col);
    
    if (highCardinalityColumns.length > 0) {
      insights.push(`Potential identifier columns: ${highCardinalityColumns.join(', ')}`);
    }

    return insights;
  }

  // Helper methods for type detection
  isNumeric(value) {
    return !isNaN(parseFloat(value)) && isFinite(value);
  }

  isDate(value) {
    if (!value) return false;
    const date = new Date(value);
    return date instanceof Date && !isNaN(date.getTime());
  }

  isBoolean(value) {
    if (typeof value === 'boolean') return true;
    const str = String(value).toLowerCase().trim();
    return ['true', 'false', 'yes', 'no', '1', '0', 'y', 'n'].includes(str);
  }

  isEmail(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(String(value));
  }

  isUrl(value) {
    try {
      new URL(String(value));
      return true;
    } catch {
      return false;
    }
  }

  hasDecimals(values) {
    return values.some(val => {
      const num = parseFloat(val);
      return !isNaN(num) && num % 1 !== 0;
    });
  }

  parseBoolean(value) {
    if (typeof value === 'boolean') return value;
    const str = String(value).toLowerCase().trim();
    return ['true', 'yes', '1', 'y'].includes(str);
  }

  parseDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return date instanceof Date && !isNaN(date.getTime()) ? date.toISOString() : null;
  }
}

module.exports = new EnhancedParseService();
