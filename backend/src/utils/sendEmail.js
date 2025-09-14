const nodemailer = require('nodemailer');

// Create a transporter using SMTP or other transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  tls: {
    rejectUnauthorized: false // Only for development with self-signed certificates
  }
});

// Verify connection configuration
transporter.verify(function(error, success) {
  if (error) {
    console.error('SMTP connection error:', error);
  } else {
    console.log('SMTP server is ready to take our messages');
  }
});

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    // If no SMTP credentials are provided, log the email instead of sending
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('\n--- Email not sent (SMTP not configured) ---');
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Body:', html || text);
      console.log('----------------------------------\n');
      return { message: 'Email logged (SMTP not configured)' };
    }

    const mailOptions = {
      from: `"Timetable AI" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text: text || '',
      html: html || text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

module.exports = sendEmail;
