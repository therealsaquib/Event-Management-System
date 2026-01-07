import { Resend } from 'resend';

export async function sendEmail(to: string, subject: string, html: string) {
    if (!process.env.RESEND_API_KEY) {
        console.log("RESEND_API_KEY is not set. Simulating email sending:");
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${html}`);
        return { success: true, simulated: true };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    try {
        const data = await resend.emails.send({
            from: 'Event Dashboard <onboarding@resend.dev>',
            to,
            subject,
            html,
        });
        return { success: true, data };
    } catch (error) {
        console.error("Failed to send email:", error);
        // distinct return to allow ignoring email errors if critical action succeeded
        return { success: false, error };
    }
}
