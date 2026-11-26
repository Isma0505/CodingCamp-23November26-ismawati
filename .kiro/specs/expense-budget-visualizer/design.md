# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a self-contained, client-side single-page application. It runs directly in a browser with no build step, no package manager, and no server. All logic is written in vanilla JavaScript (ES5-compatible); styling uses plain CSS; markup is static HTML. Data persists exclusively through the browser's `localStorage` API.

The application lets users record spending transactions, view a running total compared against an optional budget limit, see per-category spending as a pie chart, sort the transaction history, and toggle between light and dark color themes — all without leaving or reloading the page.

---

## Architecture

### Technology Stack

| Layer | Technology | Delivery |
|---|---|---|
| Markup | HTML5 | Static file (`index.html`) |
| Styling | CSS3 with custom properties | Static file (`css/style.css`) |
| Logic | Vanilla JavaScript (ES5+) | Static file (`js/script.js`) |
| Chart | Chart.js 4.4.0 | CDN (`jsdelivr.net`) |
| Persistence | Browser `localStorage` | Built-in browser API |

No frameworks, no transpilers, no bundlers. The app is opened directly in a browser as a local file or served from any static host.

### File Structure

```
/
├── index.html          # All HTML markup and DOM structure
├── css/
│   └── style.css       # All styles, CSS variables, light/dark theming
└── js/
    └── script.js       # All application logic, state, and event handlers
```

### Data Flow

Every user action follows the same pipeline:

```
User action
    │
    ▼
Update in-memory state (transactions array or theme/limit variable)
    │
    ▼
Persist to localStorage (saveTransactions / saveLimit / saveTheme)
    │
    ▼
Re-render all affected UI elements (renderList + updateBalance + updateChart)
```

No partial updates — every mutation triggers a full re-render of the relevant views from the authoritative in-memory state.

### Architecture Diagram

```mermaid
flowchart TD
    A[User Action] --> B{Action Type}
    B --> |Add Transaction| C[Validate Form]
    C --> |Valid| D[Push to transactions array]
    C --> |Invalid| E[Show form-error message]
    D --> F[saveTransactions to localStorage]
    B --> |Delete Transaction| G[Filter transactions array]
    G --> F
    B --> |Change Limit| H[saveLimit to localStorage]
    B --> |Toggle Theme| I[Toggle .dark on body]
    I --> J[saveTheme to localStorage]
    B --> |Change Sort| K[Re-render list only]
    F --> L[renderList]
    F --> M[updateBalance]
    F --> N[updateChart]
    H --> M
    K --> L

    subgraph Init
        O[loadTransactions] --> P[loadLimit]
        P --> Q[applyTheme / loadTheme]
        Q --> L
        Q --> M
        Q --> N
    end
```

---

## Components and Interfaces

### HTML DOM Structure

The page is divided into five semantic sections inside `<main class="container">`:

| Section | Key IDs | Purpose |
|---|---|---|
| `<header>` | `#theme-toggle` | App title and dark-mode toggle button |
| Balance card | `#total-balance`, `#spending-limit`, `#limit-warning` | Displays running total, limit input, over-budget banner |
| Form card | `#transaction-form`, `#item-name`, `#item-amount`, `#item-category`, `#form-error` | Input form for new transactions |
| List card | `#transaction-list`, `#empty-msg`, `#sort-by` | Scrollable transaction history with sort control |
| Chart card | `#spending-chart` | Canvas element for the Chart.js pie chart |

### JavaScript Module Structure

`script.js` is organized into numbered sections with clear comments. All variables and functions are global (no modules or IIFE), keeping the code accessible to beginners.

