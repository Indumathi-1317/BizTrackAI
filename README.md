# BizTrack AI — Daily Sales & Expense Dashboard

A polished, responsive Vite React dashboard for small business owners to understand sales, expenses, profit, inventory, and customer trends.

## Features

- Revenue, expenses, net profit, and order KPI cards
- Monthly revenue and profit visualization
- Product inventory with selling prices, on-hand quantities, and reorder levels
- Product editing and deletion controls
- Itemized printable bills with automatic stock deductions
- Restock order drafts when inventory reaches its reorder level; confirm placement before marking them ordered
- Restock confirmation includes the supplier total amount and automatically records it as an expense
- Interactive AI insight chat with suggested questions
- Excel/CSV upload interface
- SQL connection setup interface
- Weekly PDF and email summary controls
- Responsive desktop and mobile navigation

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

Application code, styles, images, and generated production files are kept in the repository root. The build restores `index.html` from `index.template.html` before running. GitHub Pages stages and deploys only the generated site files.

## GitHub Pages deployment

In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**. Each push to `main` then builds and deploys the site through the `Deploy BizTrack AI to GitHub Pages` workflow.

## Vercel deployment

Import this GitHub repository in Vercel. The included `vercel.json` builds a production site into `dist`, with automatic deployments for pushes to the connected branch.

Products, bills, expenses, and restock drafts are saved locally in the browser. Supplier orders are not sent automatically; mark a draft as ordered after placing it with the supplier.
