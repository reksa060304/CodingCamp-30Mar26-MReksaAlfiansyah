# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a browser-only single-page application (SPA) built with HTML, CSS, and Vanilla JavaScript. There is no build step, no framework, and no server — the entire app ships as three static files (`index.html`, `css/style.css`, `js/app.js`) and runs entirely client-side.

Core responsibilities:
- Accept and validate new spending transactions via a form
- Persist all data (transactions, spending limits, theme preference) in `localStorage`
- Render a scrollable transaction list with per-item delete controls
- Maintain a live running balance
- Render a Chart.js pie chart of spending by category
- Support month-based filtering of the transaction list, balance, and chart
- Highlight categories that have exceeded user-configured spending limits
- Toggle between light and dark themes, persisting the preference

The app targets the current stable releases of Chrome, Firefox, Edge, and Safari using only standard Web APIs.

---

## Architecture

The app follows a simple **unidirectional data flow**:

```
User Action
    │
    ▼
Event Handler (js/app.js)
    │
    ├─► Mutate State (in-memory array + localStorage)
    │
    └─► Re-render (DOM + Chart.js)
```

All state lives in a single in-memory object that is kept in sync with `localStorage` on every write. There is no virtual DOM or reactive framework — render functions are called explicitly after each state mutation.

```mermaid
flowchart TD
    A[User Interaction] --> B[Event Handler]
    B --> C[Validate Input]
    C -->|valid| D[Update State]
    C -->|invalid| E[Show Validation Error]
    D --> F[Persist to localStorage]
    D --> G[Re-render UI]
    G --> H[Update Balance]
    G --> I[Update Transaction List]
    G --> J[Update Chart]
    G --> K[Evaluate Spending Limits]
```

### Module Boundaries (within app.js)

Although the app is a single file, the code is organised into clearly separated logical sections:

| Section | Responsibility |
|---|---|
| `storage` | Read/write `localStorage` |
| `state` | In-memory state object and mutation helpers |
| `validation` | Input validation rules |
| `render` | DOM rendering functions |
| `chart` | Chart.js initialisation and update |
| `filters` | Month filter logic |
| `limits` | Spending limit evaluation |
| `theme` | Theme toggle and persistence |
| `events` | Event listener registration |

---

## Components and Interfaces

### Input Form (`Input_Form`)

HTML element: `<form id="transaction-form">`

Fields:
- `#item-name` — text input, required
- `#amount` — number input, required, min > 0
- `#category` — `<select>` with options: Food, Transport, Fun

Behaviour:
- On submit: validate → if valid, call `addTransaction(name, amount, category)` → reset form
- On validation failure: display inline error messages per field, do not submit

### Transaction List (`Transaction_List`)

HTML element: `<ul id="transaction-list">`

Each `<li>` renders:
- Item name
- Amount (formatted as currency)
- Category badge
- Date (ISO date string, displayed as locale date)
- Delete button (`<button class="delete-btn" data-id="...">`)
- Exceeded-limit highlight class when applicable

### Balance Display

HTML element: `<div id="balance">`

Displays the sum of all amounts in the active filter set. Updated synchronously after every add/delete/filter change.

### Pie Chart (`Chart`)

Rendered inside `<canvas id="spending-chart">` using Chart.js (loaded via CDN).

- Three segments: Food, Transport, Fun
- Colours are consistent with category badges
- When all category totals are zero, renders a placeholder doughnut with equal grey segments and a centre label "No data"
- Updates by calling `chart.data.datasets[0].data = [...]` then `chart.update()`

### Month Selector

HTML element: `<input type="month" id="month-filter">`

- When a value is selected, filters the active transaction set to that month/year
- A "Clear" button resets the filter to show all transactions

### Spending Limit Inputs

HTML elements: three `<input type="number">` fields, one per category, inside a collapsible `<details>` element.

- Values are persisted to `localStorage` under key `spending-limits`
- Evaluated after every add/delete/filter change

### Theme Toggle

HTML element: `<button id="theme-toggle">`

- Toggles `data-theme="dark"` on `<html>`
- Persists preference to `localStorage` under key `theme`

---

## Data Models

