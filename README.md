# the little ledger.

**the little ledger.** is an in-development personal finance app for tracking everyday spending. I'm building it around a few main questions:

- Where did my money go?
- How much money do I have left in each budget?
- How can I make budgeting and financial tracking both streamlined, functional, helpful, unique, AND beautiful?

## First Release

- [x] Add, view, edit, and delete transactions
- [x] Organize transactions by spending category
- [x] Set a budget for a category
- [x] Edit existing budgets
- [x] Support multiple budget durations
- [x] Automatic budget renewal and rollover
- [x] Display spending progress and remaining balance
- [x] Filter purchase history by budget category and period
- [x] Base light and dark themes
- [ ] Persistent budget and transaction storage
- [ ] Dashboard
- [ ] Complete Settings Tab
- [ ] Custom calendar picker

The first workflow that I would like to demo with this project is setting a grocery shopping budget, logging a purchase, and seeing what's left. If I enter the wrong amount at any point, I should be able to correct the transaction and see the budget update immediately.

## Current Features

- Transaction management
- Category and subcategory organization
- Flexible budget periods
- Automatic renewal and rollover options
- Budget-specific purchase histories
- Spending progress indicators
- Appearance and date-format preferences
- Contextual empty states featuring mascot Pip

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- ESLint

### Planned Backend

- Supabase
- PostgreSQL

## Current Limitations

- Budgets and transactions reset upon refreshing
- Sample data automatically adjusts to the current month
- Database integration is pending
- The application is currently intended for demonstration and development

## Development Setup

See the [development setup guide](my-app/README.md) for installation instructions, local development commands, and testing procedures.
