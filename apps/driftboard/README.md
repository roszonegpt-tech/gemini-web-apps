# Driftboard — Landing Page

A static, original landing page for a fictional "AI agent canvas" desktop app.
Its layout and feel are modeled on appmorphy.com, but the name, logo and copy are new.

## Run
Open `index.html` in a browser. There's no build step and no server, and it works offline (only the Google Fonts load from the web).

## Features
- Promo bar you can close, a sticky nav, and a mobile burger menu
- Hero with OS detection on the download button
- **Interactive canvas demo**: drag the agent cards, drag the background to pan, and watch the simulated agent logs and timers
- Scrolling reviews strip, numbered feature grid and 3-step "how it works"
- Pricing with a monthly/yearly toggle
- Testimonial wall with "Read more", an FAQ accordion, a closing CTA and a footer

## Structure
```
driftboard/
├─ index.html          # Page markup
├─ .nojekyll           # GitHub Pages: skip Jekyll
├─ assets/css/style.css
├─ assets/js/main.js   # All content (features, reviews, FAQ, cards) is data at the top
├─ assets/images/
└─ notes/
```

## Editing content
Change the `CARDS`, `FEATURES`, `REVIEWS` and `FAQ` arrays at the top of `assets/js/main.js`.
Colors and fonts are CSS variables in `:root` in `style.css`.

## Deploy
It's GitHub Pages compatible and every path is relative. With Pages served from the repo root, it's at `/apps/driftboard/`.
