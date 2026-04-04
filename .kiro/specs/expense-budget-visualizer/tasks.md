# Implementation Plan: Expense & Budget Visualizer

## Overview

Implement a browser-only SPA using HTML, CSS, and Vanilla JavaScript across three static files: `index.html`, `css/style.css`, and `js/app.js`. The app manages spending transactions with localStorage persistence, a Chart.js pie chart, month filtering, spending limits, and a dark/light theme toggle.

## Tasks

- [x] 1. Scaffold project structure and HTML skeleton
  - Create `index.html` with all required elements: `#transaction-form`, `#transaction-list`, `#balance`, `#spending-chart`, `#month-filter`, spending limit inputs inside a `<details>`, and `#theme-toggle`
  - Link `css/style.css` and `js/app.js` in `index.html`; load Chart.js via CDN
  - Create `css/style.css` with base styles, category badge colours, light/dark theme variables, and exceeded-limit highlight class
  - Create `js/app.js` with the module boundary stubs: `storage`, `state`, `validation`, `render`, `chart`, `filters`, `limits`, `theme`, `events`
  - _Requirements: 1.1, 4.1, 5.1, 7.1, 8.1, 9.1, 12.1, 12.2, 12.3_

- [x] 2. Implement storage and state modules
  - [x] 2.1 Implement `storage` module — `loadTransactions`, `saveTransactions`, `loadLimits`, `saveLimits`, `loadTheme`, `saveTheme` — with error handling for `SecurityError`, `QuotaExceededError`, and `SyntaxError`
    - On `SyntaxError` reset the affected key to its default and continue; on storage unavailability show a non-blocking banner
    - _Requirements: 6.1, 6.2_
  - [x] 2.2 Implement `state` module — initialise `AppState` from localStorage on app load, expose mutation helpers `addTransaction`, `deleteTransaction`, `setFilter`, `setLimit`, `setTheme`
    - Filter out malformed records during load (missing fields, wrong types); log a console warning per dropped record
    - _Requirements: 6.2, 2.3, 4.3_
  - [ ]* 2.3 Write unit tests for storage module (`tests/unit/storage.test.js`)
    - Test successful read/write round-trips
    - Test `SyntaxError` fallback to default state
    - Test storage-unavailable banner path
    - _Requirements: 6.1, 6.2_

- [x] 3. Implement input validation and transaction add
  - [x] 3.1 Implement `validation` module — validate item name (non-empty, non-whitespace), amount (positive number), category (one of Food/Transport/Fun); return per-field error messages
    - _Requirements: 1.3, 1.4_
  - [x] 3.2 Implement `addTransaction` event handler — on form submit: validate, if valid call `state.addTransaction` with a UUID (falling back to `Date.now` + random), persist via `storage`, reset form, trigger re-render; if invalid display inline error messages and do not mutate state
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 6.1_
  - [ ]* 3.3 Write property test for valid transaction submission (P1)
    - **Property 1: Valid transaction is persisted and listed**
    - **Validates: Requirements 1.2, 6.1**
    - _File: `tests/property/transactions.test.js`_
  - [ ]* 3.4 Write property test for empty-field rejection (P2)
    - **Property 2: Empty-field submissions are rejected**
    - **Validates: Requirements 1.3**
    - _File: `tests/property/transactions.test.js`_
  - [ ]* 3.5 Write property test for non-positive amount rejection (P3)
    - **Property 3: Non-positive amounts are rejected**
    - **Validates: Requirements 1.4**
    - _File: `tests/property/transactions.test.js`_
  - [ ]* 3.6 Write property test for form reset after submission (P4)
    - **Property 4: Form resets after successful submission**
    - **Validates: Requirements 1.5**
    - _File: `tests/property/transactions.test.js`_
  - [ ]* 3.7 Write unit tests for validation module (`tests/unit/form.test.js`)
    - Test each field's error message for empty, whitespace, zero, negative, and non-numeric inputs
    - _Requirements: 1.3, 1.4_

- [x] 4. Implement transaction list rendering and delete
  - [x] 4.1 Implement `render.renderTransactionList` — iterate visible transactions, create `<li>` elements with item name, formatted currency amount, category badge, locale date, and a delete button (`data-id`)
    - Apply exceeded-limit highlight class when applicable (delegate to `limits` module)
    - _Requirements: 2.1, 3.1_
  - [x] 4.2 Implement `deleteTransaction` event handler — on delete button click, call `state.deleteTransaction`, persist via `storage`, trigger re-render
    - _Requirements: 3.2, 6.1_
  - [ ]* 4.3 Write property test for transaction list rendering (P5)
    - **Property 5: Transaction list renders required fields**
    - **Validates: Requirements 2.1, 3.1**
    - _File: `tests/property/transactions.test.js`_
  - [ ]* 4.4 Write property test for delete (P7)
    - **Property 7: Delete removes transaction from list and storage**
    - **Validates: Requirements 3.2, 6.1**
    - _File: `tests/property/transactions.test.js`_

