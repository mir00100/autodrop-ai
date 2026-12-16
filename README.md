# AutoDrop AI v0.1

A bilingual (Dari/English) mobile-first prototype dashboard.

## Files
- `index.html`: self-contained dashboard.

## Current capabilities
- Product proposal list saved in the current browser using localStorage.
- Local demo approval/rejection buttons.
- Profit calculator.
- Store settings saved on the current device.
- Dari/English interface toggle.

## Important limitations
This is a front-end prototype only. It does NOT connect to an AI model, supplier, payment provider, customer orders, or cloud database. Data saved in localStorage remains on the same browser/device and may be lost if browser data is cleared.
No real purchase, product publishing, payment, or shipping is triggered by approval buttons.

## Security
Never put API keys, passwords, OTPs, PINs, payment credentials, or customer personal data in this repository or browser JavaScript. Real integrations must use a protected server-side backend, authentication, audit logs, and explicit owner approval.

## Hosting
GitHub is used to store source code. Do not use GitHub Pages as free hosting for a commercial SaaS/e-commerce service; check GitHub's current Pages restrictions. For a prototype deployment, consider Cloudflare Pages/Workers and review current plan limits and terms before publishing.