| Section | Contents |
|---|---|
| 1. State | `transactions` array, `spendingChart` instance |
| 2. localStorage helpers | `saveTransactions`, `loadTransactions`, `saveLimit`, `loadLimit`, `saveTheme`, `loadTheme` |
| 3. Theme toggle | `applyTheme`, click handler on `#theme-toggle` |
| 4. Total balance | `updateBalance`, input handler on `#spending-limit` |
| 5. Pie chart | `getCategoryTotals`, `updateChart` |
| 6. Transaction list | `renderList`, `getSortedTransactions`, `deleteTransaction`, click handler on `#transaction-list`, change handler on `#sort-by` |
| 7. Form + validation | Submit handler on `#transaction-form` |
| 8. XSS helper | `escapeHtml` |
| 9. Init | `init` called on page load |

### Key Function Signatures

```javascript
// Persistence
saveTransactions()                  // → void
loadTransactions()                  // → void (mutates global transactions)
saveLimit(value: string)            // → void
loadLimit()                         // → string ('' if not set)
saveTheme(theme: 'light' | 'dark') // → void
loadTheme()                         // → 'light' | 'dark'

// UI rendering
applyTheme(theme: 'light' | 'dark') // → void
updateBalance()                     // → void
getCategoryTotals()                 // → { Food: number, Transport: number, Fun: number }
updateChart()                       // → void
renderList()                        // → void
getSortedTransactions()             // → Transaction[]
deleteTransaction(id: string)       // → void
escapeHtml(str: string)             // → string

// Entry point
init()                              // → void
```

### Transaction Object Shape

```javascript
{
  id: string,       // Date.now().toString() — unique timestamp-based identifier
  name: string,     // User-entered item name (HTML-escaped before DOM insertion)
  amount: number,   // Positive float parsed from the amount input
  category: string  // 'Food' | 'Transport' | 'Fun'
}
```

### localStorage Keys

| Key | Type stored | Default when absent |
|---|---|---|
| `'transactions'` | JSON array of Transaction objects | `[]` |
| `'spendingLimit'` | Numeric string (e.g. `"500"`) | `''` |
| `'theme'` | `'light'` or `'dark'` | `'light'` |

---

## Data Models

### Transaction (runtime object)

```javascript
var transaction = {
  id:       "1700000000000",   // millisecond timestamp as string
  name:     "Coffee",          // trimmed, non-empty string
  amount:   4.50,              // positive number, parsed with parseFloat
  category: "Food"             // one of: 'Food', 'Transport', 'Fun'
};
```

Transactions are stored in an ordered array (`transactions`). Insertion order is the canonical order for the "None" sort option.

### Category Totals (derived)

`getCategoryTotals()` computes a plain object by reducing the `transactions` array:

```javascript
{ Food: 0, Transport: 0, Fun: 0 }  // then each transaction.amount added to its category key
```

This object is the sole data source for the pie chart.

### Spending Limit (runtime)

Stored as the raw string value of `#spending-limit`. Parsed to a float when compared against the total. Treated as "not set" if the parsed value is `NaN` or ≤ 0.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction addition grows the list

*For any* non-empty item name, positive numeric amount, and valid category, adding that transaction should increase the length of the `transactions` array by exactly 1 and the new transaction object should appear as the last inserted element.

**Validates: Requirements 1.2**

---

### Property 2: Invalid form input is rejected without side effects

*For any* combination of inputs that includes at least one invalid field (empty name, non-positive amount, or missing category), submitting the form should leave the `transactions` array unchanged and the `#form-error` element should not have the `hidden` class.

**Validates: Requirements 1.4**

---

### Property 3: Form fields clear after valid submission

*For any* valid transaction submission, all three form fields (`#item-name`, `#item-amount`, `#item-category`) should be empty or reset to their default state immediately after the transaction is added.

**Validates: Requirements 1.3**

---

### Property 4: Validation error hidden after subsequent valid submission

*For any* scenario in which an invalid submission has made `#form-error` visible, a subsequent valid submission should add the `hidden` class back to `#form-error`.

**Validates: Requirements 1.5**

---

### Property 5: Transaction list rows match transaction data