- [ ] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement balance display
  - [x] 6.1 Implement `render.renderBalance` — compute sum of visible transaction amounts and update `#balance` text content
    - _Requirements: 4.1, 4.2, 4.3_
  - [ ]* 6.2 Write property test for balance correctness (P8)
    - **Property 8: Balance is always the sum of visible transactions**
    - **Validates: Requirements 4.2, 4.3**
    - _File: `tests/property/balance.test.js`_

- [x] 7. Implement Chart.js pie chart
  - [x] 7.1 Implement `chart` module — initialise Chart.js on `<canvas id="spending-chart">` with three segments (Food, Transport, Fun) using consistent category colours; implement `updateChart(totals)` that sets dataset data and calls `chart.update()`
    - When all totals are zero render a placeholder doughnut with equal grey segments and a "No data" centre label
    - Detect missing `Chart` global on init; hide canvas and show a static text summary of category totals as fallback
    - _Requirements: 5.1, 5.2, 5.3_
  - [ ]* 7.2 Write property test for chart data correctness (P9)
    - **Property 9: Chart data matches category totals of visible transactions**
    - **Validates: Requirements 5.2**
    - _File: `tests/property/chart.test.js`_
  - [ ]* 7.3 Write unit tests for chart module (`tests/unit/chart.test.js`)
    - Test placeholder state when all totals are zero
    - Test Chart.js missing fallback to text summary
    - _Requirements: 5.3_

- [x] 8. Implement app initialisation and persistence round-trip
  - [x] 8.1 Implement `init` function — load state from localStorage, render transaction list, balance, chart, apply theme, register all event listeners
    - _Requirements: 2.3, 4.3, 6.2, 9.3_
  - [ ]* 8.2 Write property test for initialisation round-trip (P6)
    - **Property 6: App initialisation restores full persisted state**
    - **Validates: Requirements 2.3, 4.3, 6.2**
    - _File: `tests/property/persistence.test.js`_

- [x] 9. Implement month filter
  - [x] 9.1 Implement `filters` module — `getVisibleTransactions(transactions, activeFilter)` returns transactions matching `"YYYY-MM"` prefix or all if filter is null; wire `#month-filter` change and Clear button to `state.setFilter` and re-render
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  - [ ]* 9.2 Write property test for month filter isolation (P10)
    - **Property 10: Month filter shows only matching transactions**
    - **Validates: Requirements 7.2**
    - _File: `tests/property/filter.test.js`_
  - [ ]* 9.3 Write property test for filter balance and chart consistency (P11)
    - **Property 11: Month filter updates balance and chart consistently**
    - **Validates: Requirements 7.3**
    - _File: `tests/property/filter.test.js`_
  - [ ]* 9.4 Write property test for clearing the filter (P12)
    - **Property 12: Clearing the month filter restores all transactions**
    - **Validates: Requirements 7.4**
    - _File: `tests/property/filter.test.js`_

- [x] 10. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implement spending limits
  - [x] 11.1 Implement `limits` module — `evaluateLimits(totals, spendingLimits)` returns a set of category names that meet or exceed their configured limit; wire limit input changes to `state.setLimit`, persist via `storage`, and trigger re-render
    - Categories with no configured limit are never highlighted
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [ ]* 11.2 Write property test for spending limit highlight invariant (P13)
    - **Property 13: Spending limit highlight invariant**
    - **Validates: Requirements 8.2, 8.3, 8.4**
    - _File: `tests/property/limits.test.js`_

- [x] 12. Implement theme toggle
  - [x] 12.1 Implement `theme` module — `applyTheme(theme)` sets `data-theme` on `<html>`; `toggleTheme()` flips the current theme, persists via `storage`, and calls `applyTheme`; `initTheme()` reads from localStorage and applies, defaulting to `"light"`
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  - [ ]* 12.2 Write property test for theme toggle (P14)
    - **Property 14: Theme toggle changes the active theme**
    - **Validates: Requirements 9.2**
    - _File: `tests/property/theme.test.js`_
  - [ ]* 12.3 Write property test for theme initialisation round-trip (P15)
    - **Property 15: Theme initialisation round-trip**
    - **Validates: Requirements 9.3, 9.4**
    - _File: `tests/property/theme.test.js`_
  - [ ]* 12.4 Write unit tests for theme module (`tests/unit/theme.test.js`)
    - Test `"light"` default when no localStorage value
    - Test `"dark"` applied when stored
    - _Requirements: 9.3, 9.4_

- [-] 13. Wire everything together and add structural unit tests
  - [x] 13.1 Ensure `init` wires all modules — storage → state → render → chart → filters → limits → theme — and call `init` on `DOMContentLoaded`
    - _Requirements: 6.2, 2.3, 4.3_
  - [ ]* 13.2 Write structural unit tests (`tests/unit/form.test.js`, `tests/unit/fileStructure.test.js`)
    - Verify all required DOM elements exist: `#transaction-form`, `#balance`, `#spending-chart`, `#month-filter`, limit inputs, `#theme-toggle`
    - Verify `index.html` references `css/style.css` and `js/app.js` and no other CSS/JS files
    - _Requirements: 1.1, 4.1, 5.1, 7.1, 8.1, 9.1, 12.1, 12.2, 12.3_

- [x] 14. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations per property
- Unit tests and property tests run via Vitest (`vitest --run`)
- Checkpoints ensure incremental validation at key milestones
