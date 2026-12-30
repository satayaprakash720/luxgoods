# LuxGoods — Modern Furniture & Home Decor Store

A responsive, multi-page furniture shop website built with HTML, CSS and vanilla JavaScript (no build step required).

**Designed &amp; developed by Satya Prakash.**

## Live Demo

**https://satayaprakash720.github.io/luxgoods/**

## Features

- **Home** — hero banner, deals, best-selling products, animated sections
- **Products** — all 30 products with live search filter
- **Categories** — Sofa (6), Chair (6), Lamp (12), Table (6)
- **About Us** — company story and values
- **Login / Register** — account creation + demo account, stored in browser `localStorage`
- **Cart / Invoice** — quantity controls, remove item, invoice number, live totals
- **Checkout** — delivery details, delivery fee calculation (MMK), Cash on Delivery / KPay / WavePay, order confirmation
- **Responsive design** — mobile menu, tablet and desktop layouts
- **Animations** — GSAP + ScrollTrigger (gracefully skipped when reduced motion is enabled)

## Pages

| File | Description |
| --- | --- |
| `index.html` | Home page |
| `product.html` | All products |
| `sofa.html` | Sofa category |
| `chair.html` | Chair category |
| `lamp.html` | Lamp category |
| `table.html` | Table category |
| `About_us.html` | About us |
| `login.html` | Login |
| `register.html` | Register |
| `order_view.html` | Shopping cart / invoice |
| `payment.html` | Checkout / payment |

## Project Structure

```
funiture/
├── index.html
├── product.html
├── sofa.html
├── chair.html
├── lamp.html
├── table.html
├── About_us.html
├── login.html
├── register.html
├── order_view.html
├── payment.html
├── index.css                     # shared styles
├── order.css                     # cart page styles
├── payment.css                   # checkout page styles
├── style_for_login_register.css  # auth page styles
├── main.js                       # shared JS (nav, cart, auth, search, animations)
└── assets/                       # logo, product and banner images
```

## Demo Account

| Field | Value |
| --- | --- |
| Email | `abc@gmail.com` |
| Password | `pwd123321` |

You can also register a new account from `register.html` (username, password and email) and log in with your email + password.

## Notes

- All prices are in Myanmar Kyats (`Ks`). Catalog prices were converted from USD at **Ks 3,500 per $1**, and delivery fees are Ks 17,500 / 35,000 / 87,500.
- Everything runs with plain static files — open `index.html` directly or serve the folder with any static server.
- Login and cart data are stored in the browser's `localStorage` (demo only, not secure for real production use).
- Fonts and icons are loaded from CDNs (Google Fonts, Font Awesome, Remix Icon, GSAP), so an internet connection is needed for those assets on first load.

## Author

**Satya Prakash**

- GitHub: [@satayaprakash720](https://github.com/satayaprakash720)
- Telegram: [@Harry_6600](https://t.me/Harry_6600)
