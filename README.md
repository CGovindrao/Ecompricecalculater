# 🧵 ClothProfit Calculator

> Pricing tool for Meesho, Amazon & Flipkart clothing sellers in India

---

## 📁 Project Structure

```
clothprofit/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx          ← Main calculator component
│   ├── main.jsx         ← React entry point
│   └── index.css        ← Global styles + Tailwind
├── index.html           ← HTML shell
├── vite.config.js       ← Vite config
├── tailwind.config.js   ← Tailwind config
├── postcss.config.js    ← PostCSS config
├── vercel.json          ← Vercel deployment config
├── netlify.toml         ← Netlify deployment config
└── package.json         ← Dependencies
```

---

## 🚀 Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open in browser
http://localhost:5173
```

---

## 📦 Build for Production

```bash
npm run build
# Output goes to /dist folder
```

---

## ☁️ One-Click Deploy

### Deploy to Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push this folder to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your GitHub repo
4. Framework: **Vite** (auto-detected)
5. Click **Deploy** — done in ~30 seconds ✅

### Deploy to Netlify
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

1. Push this folder to GitHub
2. Go to [netlify.com](https://netlify.com) → Add new site
3. Connect GitHub repo
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Click **Deploy** ✅

---

## ✨ Features

- ✅ Live calculations (no submit button needed)
- ✅ Platform: Meesho, Amazon, Flipkart
- ✅ Auto shipping by weight (₹50–₹200)
- ✅ GST selector (0%, 5%, 12%, 18%)
- ✅ Return loss selector (5%–20%)
- ✅ Cost structure breakdown bars
- ✅ Profit margin meter (color-coded)
- ✅ Suggested price ranges per platform
- ✅ Copy breakdown to clipboard
- ✅ Download result as PNG
- ✅ Mobile-first responsive design
- ✅ Dark gold UI with animated elements

---

## 🧮 Formula

```
Selling Price = 
  Product Cost
  + Packaging
  + Ads & Misc
  + Shipping
  + GST on base cost
  + Profit Margin
  + Return Loss %
  + Marketplace Fee %
```

---

## 📱 Mobile Browser Support

Works on all modern mobile browsers:
- Chrome for Android ✅
- Safari iOS ✅
- Samsung Internet ✅
- Firefox Mobile ✅

---

Built with React 18 + Vite + Tailwind CSS
