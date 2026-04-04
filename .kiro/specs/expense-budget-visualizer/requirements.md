# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly single-page web application that helps users track daily spending. It provides a running balance, a scrollable transaction history, and a pie chart showing spending distribution by category. The app runs entirely in the browser using HTML, CSS, and Vanilla JavaScript, with all data persisted via the browser's Local Storage API.

## Glossary

- **App**: The Expense & Budget Visualizer single-page web application.
- **Transaction**: A single spending record consisting of an item name, a monetary amount, and a category.
- **Category**: One of the predefined spending groups: Food, Transport, or Fun.
- **Balance**: The running total of all transaction amounts currently stored.
- **Transaction_List**: The scrollable UI component that displays all stored transactions.
- **Input_Form**: The UI component containing the item name, amount, and category fields used to create a new transaction.
- **Chart**: The pie chart component that visualises spending distribution across categories.
- **Local_Storage**: The browser's Web Storage API used to persist transaction data client-side.
- **Monthly_Summary**: An aggregated view of transactions filtered to the currently selected calendar month.
- **Spending_Limit**: A user-configurable monetary threshold per category above which spending is considered excessive.
- **Theme**: The active colour scheme of the App, either light or dark.

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form and submit a new transaction, so that I can record my spending quickly.

#### Acceptance Criteria

1. THE Input_Form SHALL contain an item name text field, a numeric amount field, and a category selector with the options Food, Transport, and Fun.
2. WHEN the user submits the Input_Form with all fields populated and a valid positive amount, THE App SHALL add the transaction to the Transaction_List and persist it to Local_Storage.
3. IF the user submits the Input_Form with one or more empty fields, THEN THE Input_Form SHALL display a validation error message identifying the missing field(s) and SHALL NOT create a transaction.
4. IF the user submits the Input_Form with an amount that is not a positive number, THEN THE Input_Form SHALL display a validation error message and SHALL NOT create a transaction.
5. WHEN a transaction is successfully added, THE Input_Form SHALL reset all fields to their default empty state.

### Requirement 2: View Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list, so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each transaction's item name, amount, and category.
2. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area.
3. WHEN the App loads, THE Transaction_List SHALL render all transactions previously persisted in Local_Storage.

### Requirement 3: Delete a Transaction

**User Story:** As a user, I want to delete a transaction from the list, so that I can correct mistakes.

#### Acceptance Criteria

1. THE Transaction_List SHALL display a delete control for each transaction.
2. WHEN the user activates the delete control for a transaction, THE App SHALL remove that transaction from the Transaction_List and from Local_Storage.

### Requirement 4: Display Total Balance

**User Story:** As a user, I want to see my total balance at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the Balance prominently at the top of the page.
2. WHEN a transaction is added or deleted, THE App SHALL recalculate and update the displayed Balance without requiring a page reload.
3. WHEN the App loads, THE App SHALL calculate the Balance from all transactions persisted in Local_Storage and display it immediately.

### Requirement 5: Visualise Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL display spending distribution across all categories using a pie chart rendered via Chart.js.
2. WHEN a transaction is added or deleted, THE Chart SHALL update automatically to reflect the new category totals without requiring a page reload.
3. WHEN no transactions exist, THE Chart SHALL display an empty or placeholder state rather than an error.

### Requirement 6: Persist Data Across Sessions

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I do not lose my data when I close the tab.

#### Acceptance Criteria

1. WHEN a transaction is created or deleted, THE App SHALL synchronise the full transaction dataset to Local_Storage immediately.
2. WHEN the App initialises, THE App SHALL read all transactions from Local_Storage and restore the Transaction_List, Balance, and Chart to the persisted state.

### Requirement 7: Monthly Summary View

**User Story:** As a user, I want to filter my transactions by month, so that I can review spending for a specific period.

#### Acceptance Criteria

1. THE App SHALL provide a month selector control that allows the user to choose a calendar month and year.
2. WHEN the user selects a month, THE App SHALL display only the transactions whose date falls within that calendar month in the Transaction_List.
3. WHEN the user selects a month, THE App SHALL update the Balance and Chart to reflect only the transactions within that calendar month.
4. WHEN the user clears the month filter, THE App SHALL restore the Transaction_List, Balance, and Chart to show all transactions.

### Requirement 8: Spending Limit Highlight

**User Story:** As a user, I want to set a spending limit per category and be alerted when I exceed it, so that I can stay within my budget.

#### Acceptance Criteria

1. THE App SHALL allow the user to enter a numeric Spending_Limit for each Category.
2. WHEN the total spending for a Category meets or exceeds the configured Spending_Limit, THE App SHALL visually highlight that Category in the Transaction_List and Chart.
3. IF no Spending_Limit is configured for a Category, THEN THE App SHALL apply no highlight to that Category.
4. WHEN a transaction is added or deleted, THE App SHALL re-evaluate all Spending_Limit thresholds and update highlights accordingly.

### Requirement 9: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light mode, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control that switches the Theme between light and dark.
2. WHEN the user activates the Theme toggle, THE App SHALL apply the selected Theme to all UI components immediately.
3. WHEN the App loads, THE App SHALL restore the previously selected Theme from Local_Storage, defaulting to light if no preference is stored.
4. WHEN the Theme changes, THE App SHALL persist the new Theme preference to Local_Storage.

### Requirement 10: Browser Compatibility

**User Story:** As a developer, I want the app to work across all modern browsers, so that users are not restricted to a specific browser.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable releases of Chrome, Firefox, Edge, and Safari.
2. THE App SHALL use only standard Web APIs available in all four target browsers without polyfills.

### Requirement 11: Performance

**User Story:** As a user, I want the app to load and respond quickly, so that I can record transactions without delay.

#### Acceptance Criteria

1. THE App SHALL complete initial render within 2 seconds on a standard broadband connection.
2. WHEN the user interacts with the Input_Form, Transaction_List, or Chart, THE App SHALL reflect the change within 100 milliseconds.

### Requirement 12: Single-File Structure

**User Story:** As a developer, I want the project to follow a strict file structure, so that the codebase stays clean and maintainable.

#### Acceptance Criteria

1. THE App SHALL contain exactly one CSS file located at `css/style.css`.
2. THE App SHALL contain exactly one JavaScript file located at `js/app.js`.
3. THE App SHALL be served from a single `index.html` entry point that references the CSS and JavaScript files above.
