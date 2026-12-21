import fetch from 'node-fetch';

/**
 * Brevo (formerly Sendinblue) Transactional Email Dispatcher
 */
export async function sendBrevoEmail({
  to,
  subject,
  htmlContent,
  textContent,
  senderEmail = process.env.BREVO_SENDER || process.env.BREVO_SENDER_EMAIL || 'godfrey.cs23@krct.ac.in',
  senderName = process.env.BREVO_SENDER_NAME || 'TheOrionGD',
}) {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    console.log(`[BREVO-SANDBOX] (No API key) Dispatching email to: ${to} | Subject: "${subject}"`);
    return {
      success: true,
      sandbox: true,
      messageId: `sandbox_${Date.now()}`,
    };
  }

  try {
    const payload = {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: htmlContent || `<p>${textContent || subject}</p>`,
      ...(textContent ? { textContent } : {}),
    };

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `Brevo API error (${response.status})`);
    }

    return {
      success: true,
      messageId: data.messageId,
    };
  } catch (error) {
    console.error(`[BREVO-ERROR] Failed to send email to ${to}:`, error.message);
    return {
      success: false,
      error: error.message,
    };
  }
}

export default {
  sendBrevoEmail,
};
