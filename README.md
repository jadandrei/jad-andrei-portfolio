# Jad Andrei G. Agsamosam — Web Portfolio

A black-and-purple minimal portfolio built with plain HTML, CSS, Vanilla JS, and a Vercel Serverless Function (`/api/contact`) for the contact form.

## Deploying to Vercel

1. Push this folder (`web-portfolio`) to a GitHub repository.
2. Import the repository in [Vercel](https://vercel.com/new) (no build command or framework preset needed).
3. To receive contact form submissions in your inbox, add these **Environment Variables** in Vercel Project Settings:
   - `RESEND_API_KEY` — Free API key from [Resend](https://resend.com)
   - `CONTACT_TO_EMAIL` — Your email address

> Note: Without `RESEND_API_KEY`, `/api/contact` still validates and logs submissions in Vercel Function logs without failing.
