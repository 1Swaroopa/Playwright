# GNGR-34668 — Surcharging | Configure Surcharge Rate

**Status:** Closed
**Priority:** Low
**Epic:** GNGR-34502 — 2026 | Gingr | Surcharging - Gingr Payments Dashboard Updates

---

## Overview

The Surcharging project introduces automated credit-card surcharging within Gingr Payments for U.S. based businesses only. Merchants will be able to enroll from the Gingr Payments Dashboard, configure a surcharge percentage, and have Gingr automatically apply surcharges to all eligible credit-card transactions—including online, in-person, and automatically recurring Membership and Subscription payments.

---

## User Story

As a business using Gingr Payments, I want the ability to configure my surcharge rate, so that I can control how much of the processing rates are passed on to my customers.

---

## In Scope

- This page displays after the user clicks **Enroll in Credit Card Surcharge**
- **New container:**
  - First Header: ~~Configure~~ **Confirm Surcharge Rate**
    - Subheader: *You're almost done! Please confirm the surcharge percent to apply to all credit card transactions.*
  - Second Header: **Surcharge Rate**
    - Sliding scale from **0.00% to 3.00%** (configurable to 2 decimal places)
    - Top right: input box with percentage symbol
    - Sliding scale and manual input update each other dynamically in real time
    - **Default value: 3%**
    - Allowed range: **0.01% – 3.00%** (no restriction outside this range)
- **Blue info banner** below the sliding scale:
  > *By choosing to assess a surcharge, you are responsible for: (1) complying with all applicable rules and laws; (2) properly and clearly disclosing the existence and amount of any surcharge to payers in accordance with applicable rules and laws; and (3) ensuring any surcharge you add to a transaction does not exceed the limit as defined in applicable rules and laws.*
- **Confirm Rate Button** (bottom right, blue):
  - On confirm: toast displays → *"Surcharge rate confirmed successfully"*
  - If user tries to leave without clicking Confirm Rate: popup displays → *"Please confirm surcharge percentage rate to complete Surcharge enrollment."*
  - User cannot leave the page until Confirm Rate is clicked
  - After editing the rate, button text changes to **"Save Changes"**
  - Configuration is stored at the **merchant account level** — each location has its own merchant account in multi-location subdomains
  - Changes are saved immediately upon confirming

---

## Supplemental

Figma Prototype: https://swept-resist-58772466.figma.site/

---

## QA Notes

- Collapsible containers handled in follow-up ticket

---

## Acceptance Criteria

**IF** I am a Gingr Admin

**GIVEN** I am in a group with the "Can Modify Stripe Verification Data" permission

**WHEN** I click on 'Enroll in Surcharging' button

**THEN** new 'Configure Surcharge Rate' page displays with specifications above

**AND** user cannot leave page unless they click on the Confirm Rate button

---

## Sub-Tasks

| Key | Summary |
|---|---|
| GNGR-36166 | QA Testing on GNGR-34668 |
| GNGR-39815 | surcharge_rate table structure review |

---

## Linked Issues

| Type | Key | Summary |
|---|---|---|
| Cloners | GNGR-34666 | Surcharging \| Accept and Enroll |
| Cloners | GNGR-34670 | Surcharging \| Configure Surcharge Rate collapsible containers [Merchant View + Gingr Admin View] |
| Test | GNGR-37167 | Verify page loads correctly with headers, sub headers, sliding scale, input box, and percentage symbol |
| Test | GNGR-37168 | Verify that the surcharge percentage updates dynamically between the sliding scale and manual input, with a default of 3%, and allows values between 0.01% and 3.00% |
| Test | GNGR-37169 | Verify the Confirm Rate button prevents exit without confirmation, shows a success toast, changes to "Save Changes" when edited, and saves at the merchant account level |
| Related | GNGR-42562 | Confirm rate button does not display and user is able to click away without warning |
