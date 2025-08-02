// Email notification service for STAGECRAFT platform
export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailNotification {
  id: string;
  to: string;
  from: string;
  subject: string;
  html: string;
  text: string;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  createdAt: string;
  sentAt?: string;
  error?: string;
}

// In-memory email queue (replace with real queue system in production)
let emailQueue: EmailNotification[] = [];
let emailTemplates: { [key: string]: EmailTemplate } = {};

// Initialize email templates
function initializeEmailTemplates() {
  emailTemplates['welcome-expert'] = {
    subject: 'Welcome to STAGECRAFT - Expert Application Received',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #000; color: #F5F5DC; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-family: 'Cinzel', serif; letter-spacing: 0.1em;">STAGECRAFT</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333;">Welcome to STAGECRAFT!</h2>
          <p style="color: #666; line-height: 1.6;">
            Dear {{name}},
          </p>
          <p style="color: #666; line-height: 1.6;">
            Thank you for applying to join STAGECRAFT as an expert. We have received your application and our team will review it within 2-3 business days.
          </p>
          <div style="background: #e8f4f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #2c5aa0; margin-top: 0;">What happens next?</h3>
            <ul style="color: #666; padding-left: 20px;">
              <li>Our team will review your profile and expertise</li>
              <li>We may contact you for additional information</li>
              <li>You'll receive an email notification about the decision</li>
              <li>Once approved, your profile will go live on our platform</li>
            </ul>
          </div>
          <p style="color: #666; line-height: 1.6;">
            If you have any questions, please don't hesitate to contact our support team.
          </p>
          <p style="color: #666; line-height: 1.6;">
            Best regards,<br>
            The STAGECRAFT Team
          </p>
        </div>
        <div style="background: #333; color: #ccc; padding: 20px; text-align: center; font-size: 12px;">
          <p>© 2025 STAGECRAFT. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Welcome to STAGECRAFT!

Dear {{name}},

Thank you for applying to join STAGECRAFT as an expert. We have received your application and our team will review it within 2-3 business days.

What happens next?
- Our team will review your profile and expertise
- We may contact you for additional information
- You'll receive an email notification about the decision
- Once approved, your profile will go live on our platform

If you have any questions, please don't hesitate to contact our support team.

Best regards,
The STAGECRAFT Team

© 2025 STAGECRAFT. All rights reserved.
    `
  };

  emailTemplates['expert-approved'] = {
    subject: 'Congratulations! Your STAGECRAFT Expert Application is Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #000; color: #F5F5DC; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-family: 'Cinzel', serif; letter-spacing: 0.1em;">STAGECRAFT</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #27ae60;">🎉 Congratulations!</h2>
          <p style="color: #666; line-height: 1.6;">
            Dear {{name}},
          </p>
          <p style="color: #666; line-height: 1.6;">
            We're excited to inform you that your expert application has been approved! You are now officially part of the STAGECRAFT community.
          </p>
          <div style="background: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #27ae60;">
            <h3 style="color: #155724; margin-top: 0;">You can now:</h3>
            <ul style="color: #155724; padding-left: 20px;">
              <li>Receive booking requests from clients</li>
              <li>Manage your profile and availability</li>
              <li>Set your own rates and preferences</li>
              <li>Build your reputation through client reviews</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{dashboardUrl}}" style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Access Your Dashboard
            </a>
          </div>
          <p style="color: #666; line-height: 1.6;">
            Welcome to STAGECRAFT! We look forward to seeing the amazing experiences you'll create for our clients.
          </p>
          <p style="color: #666; line-height: 1.6;">
            Best regards,<br>
            The STAGECRAFT Team
          </p>
        </div>
        <div style="background: #333; color: #ccc; padding: 20px; text-align: center; font-size: 12px;">
          <p>© 2025 STAGECRAFT. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Congratulations!

Dear {{name}},

We're excited to inform you that your expert application has been approved! You are now officially part of the STAGECRAFT community.

You can now:
- Receive booking requests from clients
- Manage your profile and availability
- Set your own rates and preferences
- Build your reputation through client reviews

Access your dashboard: {{dashboardUrl}}

Welcome to STAGECRAFT! We look forward to seeing the amazing experiences you'll create for our clients.

Best regards,
The STAGECRAFT Team

© 2025 STAGECRAFT. All rights reserved.
    `
  };

  emailTemplates['booking-request'] = {
    subject: 'New Booking Request - {{eventType}}',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #000; color: #F5F5DC; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-family: 'Cinzel', serif; letter-spacing: 0.1em;">STAGECRAFT</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333;">New Booking Request</h2>
          <p style="color: #666; line-height: 1.6;">
            Dear {{expertName}},
          </p>
          <p style="color: #666; line-height: 1.6;">
            You have received a new booking request from {{clientName}}.
          </p>
          <div style="background: #fff; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #ddd;">
            <h3 style="color: #333; margin-top: 0;">Booking Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; font-weight: bold;">Event Type:</td>
                <td style="padding: 8px 0; color: #333;">{{eventType}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-weight: bold;">Date:</td>
                <td style="padding: 8px 0; color: #333;">{{eventDate}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-weight: bold;">Duration:</td>
                <td style="padding: 8px 0; color: #333;">{{duration}} hours</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-weight: bold;">Location:</td>
                <td style="padding: 8px 0; color: #333;">{{location}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666; font-weight: bold;">Proposed Fee:</td>
                <td style="padding: 8px 0; color: #333;">₹{{agreedFee}}</td>
              </tr>
            </table>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{bookingUrl}}" style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 10px;">
              View Booking
            </a>
            <a href="{{acceptUrl}}" style="background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Accept Booking
            </a>
          </div>
          <p style="color: #666; line-height: 1.6;">
            Please review the booking details and respond as soon as possible.
          </p>
          <p style="color: #666; line-height: 1.6;">
            Best regards,<br>
            The STAGECRAFT Team
          </p>
        </div>
        <div style="background: #333; color: #ccc; padding: 20px; text-align: center; font-size: 12px;">
          <p>© 2025 STAGECRAFT. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
New Booking Request

Dear {{expertName}},

You have received a new booking request from {{clientName}}.

Booking Details:
- Event Type: {{eventType}}
- Date: {{eventDate}}
- Duration: {{duration}} hours
- Location: {{location}}
- Proposed Fee: ₹{{agreedFee}}

View booking: {{bookingUrl}}
Accept booking: {{acceptUrl}}

Please review the booking details and respond as soon as possible.

Best regards,
The STAGECRAFT Team

© 2025 STAGECRAFT. All rights reserved.
    `
  };

  emailTemplates['booking-confirmed'] = {
    subject: 'Booking Confirmed - {{eventType}}',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #000; color: #F5F5DC; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-family: 'Cinzel', serif; letter-spacing: 0.1em;">STAGECRAFT</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #28a745;">✅ Booking Confirmed!</h2>
          <p style="color: #666; line-height: 1.6;">
            Dear {{clientName}},
          </p>
          <p style="color: #666; line-height: 1.6;">
            Great news! {{expertName}} has confirmed your booking request.
          </p>
          <div style="background: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
            <h3 style="color: #155724; margin-top: 0;">Confirmed Booking Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Expert:</td>
                <td style="padding: 8px 0; color: #155724;">{{expertName}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Event Type:</td>
                <td style="padding: 8px 0; color: #155724;">{{eventType}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Date:</td>
                <td style="padding: 8px 0; color: #155724;">{{eventDate}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Duration:</td>
                <td style="padding: 8px 0; color: #155724;">{{duration}} hours</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Location:</td>
                <td style="padding: 8px 0; color: #155724;">{{location}}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #155724; font-weight: bold;">Total Fee:</td>
                <td style="padding: 8px 0; color: #155724;">₹{{agreedFee}}</td>
              </tr>
            </table>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{bookingUrl}}" style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              View Booking Details
            </a>
          </div>
          <p style="color: #666; line-height: 1.6;">
            You can now communicate with {{expertName}} through our platform to coordinate the details of your event.
          </p>
          <p style="color: #666; line-height: 1.6;">
            Best regards,<br>
            The STAGECRAFT Team
          </p>
        </div>
        <div style="background: #333; color: #ccc; padding: 20px; text-align: center; font-size: 12px;">
          <p>© 2025 STAGECRAFT. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Booking Confirmed!

Dear {{clientName}},

Great news! {{expertName}} has confirmed your booking request.

Confirmed Booking Details:
- Expert: {{expertName}}
- Event Type: {{eventType}}
- Date: {{eventDate}}
- Duration: {{duration}} hours
- Location: {{location}}
- Total Fee: ₹{{agreedFee}}

View booking details: {{bookingUrl}}

You can now communicate with {{expertName}} through our platform to coordinate the details of your event.

Best regards,
The STAGECRAFT Team

© 2025 STAGECRAFT. All rights reserved.
    `
  };
}

// Initialize templates
initializeEmailTemplates();

// Helper function to replace template variables
function replaceTemplateVariables(template: string, variables: { [key: string]: string }): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value);
  }
  return result;
}