*For any* set of transactions rendered by `renderList`, each rendered list item should contain a text node matching the transaction's name, a text node matching the amount formatted to two decimal places with a `$` prefix, and an element with a class matching `badge-{category}` where `{category}` is the transaction's category.

**Validates: Requirements 2.1, 2.2**

---

### Property 6: Delete removes exactly one transaction and updates all totals

*For any* non-empty `transactions` array and any transaction `t` within it, calling `deleteTransaction(t.id)` should result in the array having exactly one fewer element, `t` not being present in the array, and the displayed total reflecting the sum of the remaining transactions.

**Validates: Requirements 2.5, 3.3**

---

### Property 7: Displayed total equals sum of all transaction amounts

*For any* `transactions` array (including the empty array), the text content of `#total-balance` after `updateBalance()` should equal `'$' + sum.toFixed(2)` where `sum` is the arithmetic sum of all `amount` values in the array.

**Validates: Requirements 3.1, 3.2, 3.4**

---

### Property 8: Category totals invariant

*For any* `transactions` array, `getCategoryTotals()` should return an object where each category key's value equals the sum of `amount` for all transactions whose `category` matches that key, and categories with no matching transactions return exactly `0`.

**Validates: Requirements 4.1, 4.2, 4.3**

---

### Property 9: Transaction persistence round-trip

*For any* `transactions` array, calling `saveTransactions()` followed by `loadTransactions()` should restore a `transactions` array that is structurally equal (same length, same `id`, `name`, `amount`, and `category` for each element in the same order).

**Validates: Requirements 5.1, 5.2**

---

### Property 10: Spending limit persistence round-trip

*For any* spending limit string value, calling `saveLimit(v)` followed by `loadLimit()` should return the same string `v`.

**Validates: Requirements 5.3, 5.4**

---

### Property 11: Theme persistence round-trip

*For any* theme value (`'light'` or `'dark'`), calling `saveTheme(t)` followed by `loadTheme()` should return `t`.

**Validates: Requirements 5.5, 5.6**

---

### Property 12: Budget warning state matches total vs. limit comparison

*For any* `transactions` array and any spending limit value, after calling `updateBalance()`: if the computed total exceeds a positive numeric limit, `#limit-warning` should not have the `hidden` class and `#total-balance` should have the `over-limit` class; otherwise both conditions should be false.

**Validates: Requirements 6.2, 6.3, 6.4, 6.5, 6.6**

---

### Property 13: Sort produces correctly ordered output

*For any* `transactions` array and any sort mode (`'none'`, `'amount-asc'`, `'amount-desc'`, `'category'`), `getSortedTransactions()` should return all transactions (same count, no additions or omissions) in the order specified by that sort mode — insertion order for `'none'`, ascending amount for `'amount-asc'`, descending amount for `'amount-desc'`, and lexicographic category for `'category'`.

**Validates: Requirements 7.2, 7.3, 7.4**

---

### Property 14: Theme toggle is an involution (round-trip)

*For any* initial theme state, calling the theme toggle handler twice (click → click) should return the app to its original theme state: `body` has the same presence or absence of the `dark` class, and `#theme-toggle` displays the same emoji as before.

**Validates: Requirements 8.4, 8.5**

---

## Error Handling

### Form Validation

Validation runs synchronously on submit before any state mutation. All three conditions are checked together:

- Item name: `name.trim()` must be non-empty
- Amount: `parseFloat(value)` must not be `NaN` and must be `> 0`
- Category: `select.value` must be non-empty string

If any condition fails, `#form-error` has its `hidden` class removed and the function returns early. No transaction is created, no localStorage write occurs, and no chart or total update fires.

On the next successful submit, `#form-error` has the `hidden` class restored before the transaction is processed.

### Spending Limit

The spending limit is treated as optional. Any value that parses to `NaN` or is `≤ 0` is treated as "no limit set" — the warning banner remains hidden and the total stays in its default color. This prevents spurious warnings when the field is cleared.

