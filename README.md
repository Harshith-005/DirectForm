# DirectForm

**Forms for static websites.**

DirectForm lets you add working contact forms to any static website in under **5 minutes** — no backend code, no servers, no hassle.

Just point your HTML form to a DirectForm endpoint and submissions are automatically stored, emailed to you, and visible in a clean dashboard.

---

## Example

This is all you need to make a form work:

```html
<form action="https://directform.vercel.app/f/YOUR_FORM_ID" method="POST">
  <input type="email" name="email" placeholder="Your email" required />
  <textarea name="message" placeholder="Your message" required></textarea>
  <button type="submit">Send</button>
</form>
```

No JavaScript required.

---

## Features

* ⚡ **One-line HTML integration**
  Just change your form `action`.

* 📩 **Email notifications**
  Receive an email for every submission.

* 🛡 **Spam protection**
  Built-in bot protection.

* 📊 **Submission dashboard**
  View and manage all form submissions.

* 📁 **CSV export**
  Download submissions anytime.

* 🌐 **Works everywhere**
  Compatible with any static site.

---

## Tech Stack

DirectForm is built using modern developer tools:

* **Next.js** – Full-stack React framework
* **Supabase** – Database and authentication
* **Resend** – Email delivery
* **Upstash Redis** – Rate limiting
* **Cloudflare Turnstile** – Spam protection
* **Tailwind CSS + shadcn/ui** – UI components
* **TypeScript** – Type safety

---

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Harshith-005/directform
cd directform
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open:

```
http://localhost:3030
```

---

## Project Structure

```
src
 ├─ app
 │   ├─ (auth)
 │   │   ├─ login
 │   │   └─ signup
 │   ├─ (dashboard)
 │   │   ├─ dashboard
 │   │   ├─ forms
 │   │   └─ settings
 │   ├─ api
 │   └─ page.tsx
 │
 ├─ components
 │   ├─ dashboard
 │   └─ landing
 │
 ├─ lib
 │   ├─ supabase
 │   ├─ resend
 │   └─ redis
 │
 └─ types
```

---

## Roadmap

Planned improvements:

* Webhooks for integrations
* File upload support
* Form analytics
* OAuth login
* Paid plans

---

## License

MIT License

---


