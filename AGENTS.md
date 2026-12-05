# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

## Sarthak Library (static site)
- Static HTML/CSS/JS site in the repo root; no build step. Preview with a static server on $PORT.
- `styles.css` is the single design system: 8-step type scale (--fs-xs..--fs-4xl), 4 radii (--r-sm/md/card/pill), 2 button tones + `.btn.sm`, `.icon-btn`, `.on-dark` wrapper for dark panels. Add new UI through these tokens, never new one-off sizes/colours.
- Plans: one full day shift, 8:00 AM–8:00 PM, ₹500/month (₹400 opening offer, first 20). Plan data lives in `booking.js` (`plans`) and `plans.html`; admin/portal still use legacy Shift 1/2 keys for old bookings.
- Uploaded `uploads/Sarthak-Library-v8.zip` is corrupt; source was restored from the public GitHub repo.