// Generate unique email ID
function generateEmailId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Send email (mock implementation - replace with real email service)
export async function sendEmail(
  to: string,
  templateKey: string,
  variables: { [key: string]: string } = {}
): Promise<{ success: boolean; emailId?: string; error?: string }> {
  try {
    const template = emailTemplates[templateKey];
    if (!template) {
      return { success: false, error: `Template '${templateKey}' not found` };
    }

    const emailId = generateEmailId();
    const subject = replaceTemplateVariables(template.subject, variables);
    const html = replaceTemplateVariables(template.html, variables);
    const text = replaceTemplateVariables(template.text, variables);

    const email: EmailNotification = {
      id: emailId,
      to,
      from: 'noreply@stagecraft.com',
      subject,
      html,
      text,
      status: 'pending',
      attempts: 0,
      createdAt: new Date().toISOString()
    };

    emailQueue.push(email);

    // Simulate email sending (in production, use services like SendGrid, Mailgun, etc.)
    setTimeout(() => {
      processEmailQueue();
    }, 1000);

    return { success: true, emailId };
  } catch (error) {
    return { success: false, error: 'Failed to queue email' };
  }
}

// Process email queue (mock implementation)
async function processEmailQueue(): Promise<void> {
  const pendingEmails = emailQueue.filter(email => email.status === 'pending');
  
  for (const email of pendingEmails) {
    try {
      // Mock email sending - replace with real email service
      console.log(`Sending email to ${email.to}: ${email.subject}`);
      
      // Simulate random success/failure
      const success = Math.random() > 0.1; // 90% success rate
      
      if (success) {
        email.status = 'sent';
        email.sentAt = new Date().toISOString();
        console.log(`✅ Email sent successfully to ${email.to}`);
      } else {
        email.status = 'failed';
        email.error = 'Mock delivery failure';
        email.attempts++;
        console.log(`❌ Email failed to send to ${email.to}`);
      }
    } catch (error) {
      email.status = 'failed';
      email.error = error instanceof Error ? error.message : 'Unknown error';
      email.attempts++;
      console.log(`❌ Email error for ${email.to}: ${email.error}`);
    }
  }
}