### Transaction

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // item name, non-empty
  amount: number,      // positive float, stored in base currency units
  category: "Food" | "Transport" | "Fun",
  date: string         // ISO 8601 date string, e.g. "2024-06-15"
}
```

### AppState (in-memory)

```js
{
  transactions: Transaction[],   // full dataset loaded from localStorage
  activeFilter: string | null,   // "YYYY-MM" or null (show all)
  spendingLimits: {
    Food: number | null,
    Transport: number | null,
    Fun: number | null
  },
  theme: "light" | "dark"
}
```

### localStorage Keys

| Key | Value |
|---|---|
| `transactions` | JSON array of `Transaction` objects |
| `spending-limits` | JSON object `{ Food, Transport, Fun }` |
| `theme` | `"light"` or `"dark"` |

### Derived Values (computed on render)

```js
// Filtered transaction set
const visible = state.activeFilter
  ? state.transactions.filter(t => t.date.startsWith(state.activeFilter))
  : state.transactions;

// Balance
const balance = visible.reduce((sum, t) => sum + t.amount, 0);

// Category totals
const totals = { Food: 0, Transport: 0, Fun: 0 };
visible.forEach(t => totals[t.category] += t.amount);
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction is persisted and listed

*For any* non-empty item name, positive numeric amount, and valid category, submitting the form should result in a new transaction appearing in the transaction list and in `localStorage`.

**Validates: Requirements 1.2, 6.1**

---

### Property 2: Empty-field submissions are rejected

*For any* form submission where one or more fields are empty or whitespace-only, the transaction list and `localStorage` should remain unchanged and a validation error should be present in the DOM.

**Validates: Requirements 1.3**

---

### Property 3: Non-positive amounts are rejected

*For any* amount value that is zero, negative, or non-numeric, the transaction list and `localStorage` should remain unchanged and a validation error should be present in the DOM.

**Validates: Requirements 1.4**

---

### Property 4: Form resets after successful submission

*For any* valid transaction submission, all form fields should be empty immediately after the transaction is added.

**Validates: Requirements 1.5**

---

### Property 5: Transaction list renders required fields

*For any* non-empty array of transactions, every rendered list item should contain the item name, the formatted amount, and the category of its corresponding transaction.

**Validates: Requirements 2.1, 3.1**

---

### Property 6: App initialisation restores full persisted state

*For any* set of transactions, spending limits, and theme preference written to `localStorage`, calling the app initialisation function should produce a transaction list, balance display, and chart that exactly reflect the persisted data.

**Validates: Requirements 2.3, 4.3, 6.2**

---

### Property 7: Delete removes transaction from list and storage

*For any* transaction present in the app state, activating its delete control should result in that transaction being absent from both the rendered list and `localStorage`.

**Validates: Requirements 3.2, 6.1**

---

### Property 8: Balance is always the sum of visible transactions

*For any* set of transactions and any active filter state, the displayed balance should equal the arithmetic sum of the amounts of all currently visible transactions.

**Validates: Requirements 4.2, 4.3**

---

### Property 9: Chart data matches category totals of visible transactions

*For any* set of transactions and any active filter state, the data values supplied to the Chart.js instance should equal the per-category sums of all currently visible transactions.

**Validates: Requirements 5.2**

---

### Property 10: Month filter shows only matching transactions

*For any* set of transactions and any selected month/year, every transaction in the rendered list should have a date within that calendar month, and no transaction from a different month should appear.

**Validates: Requirements 7.2**

---

### Property 11: Month filter updates balance and chart consistently

*For any* set of transactions and any selected month/year, the displayed balance and chart data should equal the balance and category totals computed from only the transactions within that month.

**Validates: Requirements 7.3**

---

### Property 12: Clearing the month filter restores all transactions

*For any* set of transactions, applying a month filter and then clearing it should result in the transaction list, balance, and chart reflecting the full unfiltered dataset.

**Validates: Requirements 7.4**

---

### Property 13: Spending limit highlight invariant

*For any* set of transactions and any spending limit configuration, a category should have the exceeded-limit highlight applied if and only if its total spending meets or exceeds the configured limit; categories with no configured limit should never be highlighted.

**Validates: Requirements 8.2, 8.3, 8.4**

---

