# walkingpadcalculator.com

A dynamic walking pad weight loss calculator with affiliate monetisation.

## Live site
https://walkingpadcalculator.com

## Tech stack
- Single-page static HTML/CSS/JS — no framework, no build step
- Deployed on Vercel via GitHub (auto-deploys on push to `main`)

## Project structure
```
/
├── public/
│   └── index.html        ← The entire site lives here
├── vercel.json           ← Vercel deployment config
└── README.md
```

## Key features
- Live BMR/TDEE calculator with sliders (no form submit)
- Gender + units toggle (imperial/metric)
- Weekly activity planner (walk / run / rest per day)
- 52-week weight loss timeline chart (canvas)
- Red zone warning (deficit > 1,000 kcal/day)
- Goal date calculator
- Scenario comparison table
- PDF download via window.print()
- Walking pad affiliate section (Amazon Associates)
- Full SEO: meta tags, canonical, WebApplication + FAQPage schema

## Affiliate links
Replace the placeholder `amzn.to/yourlink1/2/3` in index.html with real
Amazon Associates links once approved.

## DNS
- A record @ → 216.198.79.1 (Vercel)
- CNAME www → cname.vercel-dns.com

## To deploy
Just push to main — Vercel picks it up automatically.
```bash
git add .
git commit -m "your message"
git push
```
