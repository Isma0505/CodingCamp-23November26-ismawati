# Implementation Plan: Expense & Budget Visualizer

## Overview

The app is a self-contained, client-side single-page application with no build tools. Implementation
proceeds in three files — `index.html`, `css/style.css`, and `js/script.js` — wired together at
page load. Each file is built sequentially so that the HTML DOM structure is available before CSS
layout is applied, and both are in place before JavaScript begins querying the DOM.

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - Create `index.html` at the workspace root with the full static DOM structure.
  - Add `<header>` with `#theme-toggle` button and app title.
  - Add `.balance-card` section containing `#total-balance`, `#spending-limit` input, and `#limit-warning` paragraph.
  - Add `.form-card` section containing `#transaction-form` with `#item-name`, `#item-amount`, `#item-category` select (Food / Transport / Fun options), `#form-error` paragraph, and the submit button.
  - Add `.list-card` section containing `#sort-by` dropdown and `#transaction-list` `<ul>` with the `#empty-msg` list item.
  - Add `.chart-card` section containing the `#spending-chart` `<canvas>` element.
  - Load Chart.js 4.4.0 from CDN before the closing `</head>`, then link `css/style.css` and `js/script.js`.
  - _Requirements: 1.1, 2.1, 2.2, 2.3, 4.1, 6.1, 7.1, 8.1_

- [x] 2. Build the CSS stylesheet (`css/style.css`)
  - [x] 2.1 Define CSS custom properties and dark-mode overrides
    - Declare `:root` with variables for background, surface, primary, danger, text, border, warning, shadow, radius, and all three category colours.
    - Declare `body.dark` overrides for every variable so dark mode is a single class toggle.
    - _Requirements: 8.2, 8.3, 8.4, 8.5_
  - [x] 2.2 Style the base, header, and layout
    - Apply a CSS reset (`box-sizing`, margin/padding zero).
    - Style `body` with font stack, background, color, and a smooth `transition` for theme switching.
    - Style `.app-header` as a sticky flex row with primary background.
    - Style `.btn-icon` for the theme toggle.
    - Style `.container` as a max-width-600px centered column with 16 px gap.
    - Style `.card` with surface background, border-radius, shadow, and border.
    - _Requirements: 9.1, 9.2, 9.3_
  - [x] 2.3 Style the balance card, form, and validation feedback
    - Style `.balance-amount` at large font size with primary color.
    - Add `.balance-amount.over-limit` rule that switches color to danger.
    - Style `.limit-row`, `.limit-input`, and `.limit-warning` banner.
    - Style `.form-group` label and inputs with focus outline.
    - Style `.form-error` text in danger color.
    - Style `.btn-primary` full-width submit button with hover and active states.
    - Add `.hidden { display: none !important; }` utility class.
    - _Requirements: 3.1, 6.3, 6.4, 6.5, 1.4_
  - [x] 2.4 Style the transaction list and category badges
    - Style `.transaction-list` with `max-height: 280px` and `overflow-y: auto` for independent scrolling.
    - Style `.transaction-item` as a flex row (name/badge column, amount, delete button).
    - Style `.category-badge` with rounded pill shape and three `.badge-Food`, `.badge-Transport`, `.badge-Fun` colour rules using CSS variables.
    - Style `.btn-delete` with outlined danger appearance and filled hover state.
    - Style `.empty-msg` centered muted text.
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 9.4_
  - [x] 2.5 Add responsive breakpoint
    - Add `@media (min-width: 640px)` block that increases `.container` padding and `.balance-amount` font size.
    - _Requirements: 9.2_

- [x] 3. Implement Local Storage helpers (`js/script.js` — section 2)
  - Declare the `transactions` array and `spendingChart` variable as module-level state (section 1).
  - Write `saveTransactions()` — `JSON.stringify` the array into `localStorage`.
  - Write `loadTransactions()` — parse from `localStorage`, default to `[]`.
  - Write `saveLimit(value)` and `loadLimit()` for the spending-limit string.
  - Write `saveTheme(theme)` and `loadTheme()`, defaulting to `'light'`.
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 4. Implement the theme toggle (section 3)
  - Write `applyTheme(theme)` — adds/removes `dark` class on `document.body` and updates `#theme-toggle` emoji (🌙 / ☀️).
  - Attach a `click` listener on `#theme-toggle` that reads the current class, computes the new theme, calls `applyTheme`, and calls `saveTheme`.
  - _Requirements: 8.2, 8.3, 8.4, 8.5_