### Property 14: Theme toggle changes the active theme

*For any* current theme state, activating the theme toggle should change the `data-theme` attribute on `<html>` to the opposite theme value.

**Validates: Requirements 9.2**

---

### Property 15: Theme initialisation round-trip

*For any* theme value (`"light"` or `"dark"`) stored in `localStorage`, calling the app initialisation function should apply that theme; when no value is stored, the theme should default to `"light"`.

**Validates: Requirements 9.3, 9.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (private browsing, quota exceeded) | Catch `SecurityError` / `QuotaExceededError`; show a non-blocking banner warning the user that data will not be saved; app continues to function in-memory |
| Corrupted `localStorage` data (invalid JSON) | Catch `SyntaxError` from `JSON.parse`; reset the affected key to its default value and continue |
| Chart.js CDN fails to load | Detect missing `Chart` global on init; hide the chart canvas and show a static text summary of category totals instead |
| Invalid transaction data in storage (missing fields, wrong types) | Filter out malformed records during load; log a console warning per dropped record |
| `crypto.randomUUID` unavailable | Fall back to `Date.now().toString() + Math.random().toString(36).slice(2)` for ID generation |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, integration points, and edge cases
- **Property-based tests** verify universal properties across randomly generated inputs

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, works in Node and browser environments)

**Configuration**: Each property test must run a minimum of **100 iterations**.

**Tag format** (comment above each test):
```
// Feature: expense-budget-visualizer, Property N: <property_text>
```

Each correctness property from the design document maps to exactly one property-based test:

| Property | Test description |
|---|---|
| P1 | Generate random valid transactions; verify list length grows and localStorage contains the new entry |
| P2 | Generate submissions with one or more empty/whitespace fields; verify state is unchanged and error is present |
| P3 | Generate non-positive/non-numeric amounts; verify state is unchanged and error is present |
| P4 | Generate valid transactions; verify all form fields are empty after submission |
| P5 | Generate random transaction arrays; verify each rendered `<li>` contains name, amount, category |
| P6 | Generate random state objects; write to localStorage, call init, verify list/balance/chart match |
| P7 | Generate random transaction sets; delete a random entry; verify it is absent from list and localStorage |
| P8 | Generate random transactions and filter states; verify displayed balance equals sum of visible amounts |
| P9 | Generate random transactions and filter states; verify chart dataset equals per-category sums |
| P10 | Generate random transactions and month strings; verify filtered list contains only matching-month entries |
| P11 | Generate random transactions and month strings; verify filtered balance and chart match filtered totals |
| P12 | Generate random transactions; apply random filter, clear it; verify full dataset is restored |
| P13 | Generate random transactions and limit configs; verify highlight class presence matches limit breach |
| P14 | Generate random theme states; toggle; verify `data-theme` flips |
| P15 | Generate `"light"` / `"dark"` / `null` localStorage values; call init; verify correct theme applied |

### Unit Tests

Unit tests should cover:

- **Structural examples**: form fields exist, balance element exists, chart canvas exists, month input exists, limit inputs exist, theme toggle exists (Requirements 1.1, 4.1, 5.1, 7.1, 8.1, 9.1)
- **File structure**: `index.html` references `css/style.css` and `js/app.js`; no other CSS or JS files present (Requirements 12.1–12.3)
- **Edge cases**:
  - Empty transaction array renders an empty list without errors
  - Chart renders placeholder state when all category totals are zero (Requirement 5.3)
  - `localStorage` parse error falls back to empty state gracefully
  - Chart.js missing falls back to text summary

### Test File Layout

```
tests/
  unit/
    form.test.js          # structural and validation examples
    storage.test.js       # localStorage read/write helpers
    chart.test.js         # chart data computation, empty state
    theme.test.js         # theme init examples
    fileStructure.test.js # file existence checks
  property/
    transactions.test.js  # P1–P5, P7
    persistence.test.js   # P6
    balance.test.js       # P8
    chart.test.js         # P9
    filter.test.js        # P10–P12
    limits.test.js        # P13
    theme.test.js         # P14–P15
```

**Test runner**: [Vitest](https://vitest.dev/) — zero-config, ESM-native, works without a build step for plain JS files.
