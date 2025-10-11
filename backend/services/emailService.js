const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    // Production-level email service with multiple provider support
    if (process.env.EMAIL_PROVIDER && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      // Production email configuration with multiple providers
      const emailConfigs = {
        gmail: {
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        },
        sendgrid: {
          host: 'smtp.sendgrid.net',
          port: 587,
          secure: false,
          auth: {
            user: 'apikey',
            pass: process.env.SENDGRID_API_KEY
          }
        },
        mailgun: {
          host: 'smtp.mailgun.org',
          port: 587,
          secure: false,
          auth: {
            user: process.env.MAILGUN_USER,
            pass: process.env.MAILGUN_PASS
          }
        },
        ses: {
          host: 'email-smtp.us-east-1.amazonaws.com',
          port: 587,
          secure: false,
          auth: {
            user: process.env.AWS_SES_USER,
            pass: process.env.AWS_SES_PASS
          }
        },
        smtp: {
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        }
      };

      const config = emailConfigs[process.env.EMAIL_PROVIDER.toLowerCase()];
      if (config) {
        this.transporter = nodemailer.createTransporter(config);
        console.log(`📧 Production Email Service: ${process.env.EMAIL_PROVIDER.toUpperCase()} configured`);
      } else {
        console.warn(`⚠️ Unknown email provider: ${process.env.EMAIL_PROVIDER}`);
        this.createTestAccount();
      }
    } else {
      // Development mode
      console.log('📧 Development mode: Using test email service');
      this.createTestAccount();
    }
  }

  async createTestAccount() {
    // For development speed, skip Ethereal Email setup and use console mode
    if (process.env.FAST_EMAIL_MODE === 'true') {
      console.log('📧 Fast email mode enabled - using console logging');
      this.transporter = null;
      return;
    }

    try {
      const testAccount = await nodemailer.createTestAccount();
      
      this.transporter = nodemailer.createTransporter({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });

      console.log('📧 Test email account created:');
      console.log('   User:', testAccount.user);
      console.log('   Pass:', testAccount.pass);
    } catch (error) {
      console.error('Failed to create test email account:', error);
      // Fallback to console logging
      this.transporter = null;
    }
  }

  async sendPasswordResetEmail(email, resetToken, userName) {
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"SheeTora Support" <${process.env.EMAIL_FROM || 'noreply@sheetora.com'}>`,
      to: email,
      subject: '🔐 Password Reset Request - SheeTora',
      html: this.generatePasswordResetHTML(userName, resetUrl),
      text: this.generatePasswordResetText(userName, resetUrl)
    };

    try {
      if (this.transporter) {
        const info = await this.transporter.sendMail(mailOptions);
        
        if (process.env.NODE_ENV !== 'production') {
          console.log('📧 Password reset email sent!');
          console.log('   Preview URL:', nodemailer.getTestMessageUrl(info));
        }
        
        return {
          success: true,
          messageId: info.messageId,
          previewUrl: process.env.NODE_ENV !== 'production' ? nodemailer.getTestMessageUrl(info) : null
        };
      } else {
        // Fallback: log to console for development
        console.log('📧 Password Reset Email (Console Mode):');
        console.log('   To:', email);
        console.log('   Reset URL:', resetUrl);
        console.log('   Token expires in 10 minutes');
        
        return {
          success: true,
          messageId: 'console-mode',
          previewUrl: resetUrl
        };
      }
    } catch (error) {
      console.error('Email sending failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  generatePasswordResetHTML(userName, resetUrl) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Password Reset - SheeTora</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 15px 30px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset Request</h1>
          <p>SheeTora Analytics Platform</p>
        </div>
        <div class="content">
          <h2>Hello ${userName || 'User'}!</h2>
          <p>We received a request to reset your password for your SheeTora account.</p>
          <p>Click the button below to reset your password:</p>
          
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset My Password</a>
          </div>
          
          <div class="warning">
            <strong>⚠️ Important:</strong>
            <ul>
              <li>This link will expire in <strong>10 minutes</strong></li>
              <li>If you didn't request this reset, please ignore this email</li>
              <li>Your password will remain unchanged until you create a new one</li>
            </ul>
          </div>
          
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px; font-family: monospace;">
            ${resetUrl}
          </p>
          
          <p>Need help? Contact our support team at support@sheetora.com</p>
        </div>
        <div class="footer">
          <p>© 2025 SheeTora Analytics Platform. All rights reserved.</p>
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
    `;
  }

  generatePasswordResetText(userName, resetUrl) {
    return `
Password Reset Request - SheeTora

Hello ${userName || 'User'}!

We received a request to reset your password for your SheeTora account.

Reset your password by visiting this link:
${resetUrl}

IMPORTANT:
- This link will expire in 10 minutes
- If you didn't request this reset, please ignore this email
- Your password will remain unchanged until you create a new one

Need help? Contact our support team at support@sheetora.com

© 2025 SheeTora Analytics Platform. All rights reserved.
This is an automated message, please do not reply to this email.
    `;
  }
}

module.exports = new EmailService();