### localStorage Availability

No explicit error handling guards against `localStorage` being unavailable (e.g. private browsing in some browsers). `JSON.parse` on a `null` value is guarded by the conditional `stored ? JSON.parse(stored) : []`. If the stored JSON is malformed, `JSON.parse` will throw and the application will fail silently on load; this is acceptable for a beginner project without error boundaries.

### XSS Prevention

User-supplied text (transaction names) is passed through `escapeHtml()` before insertion into `innerHTML`. The function replaces `&`, `<`, `>`, and `"` with their HTML entity equivalents, preventing script injection from the name field.

```javascript
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
```

---

## Testing Strategy

### Approach

This app is a pure-function core (data manipulation, sort, totals) wrapped in a thin DOM layer. The testing strategy separates these two concerns:

- **Unit / property tests** target the JavaScript functions in `script.js` directly, using a DOM simulator (jsdom via Jest, or a minimal test harness) so the functions can run outside a real browser.
- **Smoke / example tests** verify static structural expectations (DOM elements present, CSS classes applied, Chart.js options configured correctly) with one or two concrete cases.

### Property-Based Testing

Use a property-based testing library for the JavaScript ecosystem (e.g. [fast-check](https://github.com/dubzzz/fast-check)) with a minimum of 100 iterations per property test.

Each property test should be tagged with a comment in the following format:

```
// Feature: expense-budget-visualizer, Property N: <property title>
```

| Property | Test focus | Key generators |
|---|---|---|
| 1 — Valid transaction addition | `transactions.length` grows by 1 | `fc.string({ minLength: 1 })`, `fc.float({ min: 0.01 })`, `fc.constantFrom('Food','Transport','Fun')` |
| 2 — Invalid input rejected | Array unchanged, error visible | `fc.oneof(emptyName, nonPositiveAmount, missingCategory)` |
| 3 — Form cleared after submit | All fields empty | Same generators as Property 1 |
| 4 — Error hidden after valid submit | `hidden` class present | Sequence: invalid submit then valid submit |
| 5 — List rows match data | Name, amount, badge class in DOM | `fc.array(transactionArb)` |
| 6 — Delete removes exactly one | Array length −1, item absent | `fc.array(transactionArb, { minLength: 1 })` + pick random index |
| 7 — Total equals sum | String equality | `fc.array(fc.float({ min: 0.01, max: 9999 }))` |
| 8 — Category totals invariant | Per-key sum correct | `fc.array(transactionArb)` |
| 9 — Transactions round-trip | Structural equality after save/load | `fc.array(transactionArb)` |
| 10 — Limit round-trip | String equality | `fc.string()` |
| 11 — Theme round-trip | String equality | `fc.constantFrom('light', 'dark')` |
| 12 — Budget warning state | Warning and class iff total > limit | `fc.array(transactionArb)`, `fc.float({ min: 0.01 })` |
| 13 — Sort order correctness | Output order matches comparator | `fc.array(transactionArb, { minLength: 2 })` |
| 14 — Theme toggle is involution | Same state after two clicks | `fc.constantFrom('light', 'dark')` |

### Unit / Example Tests

Supplement property tests with these concrete example checks:

- Empty transaction list shows `#empty-msg` and hides it once a transaction is added.
- Light theme shows 🌙 icon; dark theme shows ☀️ icon.
- `#sort-by` contains the four expected option values.
- Chart.js is initialized with `type: 'pie'` and legend `position: 'bottom'`.
- `escapeHtml` correctly encodes `<script>alert(1)</script>`.

### CSS / Layout Smoke Checks

These do not require a browser; they can be verified by inspecting the CSS source:

- `.transaction-list` has `max-height: 280px` and `overflow-y: auto`.
- `.container` has `max-width: 600px`.
- `@media (min-width: 640px)` block exists in `style.css`.
- Button and input padding values meet a minimum touch target (≥ 44 px effective height when combined with font size).
