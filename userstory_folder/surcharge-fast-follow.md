# GNGR-Surcharge Fast Follow — Surcharge | Post-Launch Fast-Follow Items

**Status:** In Progress  
**Priority:** High  
**Epic:** GNGR-34502 — 2026 | Gingr | Surcharging - Gingr Payments Dashboard Updates

---

## Overview

This document captures the fast-follow items identified after the initial surcharge launch. These items address UX gaps, reporting accuracy, edge cases, and customer-facing experience improvements that were deferred from the original release scope.

---

## User Stories

### FF-1 — Surcharge on Email Receipts

**As a** business owner enrolled in surcharging,  
**I want** the surcharge line item to appear on emailed receipts sent to customers,  
**So that** customers have a clear record of the surcharge fee they were charged.

**Acceptance Criteria:**
- Surcharge line item appears in the email receipt below Tax and above Total
- Label format: `SURCHARGE (X.XX%)`
- Surcharge amount is accurate to 2 decimal places
- No surcharge line shown if payment was not by credit card

---

### FF-2 — Surcharge Disenroll Confirmation Modal

**As a** Gingr Admin,  
**I want** a confirmation modal when I click Unenroll from surcharging,  
**So that** I don't accidentally disenroll and affect active transactions.

**Acceptance Criteria:**
- Clicking "Unenroll" opens a modal with title "Confirm Disenrollment"
- Modal body: *"Are you sure you want to disenroll from surcharging? This will stop surcharges from being applied to future credit card transactions."*
- Two buttons: **Cancel** (closes modal) and **Confirm Disenrollment** (proceeds)
- On confirm: success toast reads *"Successfully disenrolled from surcharging"*
- On cancel: modal closes, enrollment state unchanged

---

### FF-3 — Surcharge Visibility on Refund Summary Page

**As a** business admin processing a refund,  
**I want** to see the original surcharge amount on the refund summary page,  
**So that** I can decide whether to refund the surcharge alongside the base amount.

**Acceptance Criteria:**
- Original surcharge amount displayed on refund summary with label "Original Surcharge"
- "Refund Surcharge?" checkbox pre-checked by default when surcharge is enabled
- When surcharge is disabled at location, checkbox is hidden
- Refund total updates dynamically when "Refund Surcharge?" is toggled

---

### FF-4 — Surcharge Zero-State for Unenrolled Locations in Reports

**As a** business owner,  
**I want** the Surcharge column in Revenue by Date and End of Day reports to show `$0.00` (not blank) for days with no surcharge activity,  
**So that** the report is consistent and not confusing.

**Acceptance Criteria:**
- Surcharge column shows `$0.00` for date ranges with no surcharge transactions
- Column is not hidden when surcharge is disabled at location
- CSV export includes the Surcharge column with `0.00` for zero-surcharge rows

---

### FF-5 — Surcharge Rate Badge on Payments Dashboard

**As a** business admin,  
**I want** to see the currently configured surcharge rate displayed as a badge on the Payments Dashboard,  
**So that** I can quickly verify the active rate without navigating to the Configure Surcharge Rate page.

**Acceptance Criteria:**
- Badge visible in the Surcharge section of the Payments Dashboard
- Format: `Active Rate: X.XX%`
- Badge only appears when location is enrolled in surcharging
- Badge not visible when unenrolled

---

### FF-6 — Surcharge Audit Log Accessible via Separate Tab

**As** appadmin@gingrapp.com,  
**I want** the Surcharge Audit Log to be accessible via a dedicated "Audit Log" tab on the surcharge page,  
**So that** the log is easier to find and does not clutter the main enrollment view.

**Acceptance Criteria:**
- "Audit Log" tab appears on the surcharge page only for appadmin@gingrapp.com
- Tab is NOT visible to regular admin or non-admin users
- Clicking the tab loads the audit log table with all 9 columns: Date, Time, Time Zone, Event Type, User, User ID, IP Address, Before Value, After Value
- Audit log entries are sortable by Date column (descending by default)

---

## Out of Scope

- New merchant onboarding flow (all merchants use existing merchant workflow)
- Surcharge on ACH / debit / gift card payments
- Surcharge configuration at the group level (merchant account level only)

---

## QA Notes

- Test environments: `qa06.gingrapp.com`
- Super Admin login: `appadmin@gingrapp.com`
- Surcharge must be enrolled and enabled for most positive test cases
- All fast-follow items should be regression-tested against the base surcharge suite

---

## Linked Base Issues

| Key | Summary |
|---|---|
| GNGR-34668 | Surcharging \| Configure Surcharge Rate |
| GNGR-34666 | Surcharging \| Accept and Enroll |
| GNGR-41292 | Surcharge disenroll and re-enroll audit log visible for Appadmin user |
| GNGR-42090 | Surcharge line appears after Tax and before Tips in Revenue by Date report |
| GNGR-42037 | Printed PDF of End of Day Report includes the Surcharge line |
