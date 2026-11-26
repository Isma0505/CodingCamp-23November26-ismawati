# 💸 Expense & Budget Visualizer

A mobile-friendly web app to track daily spending. Built as a beginner bootcamp project using plain HTML, CSS, and Vanilla JavaScript — no frameworks, no backend, no installation needed.

---

## 🚀 How to Run

1. Download or clone this repository
2. Open `index.html` directly in your browser (Chrome, Firefox, Edge, or Safari)
3. That's it — no install, no server required

---

## ✨ Features

### Core (MVP)
- **Add transactions** — Enter an item name, amount, and category (Food, Transport, Fun)
- **Transaction list** — Scrollable list with name, amount, category badge, and a delete button per item
- **Total balance** — Auto-updates every time you add or delete a transaction
- **Pie chart** — Visual breakdown of spending by category, powered by Chart.js

### Optional
- **Dark / Light mode** — Toggle with the 🌙 button in the header; preference is remembered
- **Sort transactions** — Sort by amount (low→high or high→low) or category A–Z
- **Spending limit** — Set a limit; the balance turns red and a warning appears when exceeded

### Data Persistence
All data (transactions, spending limit, theme preference) is saved in **browser Local Storage** — your data stays even after refreshing the page.

---

## 🗂️ Project Structure

```
/
├── index.html        ← App structure and layout
├── css/
│   └── style.css     ← All styles (light/dark mode, responsive layout)
├── js/
│   └── script.js     ← All app logic (form, list, chart, storage)
└── README.md
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling and responsive layout |
| Vanilla JavaScript | App logic and DOM manipulation |
| [Chart.js 4.4](https://www.chartjs.org/) | Pie chart (loaded via CDN) |
| Local Storage API | Client-side data persistence |

---

## 📱 Browser Support

Works in all modern browsers:
- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari

---

## 📸 Screenshots

> Open `index.html` in your browser to see the app in action.

---

## 👩‍💻 Author

Created by Ismawati - November 2026