# Gingr Playwright Automation

End-to-end UI regression tests for the Gingr pet-care platform (Business Portal),
written in Playwright with TypeScript. Test cases are sourced from Xray in Jira
(project GNGR); each spec maps back to its Xray test key.

## Tech Stack
- Playwright (@playwright/test)
- TypeScript
- Page Object Model structure

## Prerequisites
- Node.js [your version, e.g. 18+]
- npm
- Access to the Gingr QA environment

## Setup
```bash
npm install
npx playwright install
```

## Configuration
Create a `.env` file in the project root (do not commit it):


## Running Tests
```bash
npx playwright test                 # run all specs
npx playwright test e2e/dashboard   # run a folder
npx playwright test --headed        # watch in browser
npx playwright show-report          # open the HTML report
```

## Project Structure


e2e/

pages/        Page Object Model classes (locators + actions)

dashboard/    Dashboard spec files

auth.setup.ts Login setup, saves storageState for reuse

playwright.config.ts


Two things to do before you commit: add a .gitignore so you don't push node_modules/, test artifacts, or credentials. Minimum contents:
node_modules/
.env
/test-results/
/playwright-report/
/blob-report/
/playwright/.cache/
.auth/
