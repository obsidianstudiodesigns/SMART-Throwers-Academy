# SMART Throwers Academy

Website for SMART Throwers Academy, a shot put and discus academy coaching beginners to elite and para athletes in Gauteng and North West.

Live: https://obsidianstudiodesigns.github.io/SMART-Throwers-Academy/

## What's on the site

- `index.html`: sunset throwing-circle hero, the 2026 season in medals (34 provincial athletes, 55 provincial, 22 national and 4 international medals, 8 PBs at SA Sub Youth Champs), shot put and discus, how a Power Hour works, who the academy coaches, an interactive throwing-sector chart of the 2026 ASA Sub Youth Championship marks, Pre-Season Power Hour prices and venues, a photo reel, school and club clinics, and the booking form
- Booking: no backend. The form writes a WhatsApp message to 084 437 8541 (`WHATSAPP` at the top of `assets/js/main.js`). Nothing is sent until the visitor presses send in WhatsApp.
- `privacy.html` (POPIA, including children, health information for para athletes, and photos/video), `terms.html` (bookings, payment, cancellations, throwing safety, CPA), `404.html`
- SEO and sharing: canonical URLs, Open Graph and Twitter tags with `og-image.jpg` (1200 x 630) for WhatsApp and Facebook previews, SportsOrganization JSON-LD, `sitemap.xml`, `robots.txt`, favicon set and web manifest

## Content sources

- Facebook page (https://www.facebook.com/smartthrowers/): intro, phone numbers, email, the Pre-Season Power Hour flyer (prices, dates, venues, what a session includes), season summary post, ASA Sub Youth results post, clinic, Evan Louca, Michelle Barnard and Yané van der Merwe posts
- Logo: cut from the academy's own flyer artwork, with a light version for dark backgrounds
- Real photos from the Facebook page throughout
- Generated photoreal images (Figma AI): the hero (desktop and mobile versions) and the coach-with-tablet video analysis photo

## To confirm with the academy before promoting the site

- **Power Hour dates.** The newest flyer says 13 November to 28 December 2026; an older one said to 4 January 2027. The site uses 28 December. Update or swap the section for year-round coaching once the drive ends.
- **Teammate pricing.** Shown exactly as on the flyer: "Add a teammate @ R350 for 1 session or R3400 for 4 sessions".
- **Coach's name and bio.** Not stated on Facebook, so the site doesn't name the head coach. Adding a short coach profile with a photo would help a lot.
- **Athlete names and photos.** Names, results and photos are the ones the academy already posted publicly. Confirm parents are happy for them to appear on the website too.
- **Yané van der Merwe.** The post says "2027 Commonwealth Games F44 discus finalist"; the site leaves the year out.
- **Para athletes tile photo** shows an athlete in national kit with the coach; swap it if it isn't a para athlete.
- **Payment method and cancellation policy** in `terms.html` are sensible defaults (24 hours' notice). Adjust to how the academy works.
- No reviews or testimonials yet. Add real ones when available.

## Tools

- `tools/make-assets.py`: builds web images, the transparent logo, favicons and app icons from `research/` (local only, not committed)
- `tools/sync-dims.py`: writes real width/height onto every `<img>` in a page
- `tools/og.html`: render with headless Chrome to make `og-image.jpg` (needs the local server running)

## Local preview

```bash
python -m http.server 5194
```

## Deploying

GitHub Pages serves the `main` branch root. Commit and push to `main`.

Website designed by [Obsidian Studio Designs](https://obsidianstudiodesigns.co.za/).
