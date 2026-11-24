# Beneficial Backyards — marketing site

Static multi-page site for **Beneficial Backyards** (`beneficialbackyards.co.nz`), a New Zealand landscaping business.

Contact: [info@beneficialbackyards.co.nz](mailto:info@beneficialbackyards.co.nz)

## Categories (redesign)

1. Corten steel garden sculptures (main focus)
2. Garden maintenance
3. Landscaping & Excavation (`landscaping-excavation.html`; display name lives in `LANDSCAPE_NAME` in the build script)
4. Backyard supplies

Project photos live in `images/projects/`. They are web-sized (≤1600px, ~250 KB) with EXIF/GPS stripped, and got gentle, uniform tweaks: ±2% white balance, a slight shadow lift on darker shots, +4% contrast and light sharpening.

The before/after slider (`.ba`, in `js/main.js`) works with mouse, touch (horizontal drag; vertical swipes still scroll the page) and keyboard (arrow keys, Shift for bigger steps, Home/End).

## Preview locally

No build step. Open the home page in a browser:

- Double-click `index.html`, or
- From this folder: `python3 -m http.server 8080` then visit `http://localhost:8080/`

Pages: `index.html`, `sculptures.html`, `garden-maintenance.html`, `backyard-supplies.html`, `about.html`, `contact.html` (`services.html` redirects to `sculptures.html` so old links keep working).

Photo placeholders use `<div class="ph">Photo coming</div>`; swap each for an `<img>` when photos arrive.

## Hosting (planned)

Intended for **GitHub Pages** (or any static host):

1. Push this folder to a GitHub repository.
2. Enable Pages (deploy from `main` / root, or `/docs` if you nest the site).
3. Point the custom domain `beneficialbackyards.co.nz` at Pages when ready.

## Contact form

v1 uses `action="mailto:info@beneficialbackyards.co.nz"` so enquiries open the visitor’s email client. A HTML comment on `contact.html` notes how to switch to a free form backend (e.g. Formspree) later.

## Stack

- Plain HTML5, CSS (`css/styles.css`), minimal JS for mobile nav (`js/main.js`)
- Free Google Fonts (Fraunces + Source Sans 3); system-font fallbacks
- Original SVG favicon / illustrations (no stock photos)

## Licence

Site code and original SVG graphics in this folder are free to use for Beneficial Backyards. Google Fonts remain under their own licences.

## Forms (FormSubmit)

The sculpture order form (`sculptures.html#enquire`) and the contact form post to FormSubmit (free, no account) and land in info@beneficialbackyards.co.nz.

- **One-time activation:** the first submission from the live site sends an "Activate Form" email to info@. Click the link in it once; until then submissions aren't delivered.
- Gallery and home buttons link to `sculptures.html?piece=<slug>#enquire`, which preselects the sculpture.
- With no photo attached the form sends in the background and shows an inline thanks. With a photo, it does a normal upload and FormSubmit redirects to `thank-you.html`. The AJAX endpoint can't carry files.
- Spam protection uses the `_honey` honeypot. The captcha is turned off for a smoother experience.

## Quote terms

The enquiry forms have no terms checkbox, so first contact stays easy. Customers accept the terms after they get a quote, on `accept-quote.html`. That page is noindex, isn't in the nav, and is linked from the bottom of `terms.html`.

- It has a required "I agree to Beneficial Backyards' Ts & Cs" checkbox, which JavaScript also checks.
- The email arrives with the subject "Quote accepted - Beneficial Backyards" and includes Terms agreed, Terms version, Terms summary, and Terms accepted at (NZ time).
- Personalised links prefill the form: `https://beneficialbackyards.co.nz/accept-quote.html?ref=Q-1042&amount=%241%2C250` (URL-encode spaces as %20, `$` as %24 and `,` as %2C).

The wording and version (`TERMS_TEXT`, `TERMS_VERSION`) live in the build script. `terms.html` is DRAFT wording and should be checked before relying on it.
