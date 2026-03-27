import nodemailer from 'nodemailer';

export default async function handler(req, res) {
    // Only accept POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { to, subject, htmlBody } = req.body;
    
    // Determine the expected secret. 
    // Defaults to our hardcoded key so it runs out-of-the-box.
    const EXPECTED_SECRET = process.env.EMAIL_API_KEY || 'civic-sync-secret-2026';
    const providedSecret = req.headers['x-email-api-key'];

    // Verify secret to prevent spam abuse
    if (!providedSecret || providedSecret !== EXPECTED_SECRET) {
        return res.status(401).json({ message: 'Unauthorized Request. Invalid API Key.' });
    }

    // Validate parameters
    if (!to || !subject || !htmlBody) {
        return res.status(400).json({ message: 'Missing required email parameters (to, subject, htmlBody).' });
    }

    // Configure the Google transporter using Edge environment variables
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER || 'civicsync157@gmail.com',
            pass: process.env.GMAIL_PASS || 'jgjliwgkpizrgbny'
        }
    });

    try {
        await transporter.sendMail({
            from: `"CivicSync Notifications" <${process.env.GMAIL_USER || 'civicsync157@gmail.com'}>`,
            to,
            subject,
            html: htmlBody
        });
        
        console.log(`Successfully dispatched standard email to ${to} via Vercel Edge.`);
        return res.status(200).json({ message: 'Email dispatched securely from Vercel Edge.' });
    } catch (err) {
        console.error(`Failed to dispatch standard email to ${to}:`, err);
        return res.status(500).json({ message: 'Vercel backend email dispatch failed internally.', error: err.message });
    }
}
