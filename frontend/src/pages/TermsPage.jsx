import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';

export default function TermsPage() {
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
              <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl flex items-center justify-center">
                <Icons.FileText className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Terms & Conditions
            </h1>
            <p className={`text-xl ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              Please read these terms carefully before using our service.
            </p>
            <p className={`text-sm mt-2 ${
              isDark ? 'text-white/50' : 'text-gray-500'
            }`}>
              Last updated: October 9, 2024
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
                
                <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
                <p className="mb-6">
                  By accessing and using SheeTora Analytics Platform ("SheeTora", "the Service", "the Platform"), you accept and agree to be bound by these Terms of Service ("Terms"). 
                  SheeTora is a comprehensive business intelligence platform that transforms Excel/CSV files into professional analytics, visualizations, and AI-powered insights. 
                  If you do not agree to these terms, please discontinue use of the service immediately.
                </p>

                <h2 className="text-2xl font-bold mb-4">2. Service Description</h2>
                <p className="mb-4">
                  SheeTora provides a complete business analytics platform offering:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li><strong>Excel/CSV File Processing:</strong> Upload and parse .xlsx, .xls, and .csv files up to 20MB</li>
                  <li><strong>Data Visualization:</strong> Create 2D and 3D charts including bar, line, pie, scatter, and advanced visualizations</li>
                  <li><strong>AI-Powered Analytics:</strong> Generate business insights using OpenAI integration and built-in analytics engine</li>
                  <li><strong>Chart Export:</strong> Download visualizations as PNG, PDF, or SVG files</li>
                  <li><strong>Dashboard Analytics:</strong> Real-time data analysis with professional reporting</li>
                  <li><strong>User Management:</strong> Secure authentication with JWT-based sessions and password reset functionality</li>
                  <li><strong>Admin Panel:</strong> Administrative controls for user management and system monitoring</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4">3. User Accounts and Authentication</h2>
                <p className="mb-4">To access SheeTora's features, you must create an account. You agree to:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Provide accurate, current, and complete information during registration</li>
                  <li>Maintain and update your account information to keep it accurate</li>
                  <li>Keep your login credentials (email and password) secure and confidential</li>
                  <li>Use the password reset functionality responsibly</li>
                  <li>Notify us immediately of any unauthorized access to your account</li>
                  <li>Accept responsibility for all activities that occur under your account</li>
                  <li>Comply with our authentication security measures including JWT token management</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4">4. Data Processing and File Uploads</h2>
                <p className="mb-4">
                  <strong>File Upload Terms:</strong>
                </p>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                  <li>Maximum file size: 20MB per upload</li>
                  <li>Supported formats: .xlsx, .xls, .csv files only</li>
                  <li>Files are processed using XLSX library and Multer for secure handling</li>
                  <li>Uploaded files are temporarily stored for processing and may be cached for performance</li>
                </ul>
                <p className="mb-6">
                  <strong>Data Ownership:</strong> You retain full ownership and intellectual property rights to all data you upload. 
                  We do not claim ownership of your data but require a limited license to process, analyze, and visualize your data to provide our services.
                </p>

                <h2 className="text-2xl font-bold mb-4">5. AI and Analytics Services</h2>
                <p className="mb-4">
                  SheeTora utilizes both OpenAI integration and proprietary analytics engines to provide insights:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li><strong>OpenAI Integration:</strong> When enabled, your data may be processed by OpenAI's services to generate business insights</li>
                  <li><strong>Built-in Analytics:</strong> Our proprietary engine using libraries like simple-statistics and ml-regression</li>
                  <li><strong>Data Processing:</strong> Statistical analysis, trend identification, and pattern recognition</li>
                  <li><strong>AI Recommendations:</strong> Business intelligence suggestions based on your data patterns</li>
                  <li><strong>Quality Scoring:</strong> Automated data quality assessment and recommendations</li>
                </ul>
                <p className="mb-6">
                  <strong>AI Disclaimer:</strong> AI-generated insights are provided for informational purposes only and should not be considered as professional advice. 
                  Always verify AI recommendations with your own business judgment and expertise.
                </p>

                <h2 className="text-2xl font-bold mb-4">6. Visualization and Export Rights</h2>
                <p className="mb-4">You are granted the right to:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Create unlimited charts and visualizations from your data</li>
                  <li>Export charts in PNG, PDF, and SVG formats</li>
                  <li>Use Chart.js and Three.js powered visualizations commercially</li>
                  <li>Share exported visualizations within your organization</li>
                  <li>Include SheeTora-generated charts in presentations and reports</li>
                  <li>Customize chart colors, labels, and styling options</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4">7. Technical Infrastructure and Performance</h2>
                <p className="mb-4">
                  SheeTora is built on a modern technology stack:
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li><strong>Frontend:</strong> React 19+, Redux Toolkit, Tailwind CSS, Framer Motion</li>
                  <li><strong>Backend:</strong> Node.js 18+, Express.js, MongoDB 6.0+</li>
                  <li><strong>Security:</strong> JWT authentication, bcrypt encryption, helmet security headers</li>
                  <li><strong>Performance:</strong> Optimized APIs with response times under 100ms for most operations</li>
                  <li><strong>Monitoring:</strong> 24/7 system monitoring with automatic error recovery</li>
                </ul>
                <p className="mb-6">
                  We strive to maintain 99.9% uptime but do not guarantee continuous availability. Scheduled maintenance will be announced in advance when possible.
                </p>

                <h2 className="text-2xl font-bold mb-4">8. Prohibited Uses</h2>
                <p className="mb-4">You may not use SheeTora to:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Upload malicious files, viruses, or harmful code</li>
                  <li>Attempt to reverse engineer or compromise our security systems</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Upload copyrighted data without proper authorization</li>
                  <li>Impersonate other users or provide false account information</li>
                  <li>Attempt to overwhelm our servers with excessive requests</li>
                  <li>Use the service for any unlawful data processing activities</li>
                  <li>Circumvent file size limits or supported format restrictions</li>
                  <li>Share account credentials with unauthorized parties</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4">9. Data Security and Privacy</h2>
                <p className="mb-4">
                  <strong>Security Measures:</strong>
                </p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>End-to-end encryption for data transmission</li>
                  <li>Secure file storage with access controls</li>
                  <li>JWT-based authentication with secure token management</li>
                  <li>Password reset functionality with time-limited tokens</li>
                  <li>Regular security audits and updates</li>
                  <li>CORS protection and security headers</li>
                </ul>
                <p className="mb-6">
                  <strong>Data Retention:</strong> Uploaded files and generated analyses are retained according to your account settings. 
                  You may delete your data at any time through the platform interface.
                </p>

                <h2 className="text-2xl font-bold mb-4">10. Intellectual Property</h2>
                <p className="mb-6">
                  SheeTora's source code, design, algorithms, and proprietary analytics engines are protected by intellectual property laws. 
                  While you retain rights to your data and generated visualizations, you may not copy, modify, or redistribute our software without permission.
                </p>

                <h2 className="text-2xl font-bold mb-4">11. Service Limitations</h2>
                <p className="mb-4">Current service limitations include:</p>
                <ul className="list-disc pl-6 mb-6 space-y-2">
                  <li>Maximum file size: 20MB per upload</li>
                  <li>Supported formats: Excel (.xlsx, .xls) and CSV files only</li>
                  <li>AI features require OpenAI API configuration for full functionality</li>
                  <li>Some advanced features may require admin privileges</li>
                  <li>Export formats limited to PNG, PDF, and SVG</li>
                </ul>

                <h2 className="text-2xl font-bold mb-4">12. Liability and Disclaimers</h2>
                <p className="mb-6">
                  SheeTora is provided "as is" without warranties of any kind. We are not liable for:
                  data loss, business interruption, inaccurate AI insights, or any damages arising from use of the service. 
                  Our maximum liability is limited to the amount paid for the service in the preceding 12 months.
                </p>

                <h2 className="text-2xl font-bold mb-4">13. Updates and Modifications</h2>
                <p className="mb-6">
                  We reserve the right to modify these terms, update the service, or add new features at any time. 
                  Material changes will be communicated via email or platform notifications. 
                  Continued use of the service constitutes acceptance of updated terms.
                </p>

                <h2 className="text-2xl font-bold mb-4">14. Termination</h2>
                <p className="mb-6">
                  Either party may terminate this agreement at any time. Upon termination, your access to the service will cease, 
                  but you may export your data before account closure. We reserve the right to terminate accounts that violate these terms.
                </p>

                <h2 className="text-2xl font-bold mb-4">15. Contact Information</h2>
                <p className="mb-4">
                  For questions about these Terms of Service, technical support, or legal inquiries:
                </p>
                <div className={`p-6 rounded-lg border-2 ${isDark ? 'bg-gray-800 border-gray-600' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="font-semibold mb-2">General Support:</p>
                      <p><strong>Email:</strong> support@sheetora.com</p>
                      <p><strong>Technical:</strong> tech@sheetora.com</p>
                      <p><strong>Legal:</strong> legal@sheetora.com</p>
                    </div>
                    <div>
                      <p className="font-semibold mb-2">Platform Information:</p>
                      <p><strong>Version:</strong> 1.0.0</p>
                      <p><strong>Last Updated:</strong> October 2024</p>
                      <p><strong>License:</strong> Proprietary</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-300 dark:border-gray-600">
                    <p className="text-sm">
                      <strong>SheeTora Analytics Platform</strong> - Advanced Excel Analytics with AI-Powered Business Intelligence
                    </p>
                  </div>
                </div>

                <div className={`mt-8 p-4 rounded-lg ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
                  <p className="text-sm">
                    <strong>Effective Date:</strong> These terms are effective as of October 9, 2024, and apply to all users of the SheeTora Analytics Platform.
                  </p>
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
