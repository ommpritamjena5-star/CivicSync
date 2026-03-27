import nodemailer from 'nodemailer';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const { location, citizenName, emergencyEmail, emergencyName, replyTo } = req.body;
    
    if (!emergencyEmail) {
        return res.status(400).json({ message: 'No emergency email configured.' });
    }

    const isKnownLocation = location && !location.includes('Unknown');
    const mapsLinkHtml = isKnownLocation 
        ? `<p><a href="https://www.google.com/maps?q=${encodeURIComponent(location)}" style="display: inline-block; padding: 12px 20px; background-color: #ff0000; color: white; text-decoration: none; font-weight: bold; border-radius: 6px; margin-top: 15px;">📍 View Live Location on Map</a></p>` 
        : '';
        
    const emailHtml = `
        <div style="background-color: #ffebf0; padding: 20px; border: 2px solid #ff0000; border-radius: 8px; font-family: Arial, sans-serif;">
            <h2 style="color: #ff0000; margin-top: 0;">🚨 EMERGENCY ALERT 🚨</h2>
            <p style="font-size: 16px;"><strong>${citizenName || 'A CivicSync User'}</strong> has triggered an SOS alert.</p>
            <p style="font-size: 16px;">Their current coordinates are: <strong>${location}</strong></p>
            ${mapsLinkHtml}
            <br/>
            <p style="font-size: 16px;">Please check on them immediately or contact local authorities.</p>
            ${replyTo ? `<p style="font-size: 14px; color: #555;">User's Registered Email: <a href="mailto:${replyTo}">${replyTo}</a></p>` : ''}
        </div>
    `;

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER || 'civicsync157@gmail.com', // MUST configure in Vercel Edge Environment Vars
            pass: process.env.GMAIL_PASS || 'jgjliwgkpizrgbny'
        }
    });

    try {
        await transporter.sendMail({
            from: `"CivicSync Alerts" <${process.env.GMAIL_USER || 'civicsync157@gmail.com'}>`,
            to: emergencyEmail,
            subject: `EMERGENCY SOS ALERT: ${citizenName || 'CivicSync User'}`,
            html: emailHtml
        });
        return res.status(200).json({ message: 'SOS email dispatched securely from Vercel Edge.' });
    } catch (err) {
        console.error('Failed to send email:', err);
        return res.status(500).json({ message: 'Backend email dispatch failed immediately. Check service logs.' });
    }
}
