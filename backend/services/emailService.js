const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendEmail({ to, subject, html, attachments = [] }) {
        try {
            const info = await this.transporter.sendMail({
                from: process.env.SMTP_FROM || '"SafetyFirst" <noreply@safetyfirst.com>',
                to,
                subject,
                html,
                attachments
            });

            console.log('Message sent: %s', info.messageId);
            return info;
        } catch (error) {
            console.error('Error sending email:', error);
            // Don't throw, just log. We don't want to break the claim flow if email fails.
            return false;
        }
    }

    async sendClaimCreatedEmail(user, claim) {
        const subject = `Claim Created: ${claim.claimId}`;
        const html = `
            <h3>Hello ${user.firstName},</h3>
            <p>Your claim <strong>${claim.claimId}</strong> has been successfully created.</p>
            <p>Status: ${claim.currentStatus}</p>
            <p>We will notify you once these is an update.</p>
        `;
        return this.sendEmail({ to: user.email, subject, html });
    }
}

module.exports = new EmailService();
