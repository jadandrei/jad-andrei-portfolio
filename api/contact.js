/**
 * Vercel Serverless Function for POST /api/contact
 *
 * Optional environment variables in Vercel Project Settings:
 * - RESEND_API_KEY: Your Resend API key (https://resend.com)
 * - CONTACT_TO_EMAIL: Your personal email address to receive submissions
 * - CONTACT_FROM_EMAIL: Verified sender (defaults to "Portfolio <onboarding@resend.dev>")
 */
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { name, email, subject, message } = req.body || {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.includes("@") ||
    !subject.trim() ||
    message.trim().length < 10
  ) {
    return res.status(400).json({ error: "Please fill out all fields with valid details." });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

  if (resendApiKey && toEmail) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email.trim(),
          subject: `[Portfolio] ${subject.trim()}`,
          text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
        })
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error("Resend error:", errText);
        return res.status(502).json({ error: "Email delivery service returned an error." });
      }
    } catch (err) {
      console.error("Email send failed:", err);
      return res.status(500).json({ error: "Failed to forward your message." });
    }
  } else {
    // Runs cleanly even before Resend env vars are configured
    console.log("Contact submission received:", {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim()
    });
  }

  return res.status(200).json({
    ok: true,
    message: "Message received! Thank you for reaching out."
  });
}