// Retry failed emails
export async function retryFailedEmails(): Promise<number> {
  const failedEmails = emailQueue.filter(email => 
    email.status === 'failed' && email.attempts < 3
  );
  
  for (const email of failedEmails) {
    email.status = 'pending';
  }
  
  if (failedEmails.length > 0) {
    processEmailQueue();
  }
  
  return failedEmails.length;
}

// Get email status
export function getEmailStatus(emailId: string): EmailNotification | null {
  return emailQueue.find(email => email.id === emailId) || null;
}

// Get email queue stats
export function getEmailStats() {
  const total = emailQueue.length;
  const sent = emailQueue.filter(e => e.status === 'sent').length;
  const pending = emailQueue.filter(e => e.status === 'pending').length;
  const failed = emailQueue.filter(e => e.status === 'failed').length;
  
  return {
    total,
    sent,
    pending,
    failed,
    successRate: total > 0 ? (sent / total) * 100 : 0
  };
}

// Predefined email sending functions for common scenarios
export async function sendWelcomeExpertEmail(name: string, email: string) {
  return sendEmail(email, 'welcome-expert', { name });
}

export async function sendExpertApprovedEmail(name: string, email: string, dashboardUrl: string = '/profile') {
  return sendEmail(email, 'expert-approved', { name, dashboardUrl });
}

export async function sendBookingRequestEmail(
  expertName: string,
  expertEmail: string,
  clientName: string,
  eventType: string,
  eventDate: string,
  duration: string,
  location: string,
  agreedFee: string,
  bookingUrl: string,
  acceptUrl: string
) {
  return sendEmail(expertEmail, 'booking-request', {
    expertName,
    clientName,
    eventType,
    eventDate,
    duration,
    location,
    agreedFee,
    bookingUrl,
    acceptUrl
  });
}

export async function sendBookingConfirmedEmail(
  clientName: string,
  clientEmail: string,
  expertName: string,
  eventType: string,
  eventDate: string,
  duration: string,
  location: string,
  agreedFee: string,
  bookingUrl: string
) {
  return sendEmail(clientEmail, 'booking-confirmed', {
    clientName,
    expertName,
    eventType,
    eventDate,
    duration,
    location,
    agreedFee,
    bookingUrl
  });
}

// Clean up old emails (keep last 1000)
export function cleanupEmailQueue(): number {
  const maxEmails = 1000;
  if (emailQueue.length > maxEmails) {
    const toRemove = emailQueue.length - maxEmails;
    emailQueue.splice(0, toRemove);
    return toRemove;
  }
  return 0;
}
