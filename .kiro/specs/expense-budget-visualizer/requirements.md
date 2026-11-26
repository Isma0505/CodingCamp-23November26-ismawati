# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application built for a beginner coding bootcamp project. It allows users to record personal spending transactions by name, amount, and category; view a running total; visualize spending distribution as a pie chart; optionally set a spending limit with an over-budget warning; sort their transaction history; and toggle between light and dark display modes. All data persists in the browser's Local Storage with no backend or build tools required.

## Glossary

- **App**: The Expense & Budget Visualizer single-page web application.
- **Transaction**: A single spending record consisting of an item name, a positive dollar amount, and one category.
- **Category**: One of three fixed spending types — Food, Transport, or Fun.
- **Transaction List**: The scrollable on-screen list that displays all recorded transactions.
- **Total**: The sum of all transaction amounts currently stored.
- **Spending Limit**: An optional positive dollar threshold the user sets against which the Total is compared.
- **Chart**: The Chart.js pie chart displaying per-category spending totals.
- **Local Storage**: The browser's `localStorage` API used for all client-side data persistence.
- **Form**: The HTML form through which users enter item name, amount, and category.
- **Theme**: The current color scheme of the App, either light or dark.

---

## Requirements

### Requirement 1: Record a Transaction

**User Story:** As a user, I want to add a spending transaction by filling in a form, so that I can track what I have spent money on.

#### Acceptance Criteria

1. THE Form SHALL contain an item name text field, an amount number field, and a category selector with the options Food, Transport, and Fun.
2. WHEN a user submits the Form with a non-empty item name, a positive numeric amount, and a selected category, THE App SHALL add a new Transaction to the Transaction List.
3. WHEN a user submits the Form with a non-empty item name, a positive numeric amount, and a selected category, THE App SHALL clear all Form fields after the Transaction is added.
4. WHEN a user submits the Form with an empty item name, a zero or negative amount, or no selected category, THE App SHALL display an inline validation error message and SHALL NOT add a Transaction.
5. WHEN the validation error message is visible and the user submits the Form with valid values, THE App SHALL hide the error message.

---

### Requirement 2: Display and Manage the Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list and be able to remove any of them, so that I can review and correct my spending history.

#### Acceptance Criteria

1. THE Transaction List SHALL display each Transaction as a row containing the item name, the dollar amount formatted to two decimal places, and a colored category badge.
2. THE Transaction List SHALL display a Delete button for each Transaction row.
3. WHEN the Transaction List contains no Transactions, THE App SHALL display an empty-state message in place of transaction rows.
4. WHEN the Transaction List contains more rows than fit in the visible area, THE App SHALL make the list independently scrollable without affecting the rest of the page.
5. WHEN a user clicks the Delete button on a Transaction row, THE App SHALL remove that Transaction from the Transaction List, update the Total, and update the Chart.

---

### Requirement 3: Display the Running Total

**User Story:** As a user, I want to see the total amount I have spent updated automatically, so that I always know my current spending at a glance.

#### Acceptance Criteria

1. THE App SHALL display the Total as a prominently styled dollar amount at the top of the page.
2. WHEN a Transaction is added, THE App SHALL recalculate and redisplay the Total immediately.
3. WHEN a Transaction is deleted, THE App SHALL recalculate and redisplay the Total immediately.
4. WHEN no Transactions exist, THE App SHALL display the Total as $0.00.

---

### Requirement 4: Visualize Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending broken down by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE App SHALL render a pie chart showing the total amount spent in each Category (Food, Transport, Fun).
2. WHEN a Transaction is added, THE App SHALL update the Chart to reflect the new per-category totals without reloading the page.
3. WHEN a Transaction is deleted, THE App SHALL update the Chart to reflect the revised per-category totals without reloading the page.
4. THE Chart SHALL display a legend identifying each Category by name and color.
5. WHEN the user hovers over a chart segment, THE App SHALL display the dollar amount for that Category in a tooltip.

---

### Requirement 5: Persist Data Across Sessions

**User Story:** As a user, I want my transactions, spending limit, and display preference saved automatically, so that my data is still there when I reopen the app.

#### Acceptance Criteria

1. WHEN a Transaction is added or deleted, THE App SHALL save the full Transaction List to Local Storage immediately.
2. WHEN the App loads, THE App SHALL read the Transaction List from Local Storage and restore all previously saved Transactions.
3. WHEN the user sets or changes the Spending Limit, THE App SHALL save the Spending Limit value to Local Storage immediately.
4. WHEN the App loads, THE App SHALL read the Spending Limit from Local Storage and restore it to the limit input field.
5. WHEN the user changes the Theme, THE App SHALL save the Theme preference to Local Storage immediately.
6. WHEN the App loads, THE App SHALL read the Theme preference from Local Storage and apply the saved Theme before rendering the UI.

---

### Requirement 6: Set a Spending Limit with Over-Budget Warning

**User Story:** As a user, I want to set a personal spending limit so that the app alerts me when I have exceeded my budget.

#### Acceptance Criteria

1. THE App SHALL display a spending limit input field adjacent to the Total.
2. WHEN a user enters a positive numeric value in the spending limit field, THE App SHALL compare the Total against that value immediately.
3. WHEN the Total exceeds a set Spending Limit, THE App SHALL display a visible warning banner below the limit input field.
4. WHEN the Total exceeds a set Spending Limit, THE App SHALL apply a distinct red color to the Total amount display.
5. WHEN the Total is less than or equal to a set Spending Limit, THE App SHALL hide the warning banner and display the Total in its default color.
6. IF the spending limit field is empty or contains a non-positive value, THEN THE App SHALL hide the warning banner and display the Total in its default color.

---

### Requirement 7: Sort the Transaction List

**User Story:** As a user, I want to sort my transaction list by different criteria, so that I can find and review entries more easily.

#### Acceptance Criteria

1. THE App SHALL provide a sort dropdown with the options: None (insertion order), Amount ascending, Amount descending, and Category A–Z.
2. WHEN a user selects a sort option, THE App SHALL re-render the Transaction List in the chosen order immediately.
3. WHEN a new Transaction is added while a sort option is active, THE App SHALL render the updated Transaction List in the currently selected sort order.
4. WHEN the sort option is set to None, THE App SHALL render Transactions in the order they were originally added.

---

### Requirement 8: Toggle Light and Dark Mode

**User Story:** As a user, I want to switch between light and dark color schemes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL display a theme toggle button in the header that is always visible.
2. WHEN the Theme is light, THE App SHALL display a moon icon on the toggle button.
3. WHEN the Theme is dark, THE App SHALL display a sun icon on the toggle button.
4. WHEN a user clicks the theme toggle button while the Theme is light, THE App SHALL switch to the dark Theme and update all colors accordingly.
5. WHEN a user clicks the theme toggle button while the Theme is dark, THE App SHALL switch to the light Theme and update all colors accordingly.

---

### Requirement 9: Responsive Mobile-First Layout

**User Story:** As a user, I want the app to be usable on a small phone screen as well as a desktop browser, so that I can access it from any device.

#### Acceptance Criteria

1. THE App SHALL use a single-column card layout as its default layout for viewport widths below 640 px.
2. WHERE the viewport width is 640 px or wider, THE App SHALL apply increased padding and font sizes appropriate for larger screens.
3. THE App SHALL not require horizontal scrolling at any viewport width of 320 px or greater.
4. THE App SHALL render all interactive controls at a minimum touch-target size suitable for finger input on a mobile device.