- [x] 5. Implement balance display and spending-limit check (section 4)
  - Write `updateBalance()` — reduce `transactions` to a sum, write `'$' + sum.toFixed(2)` to `#total-balance`.
  - Within `updateBalance`, compare the sum against `parseFloat(limitInput.value)`; show/hide `#limit-warning` and toggle `.over-limit` class on `#total-balance` accordingly.
  - Attach an `input` event listener on `#spending-limit` that calls `saveLimit` and `updateBalance`.
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 6. Implement the pie chart (section 5)
  - Write `getCategoryTotals()` — reduce `transactions` into `{ Food: 0, Transport: 0, Fun: 0 }`.
  - Write `updateChart()` — if `spendingChart` already exists update its dataset and call `.update()`; otherwise create a new `Chart` with `type: 'pie'`, legend at `position: 'bottom'`, and a tooltip callback that formats the value as `' $X.XX'`.
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 7. Implement the transaction list and sort (section 6)
  - Write `getSortedTransactions()` — slices `transactions`, then sorts by `amount` ascending, `amount` descending, `category` lexicographic, or returns insertion order for `'none'`.
  - Write `renderList()` — removes all `.transaction-item` elements, toggles `#empty-msg` visibility, then appends a new `<li class="transaction-item">` for each item in `getSortedTransactions()`. Each `<li>` contains the name (via `escapeHtml`), the amount formatted to two decimal places, a `.category-badge` element, and a `.btn-delete` button.
  - Write `deleteTransaction(id)` — filters the array, calls `saveTransactions`, then calls `renderList`, `updateBalance`, and `updateChart`.
  - Attach a `click` listener on `#transaction-list` using event delegation to detect `.btn-delete` clicks and call `deleteTransaction`.
  - Attach a `change` listener on `#sort-by` that calls `renderList`.
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 7.1, 7.2, 7.3, 7.4_

- [x] 8. Checkpoint — ensure list, balance, and chart compose correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement the form submission handler and XSS helper (section 7 & 8)
  - Write `escapeHtml(str)` — replaces `&`, `<`, `>`, and `"` with their HTML entity equivalents.
  - Attach a `submit` listener on `#transaction-form` that prevents default, reads and validates all three fields, shows/hides `#form-error`, builds the transaction object with `Date.now().toString()` as id, pushes it to `transactions`, calls `saveTransactions`, then calls `renderList`, `updateBalance`, `updateChart`, and resets the form.
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 10. Implement the `init` function and wire everything on page load (section 9)
  - Write `init()` — calls `loadTransactions`, reads and restores the saved limit to `#spending-limit`, calls `applyTheme(loadTheme())`, then calls `renderList`, `updateBalance`, and `updateChart`.
  - Invoke `init()` at the bottom of `script.js` so it runs after the DOM is ready.
  - _Requirements: 5.2, 5.4, 5.6_

- [x] 11. Final checkpoint — full end-to-end verification
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Property tests use [fast-check](https://github.com/dubzzz/fast-check) with a minimum of 100 iterations per property.
- Each property test should carry a comment: `// Feature: expense-budget-visualizer, Property N: <title>`.
- Because the app runs directly in a browser, property and unit tests require a DOM simulator such as jsdom (via Jest) to exercise `script.js` outside a real browser.
- All tasks are marked completed — the application was fully implemented before this task document was created.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3", "2.4"] },
    { "id": 4, "tasks": ["2.5"] },
    { "id": 5, "tasks": ["3.1"] },
    { "id": 6, "tasks": ["4.1"] },
    { "id": 7, "tasks": ["5.1", "5.2"] },
    { "id": 8, "tasks": ["6.1"] },
    { "id": 9, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 10, "tasks": ["8"] },
    { "id": 11, "tasks": ["9.1", "9.2", "9.3", "9.4"] },
    { "id": 12, "tasks": ["10"] },
    { "id": 13, "tasks": ["11"] }
  ]
}
```
