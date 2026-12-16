# the little ledger. - Development Setup

See the [project overview](../README.md) for the app's goals and release checklist.

## Requirements

- Node.js 20.19+ within the 20.x series, or Node.js 22.12+
- npm

## Run Locally

### Windows (PowerShell)

From the repository root, navigate to the application folder, install dependencies, and start the development server.

```powershell
cd my-app
npm.cmd ci
npm.cmd run dev
```

### macOS (Terminal)

From the repository root, navigate to the application folder, install dependencies, and start the development server.

```bash
cd my-app
npm ci
npm run dev
```

Open the local URL printed in the terminal. Keep the development server running while using the app.

Vite updates the page as you save source files.

To stop the development server, press `Ctrl + C`.

## Check the Project

Run these commands from the `my-app` folder.

### Windows (PowerShell)

```powershell
npm.cmd run lint
npm.cmd run build
```

### macOS (Terminal)

```bash
npm run lint
npm run build
```

- `lint` checks the source files against the project's ESLint rules.
- `build` checks TypeScript and creates the production build in `dist`.

## Preview the Production Build

After successfully building the project, start the local preview server from the `my-app` folder.

### Windows (PowerShell)

```powershell
npm.cmd run preview
```

### macOS (Terminal)

```bash
npm run preview
```

Open the local URL printed in the terminal.

To stop the preview server, press `Ctrl + C`.

## Sample Data

The app initializes with two sample budgets and two sample purchases.
Budget periods automatically adjust to the current calendar month.

| Budget         | Allocated |  Spent | Remaining |
| -------------- | --------: | -----: | --------: |
| Food & Drink   |   $300.00 | $60.00 |   $240.00 |
| Transportation |    $50.00 |  $0.00 |    $50.00 |

### Sample Purchases

- Groceries — $50.00, dated today.
- Coffee & Tea — $10.00, dated yesterday or today if it is the first day of the month.

Sample purchases remain within the current budget period to ensure
consistent testing throughout the year.

## Current Data Storage

Budgets and transactions currently start from sample data and are stored in memory. Refreshing the page restores the samples.

Theme, date-format, and default rollover preferences are saved in the browser's local storage.

## Manual Testing

### Budget Management

- [ ] Create and edit a budget.
- [ ] Verify budget duration and date calculations.
- [ ] Verify spending totals and remaining balances.
- [ ] Verify automatic renewal and rollover behavior.
- [ ] Verify over-budget calculations.

### Purchase Management

- [ ] Add, view, edit, and delete purchases.
- [ ] Verify purchases appear under the correct budget.
- [ ] Verify purchases outside the budget period are excluded.
- [ ] Verify changing a purchase category updates both budgets.
- [ ] Verify spending indicators update immediately.
- [ ] Verify the empty state appears when no purchases exist.

### Appearance and Preferences

- [ ] Verify light and dark themes.
- [ ] Verify short and full date formats.
- [ ] Verify default rollover preferences.
- [ ] Verify preferences persist after refreshing.

### Sample Data

- [ ] Verify both sample budgets appear in the current month.
- [ ] Verify sample purchases fall within the active budget period.
- [ ] Verify refreshing restores the original sample data.
