import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    };
  }

  static getDerivedStateFromError() {
    // Update state so the next render will show the fallback UI
    return { 
      hasError: true,
      errorId: Math.random().toString(36).substr(2, 9)
    };
  }

  componentDidCatch(errorDetails, errorInfo) {
    // Log error details
    console.error('ErrorBoundary caught an error:', errorDetails, errorInfo);
    
    this.setState({
      error: errorDetails,
      errorInfo
    });

    // Report error to monitoring service
    this.reportError(errorDetails, errorInfo);
  }

  reportError = (error, errorInfo) => {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: this.props.userId || 'anonymous',
      errorId: this.state.errorId
    };

    // Send to error reporting service (e.g., Sentry, LogRocket, etc.)
    if (import.meta.env.PROD) {
      this.sendErrorReport(errorReport);
    }

    // Store in localStorage for debugging
    try {
      const existingErrors = JSON.parse(localStorage.getItem('app_errors') || '[]');
      existingErrors.push(errorReport);
      // Keep only last 10 errors
      if (existingErrors.length > 10) {
        existingErrors.shift();
      }
      localStorage.setItem('app_errors', JSON.stringify(existingErrors));
    } catch (e) {
      console.warn('Could not store error in localStorage:', e);
    }
  };

  sendErrorReport = (errorReport) => {
    // Example: Send to your error reporting service
    fetch('/api/errors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(errorReport)
    }).catch(err => {
      console.warn('Failed to send error report:', err);
    });
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleReportBug = () => {
    const subject = encodeURIComponent(`Bug Report - Error ID: ${this.state.errorId}`);
    const body = encodeURIComponent(`
Error Details:
- Error ID: ${this.state.errorId}
- Message: ${this.state.error?.message}
- URL: ${window.location.href}
- Timestamp: ${new Date().toISOString()}
- User Agent: ${navigator.userAgent}

Steps to reproduce:
1. 
2. 
3. 

Expected behavior:


Actual behavior:


Additional context:

    `);
    
    window.open(`mailto:support@sheetora.com?subject=${subject}&body=${body}`);
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full">
            <div className="glass-card p-8 text-center">
              {/* Error Icon */}
              <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse">
                <span className="text-white text-3xl">⚠️</span>
              </div>

              {/* Error Title */}
              <h1 className="text-3xl font-black text-white mb-4">
                Oops! Something went wrong
              </h1>

              {/* Error Description */}
              <p className="text-white/70 text-lg mb-6 leading-relaxed">
                We encountered an unexpected error. Don't worry, our team has been notified 
                and we're working to fix it.
              </p>

              {/* Error ID */}
              <div className="bg-white/5 rounded-xl p-4 mb-6">
                <p className="text-white/60 text-sm mb-2">Error ID for support:</p>
                <code className="text-white font-mono text-sm bg-white/10 px-3 py-1 rounded">
                  {this.state.errorId}
                </code>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  onClick={this.handleRetry}
                  className="btn-primary flex-1"
                >
                  <span className="mr-2">🔄</span>
                  Try Again
                </button>
                <button
                  onClick={this.handleReload}
                  className="btn-secondary flex-1"
                >
                  <span className="mr-2">↻</span>
                  Reload Page
                </button>
                <button
                  onClick={this.handleReportBug}
                  className="btn-secondary flex-1"
                >
                  <span className="mr-2">🐛</span>
                  Report Bug
                </button>
              </div>

              {/* Quick Actions */}
              <div className="border-t border-white/10 pt-6">
                <p className="text-white/60 text-sm mb-4">Quick actions:</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href="/dashboard"
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                  >
                    🏠 Go to Dashboard
                  </a>
                  <a
                    href="/upload"
                    className="text-green-400 hover:text-green-300 text-sm transition-colors"
                  >
                    📤 Upload Data
                  </a>
                  <a
                    href="mailto:support@sheetora.com"
                    className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
                  >
                    📧 Contact Support
                  </a>
                </div>
              </div>

              {/* Development Error Details */}
              {import.meta.env.DEV && this.state.error && (
                <details className="mt-6 text-left">
                  <summary className="text-white/80 cursor-pointer hover:text-white transition-colors">
                    🔧 Development Error Details
                  </summary>
                  <div className="mt-4 p-4 bg-black/20 rounded-xl">
                    <div className="mb-4">
                      <h4 className="text-red-400 font-semibold mb-2">Error Message:</h4>
                      <code className="text-white/80 text-sm block bg-black/30 p-2 rounded">
                        {this.state.error.message}
                      </code>
                    </div>
                    
                    <div className="mb-4">
                      <h4 className="text-red-400 font-semibold mb-2">Stack Trace:</h4>
                      <pre className="text-white/60 text-xs bg-black/30 p-2 rounded overflow-auto max-h-40">
                        {this.state.error.stack}
                      </pre>
                    </div>
                    
                    {this.state.errorInfo && (
                      <div>
                        <h4 className="text-red-400 font-semibold mb-2">Component Stack:</h4>
                        <pre className="text-white/60 text-xs bg-black/30 p-2 rounded overflow-auto max-h-40">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// HOC for functional components
// eslint-disable-next-line react-refresh/only-export-components
export const withErrorBoundary = (Component, errorBoundaryProps = {}) => {
  return function WithErrorBoundaryComponent(props) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
};

// Hook for error reporting in functional components
// eslint-disable-next-line react-refresh/only-export-components
export const useErrorHandler = () => {
  const reportError = (error, errorInfo = {}) => {
    console.error('Manual error report:', error);
    
    const errorReport = {
      message: error.message || String(error),
      stack: error.stack || 'No stack trace available',
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ...errorInfo
    };

    // Send to error reporting service
    if (import.meta.env.PROD) {
      fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorReport)
      }).catch(err => {
        console.warn('Failed to send error report:', err);
      });
    }
  };

  return { reportError };
};

export default ErrorBoundary;
