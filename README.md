# KRIMBOCH Tools — IMAP Email Extraction

A Vercel-ready web app for extracting email content, with **CSS + Markup** as the primary mode.

## Features

- IMAP connection using email, app password, host, port and TLS settings.
- Select an IMAP mailbox/folder (for example `INBOX`).
- Newest-first extraction, start position and limit (up to 50).
- Optional subject and sender filters.
- CSS + Markup: returns the parsed full HTML body, retaining embedded `<style>` blocks and HTML markup.
- CSS Only (Clean), Newsletter Original, Headers Only, Body Only, Received Only, TXT with links, and Plain TXT.
- Copy, download, whitespace compression, title-case and clear controls.
- Credentials are submitted only when you test/extract. This app does not save them in a database or browser storage.

## Deploy to Vercel

1. Create a GitHub repository and upload the contents of this folder.
2. Import that repository in Vercel.
3. Keep the default project settings. Vercel detects the Node.js function in `/api`.
4. Deploy. Open the generated HTTPS URL.
5. Enter your mailbox's IMAP details and click **Test connection**.

No local Python, Node.js, or desktop installation is required to use the deployed website.

## IMAP settings

Examples (verify with your provider because account settings can vary):

| Provider | IMAP host | Port | Security |
|---|---|---:|---|
| Gmail | `imap.gmail.com` | 993 | SSL/TLS |
| Yahoo | `imap.mail.yahoo.com` | 993 | SSL/TLS |
| Outlook.com | `outlook.office365.com` | 993 | SSL/TLS |

Use an app password if the provider requires one. Some Microsoft 365 work/school accounts disable IMAP or require OAuth; an app password alone may not work.

## Important deployment and security notes

- Use the deployed HTTPS URL only. Do not enter mailbox credentials on an untrusted copy of this app.
- The API disables IMAP protocol logging and does not persist the password. The browser keeps the password only in the current page until you clear/close it.
- Vercel function execution limits and the mailbox provider's IMAP policies apply. For large mailboxes, extract smaller batches (10–20 messages).
- The `secure` toggle is intended for providers that explicitly document a non-implicit-TLS IMAP configuration. Prefer SSL/TLS on port 993.
- This starter uses username/password IMAP authentication. Providers that require OAuth-only authentication need an OAuth implementation instead.
- The **CSS + Markup** mode extracts the HTML body parsed from each message. It retains embedded `<style>` blocks and markup present in the parsed HTML body; it does not download remote CSS files referenced by `<link>` tags or remote images.
- "Add extracted links list" appends unique anchor URLs as HTML comments after each extracted HTML message.

## Local development (optional)

You do not need this to use the deployed app. If you want to run it locally for development:

```bash
npm install
npx vercel dev
```
