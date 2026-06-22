# Surcharge-GPD — Epic GNGR-34502
## 2026 | Gingr | Surcharging - Gingr Payments Dashboard Updates

**Status:** Resolved | **Total Tickets:** 42

---

## Table of Contents

| Key | Type | Status | Summary |
|---|---|---|---|
| [GNGR-34663](#gngr-34663) | New Feature | Closed | Surcharging \| Add Enroll option to Gingr Payments Dashboard |
| [GNGR-34664](#gngr-34664) | New Feature | Closed | Surcharging \| New GP Dashboard Surcharge page |
| [GNGR-34665](#gngr-34665) | New Feature | Closed | Surcharging \| Surcharge Enrollment Body |
| [GNGR-34666](#gngr-34666) | New Feature | Closed | Surcharging \| Accept and Enroll |
| [GNGR-34668](#gngr-34668) | New Feature | Closed | Surcharging \| Configure Surcharge Rate |
| [GNGR-34670](#gngr-34670) | New Feature | Closed | Surcharging \| Configure Surcharge Rate collapsible containers [Merchant + Gingr Admin View] |
| [GNGR-34671](#gngr-34671) | New Feature | Closed | Surcharging \| Configure Surcharge Rate collapsible containers [Gingr Admin View] |
| [GNGR-34672](#gngr-34672) | New Feature | Closed | Surcharging \| Updating of Processing Rates |
| [GNGR-34673](#gngr-34673) | New Feature | Closed | Surcharging \| Cannot enable Surcharge if enrolled in CVF |
| [GNGR-35260](#gngr-35260) | New Feature | Closed | Surcharging \| Update to GP Dashboard>>Transactions>>Summary |
| [GNGR-35261](#gngr-35261) | New Feature | Closed | Surcharging \| Update to GP Dashboard>>Transactions>>Payments |
| [GNGR-35262](#gngr-35262) | New Feature | Closed | Surcharging \| Store Card Type metadata for all transactions |
| [GNGR-35263](#gngr-35263) | New Feature | Closed | Surcharging \| Card Type updates in Business Portal |
| [GNGR-35264](#gngr-35264) | New Feature | Closed | Surcharging \| Card Type updates in Customer Portal |
| [GNGR-35358](#gngr-35358) | New Feature | Closed | Surcharging \| Cannot enable CVF if enrolled in Surcharge |
| [GNGR-35383](#gngr-35383) | New Feature | Closed | Create feature flag (toggle) for Surcharge feature |
| [GNGR-35384](#gngr-35384) | Enhancement | Closed | Create a new CVF page on the GP dashboard (NTH) |
| [GNGR-35385](#gngr-35385) | Enhancement | Cancelled | Migrate all existing CVF setting statuses to the GP dashboard (NTH) |
| [GNGR-35386](#gngr-35386) | Enhancement | Closed | Add ability to disable CVF on the GP dashboard (NTH) |
| [GNGR-35825](#gngr-35825) | New Feature | Closed | Surcharging \| Disable Credit Card Surcharging collapsible container [Gingr Admin View] |
| [GNGR-36993](#gngr-36993) | Bug | Closed | Surcharge page visible when switching to a location without a Stripe account |
| [GNGR-37001](#gngr-37001) | Enhancement | Closed | Remove existing CVF setting from Credit Card Processing page (NTH) |
| [GNGR-37365](#gngr-37365) | Enhancement | Closed | Surcharge \| Existing customer rate to be increased by 50bps |
| [GNGR-37560](#gngr-37560) | Bug | Closed | Database Error When Accessing Transactions After Stripe Account Location Setup |
| [GNGR-37567](#gngr-37567) | Bug | Closed | Inconsistent Surcharge Processing Rates for different Users at Same Location |
| [GNGR-38362](#gngr-38362) | Enhancement | Closed | Surcharge \| Add 1.50% marker and resize number box |
| [GNGR-38784](#gngr-38784) | Bug | Cancelled | [UAT failed] Surcharging \| New GP Dashboard Surcharge page |
| [GNGR-39273](#gngr-39273) | Enhancement | Closed | For Gingr Admins only, display audit log after surcharge is disabled |
| [GNGR-39776](#gngr-39776) | Bug | Closed | Cannot Access Card Reader Tab From Surcharge Tab in GP Dashboard |
| [GNGR-39929](#gngr-39929) | Enhancement | Closed | Surcharge \| New merchants will not have a rate increase (Scope Change) |
| [GNGR-40821](#gngr-40821) | Bug | Closed | Updated Rates Not Reflected in Signed Surcharge Terms Container |
| [GNGR-41076](#gngr-41076) | Bug | Closed | Surcharge column not displaying consistently when navigating to next page |
| [GNGR-41760](#gngr-41760) | Task | Closed | [QA Task] Migration of Existing Convenience Fees to Gingr Payments Dashboard |
| [GNGR-42562](#gngr-42562) | Bug | Closed | Confirm rate button does not display and user is able to click away without warning |
| [GNGR-44189](#gngr-44189) | Bug | Closed | Incorrect CVF Payment Amount Displayed in Customer Portal Invoice |
| [GNGR-44223](#gngr-44223) | Enhancement | Closed | US-only restriction not enforced on the surcharge page |
| [GNGR-44343](#gngr-44343) | Bug | Closed | `getEnrollAuditLog` server endpoint missing auth check |
| [GNGR-44833](#gngr-44833) | Bug | Closed | Current Rates and New Rates not displaying on Surcharge Configuration page |
| [GNGR-44848](#gngr-44848) | Bug | Closed | Transaction page load time is excessively slow from Gingr Payment Dashboard |
| [GNGR-44918](#gngr-44918) | Bug | Closed | CVF $0.75 Deduction Not Applied to Net Amount in Gingr Payments Dashboard |
| [GNGR-44925](#gngr-44925) | Bug | Ready for Development | Users can navigate away from Surcharge Configuration page without warning |
| [GNGR-44954](#gngr-44954) | Bug | Closed | Refund surcharge checkbox displays incorrectly when Gingr Payments is disabled |

---

## User Stories

---

### GNGR-34663
**Surcharging | Add Enroll option to Gingr Payments Dashboard**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want to easily see the option to enroll in credit card surcharging, whether I am newly setting up or have an existing GP account.

**In Scope**
- When admin user logs on to the GP Dashboard, a new blue banner displays at the top of the 'Account & Details' tab
- Banner includes: Info icon, Header: *Credit Card Surcharging Available*, Subheader: *Pass credit card processing fees to your customers. Your processing rates will be updated as part of enrollment.*
- **Enroll Now** button (right, blue) — directs user to new Surcharge tab/page
- **Close (X)** option — closes for current session only; reappears on next login
- Enrollment is stored at the merchant account level (each location has its own merchant account)

**Acceptance Criteria**
- **IF** I am a Gingr Admin **GIVEN** "Can Modify Stripe Verification Data" permission **WHEN** I log on to the Gingr Payments dashboard **THEN** the "Credit Card Surcharging Available" banner displays **AND** user can continue to Surcharge page or close banner

---

### GNGR-34664
**Surcharging | New GP Dashboard Surcharge page**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want to easily see and understand what credit card surcharging entails, so that I can make an informed decision.

**In Scope**
- After clicking Enroll Now, user is redirected to the Surcharge page
- **For existing customers (old rate):** Yellow banner — Header: *Your Processing Rates will change*; shows Current Rates and New Rates (Card Present / Card Not Present)
  - New Rates: Card Present 3.29% + $0.15 | Card Not Present 3.49% + $0.30
- **For new customers (current rate):** No banner; shows only Your Processing Rates
- This change is only for US customers

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** viewing Surcharge page **THEN** existing customers see banner + current/new rates; new customers see only new rates

---

### GNGR-34665
**Surcharging | Surcharge Enrollment Body**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want to easily see and understand what credit card surcharging entails, so that I can make an informed decision.

**In Scope**
New container below rates with:
- Gingr Payments icon + dividing lines
- **Surcharging Requirements:** surcharges apply only to credit cards; cannot exceed 3%; must disclose to customers; not permitted in all states; must register with card networks; must itemize on receipts
- **How it works:** Credit card payers see surcharge added; debit, ACH, cash are exempt
- **Terms and Attestation:** Full legal text about surcharge responsibilities

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** viewing the Surcharge page **THEN** icon, requirements, how it works, and terms display as specified

---

### GNGR-34666
**Surcharging | Accept and Enroll**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want to sign up for the credit card surcharging feature to pass on credit card fees to my customers.

**In Scope**
- **Old rate merchants:** Two checkboxes required — attestation checkbox AND rate change authorization checkbox
- **Current/new rate merchants:** Only attestation checkbox required
- **Enroll in Surcharging** button (bottom right, blue) — enabled only when all applicable checkboxes ticked
- Toast on enrollment: *Successfully enrolled in surcharging, please confirm your rate!*

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** old rate → both attestation + rate change boxes required **WHEN** current rate → only attestation box required; clicking Enroll takes user to next page

---

### GNGR-34668
**Surcharging | Configure Surcharge Rate**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want to configure my surcharge rate to control how much of the processing fees are passed on to customers.

**In Scope**
- Page follows after clicking Enroll in Credit Card Surcharge
- Header: *Confirm Surcharge Rate* | Subheader: *You're almost done! Please confirm the surcharge percent...*
- Sliding scale 0.00%–3.00% (2 decimal places) with input box + % symbol; both sync in real time
- Default: **3%** | Range: 0.01%–3.00%
- Blue info banner below slider
- **Confirm Rate** button (blue, bottom right) → toast: *Surcharge rate confirmed successfully*
- Exit guard: popup if user tries to leave without confirming — *Please confirm surcharge percentage rate to complete Surcharge enrollment*
- After editing, button text changes to **Save Changes**
- Configuration stored at merchant account level

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** clicking 'Enroll in Surcharging' **THEN** Configure Surcharge Rate page displays as specified **AND** user cannot leave without clicking Confirm Rate

---

### GNGR-34670
**Surcharging | Configure Surcharge Rate collapsible containers [Merchant + Gingr Admin View]**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a business using Gingr Payments, I want my processing rates and accepted terms saved in read-only collapsible containers for easy reference.

**In Scope**
- **Your Processing Rates** (collapsible): Card Present 3.29% + $0.05 | Card Not Present 3.49% + $0.30 | note: cannot exceed these rates or 3%
- **Signed Surcharge Terms** (collapsible, read-only): snapshot of terms at time of enrollment including Surcharging Requirements, How it Works, Terms & Attestation, checked checkboxes, processing rate changes (if applicable), Enrollment Details (Signed By, Date & Time, User ID, IP Address)

**Acceptance Criteria**
- **IF** Merchant/Gingr Admin with permission **WHEN** viewing surcharge page after enrolling **THEN** Processing Rates and Signed Surcharge Terms are saved and displayed as specified

---

### GNGR-34671
**Surcharging | Configure Surcharge Rate collapsible containers [Gingr Admin View]**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin [internal], I want an audit log of surcharging events to troubleshoot customer issues.

**In Scope**
- Additional collapsible container visible to Gingr Admins only: **Audit Log** (with "Gingr Internal Only" pill)
- Subheader: *Access Restricted: This audit log is only accessible to Gingr Support and authorized internal users*
- Table columns: Date | Time | Time Zone | Event Type | User | User ID | IP Address | Before Value | After Value

**Acceptance Criteria**
- **IF** Gingr Admin [internal] with permission **WHEN** viewing surcharge page after enrolling **THEN** Processing Rates, Signed Surcharge Terms, and Audit Log display as specified

---

### GNGR-34672
**Surcharging | Updating of Processing Rates**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin, I want to see correct processing rates across all places in Gingr to maintain accuracy.

**In Scope**
- On surcharge enrollment, GP Dashboard auto-updates to display new rates
- If Gingr Admin edits processing fee: new rate displays in Account & Details >> Details AND Surcharge >> Your Processing Rates (NOT in Signed Surcharge Terms)

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** accessing GP dashboard **THEN** updated rates display accurately on Account & Details and Surcharge >> Your Processing Rates

---

### GNGR-34673
**Surcharging | Cannot enable Surcharge if enrolled in CVF**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As Gingr, convenience fees and surcharging must be mutually exclusive to avoid overcharging customers.

**In Scope**
- CVF-enrolled businesses: when clicking Enroll Now → red banner on Surcharge page: *Credit Card Surcharging Enrollment Not Available* — *Convenience Fees must be disabled first*; checkboxes and button are disabled
- Non-CVF-enrolled businesses: can proceed with enrollment normally

**Acceptance Criteria**
- **IF** enrolled in CVF → "Not Available" banner displays; cannot proceed | **IF** not enrolled in CVF → can proceed with enrollment

---

### GNGR-35260
**Surcharging | Update to GP Dashboard>>Transactions>>Summary**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin, I want the GP Dashboard Transactions Summary to include surcharging data.

**In Scope**
- If location has Surcharge enabled: new **Surcharge** column added before Processing Fee in Transactions >> Summary
- Net calculations include surcharge and are accurate; export and print include the new column

**Acceptance Criteria**
- **IF** location has Surcharge enabled **THEN** GP dashboard >> Transactions >> Summary is updated with Surcharge column

---

### GNGR-35261
**Surcharging | Update to GP Dashboard>>Transactions>>Payments**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin, I want the GP Dashboard Transactions Payments view to include surcharging and card type data.

**In Scope**
- New **Card Type** column added after Type column
- New **Surcharge** column added before Fee column
- Net calculations include surcharge; export and print include new columns

**Acceptance Criteria**
- **IF** location has Surcharge enabled **THEN** GP dashboard >> Transactions >> Payments updated with Card Type and Surcharge columns

---

### GNGR-35262
**Surcharging | Store Card Type metadata for all transactions**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin, I want to know if a pet parent's payment is a credit card to inform surcharge application.

**In Scope**
- Add card type column to `stripe_transaction` table for all transactions (Business Portal and Customer Portal)

**Acceptance Criteria**
- **WHEN** a card is stored or used to process a payment **THEN** card type metadata is stored

---

### GNGR-35263
**Surcharging | Card Type updates in Business Portal**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin, I want to easily know if a pet parent's stored payment is a credit card.

**In Scope**
- Owner profile → card on file displays funding type: *Visa credit card which expires…* / *Visa debit card…* / *Visa prepaid card…*
- Cart → payment method menu shows funding type: *Visa credit card ending in…*

**Acceptance Criteria**
- **WHEN** owner has saved payment method **THEN** funding type displays in owner profile and cart

---

### GNGR-35264
**Surcharging | Card Type updates in Customer Portal**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a pet parent, I want to know if my payment type is a credit card to understand surcharge application.

**In Scope**
- In Customer Portal cart, below "card on file" message: add *[card brand] [card funding type]* (e.g., Visa Credit Card)
- Applies to both saved cards and newly added cards

**Acceptance Criteria**
- **WHEN** pet parent has saved/new payment method in cart **THEN** brand and funding type display

---

### GNGR-35358
**Surcharging | Cannot enable CVF if enrolled in Surcharge**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As Gingr, convenience fees and surcharging must be mutually exclusive.

**In Scope**
- If business is enrolled in Surcharging and attempts to enable CVF via Admin → Credit Card Processing → Location Settings: error message displays — *Credit card surcharging and convenience fees are mutually exclusive features. To enable Convenience Fees, please contact Gingr Support to disable surcharging.*

**Acceptance Criteria**
- **IF** enrolled in Surcharging **WHEN** attempting to enable CVF **THEN** error message displays and cannot proceed

---

### GNGR-35383
**Create feature flag (toggle) for Surcharge feature**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**In Scope**
- Surcharge feature gated behind internal feature flag for phased rollout
- When disabled: banner hidden, Surcharge page hidden, no surcharges applied
- Add **Enable Surcharge** toggle to Gingr Admin Settings (below Enable Stripe Capital)
- Disabled by default; must be enabled before merchants can see/enable surcharge
- Once merchant is enrolled, toggle cannot be turned off until merchant disenrolls
- US only (country check automated)

**Acceptance Criteria**
- Toggle disabled by default | enabled toggle required before surcharge is available | enrolled merchants cannot edit toggle until they disenroll

---

### GNGR-35384
**Create a new CVF page on the GP dashboard (NTH)**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**In Scope**
- Add **Convenience Fees** tab to Gingr Payments Dashboard matching existing Credit Card Processing CVF page layout
- Add checkbox for "I confirm" statement; must be ticked before **Agree & Enable** button is available
- Toast on enable: *Convenience Fees enabled successfully!*
- Permission change: requires "Can Modify Stripe Verification Data" instead of Credit Card Processing Admin Delegation

**Acceptance Criteria**
- **IF** Gingr Admin with permission **WHEN** on GP dashboard **THEN** new Convenience Fees page with checkbox and success toast

---

### GNGR-35385
**Migrate all existing CVF setting statuses to the GP dashboard (NTH)**
**Type:** Enhancement | **Status:** Cancelled | **Priority:** Low

**In Scope**
- Migrate existing CVF enrollment status to new GP Dashboard Convenience Fees page
- Enrolled → display as enabled with ability to disable | Not enrolled → allow enrollment

---

### GNGR-35386
**Add ability to disable CVF on the GP dashboard (NTH)**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**In Scope**
- If Convenience Fees enabled: display container with **Disable** button (red, right-aligned)
- On disable: toast *Convenience Fees disabled successfully!*; page updates to allow re-enrollment

**Acceptance Criteria**
- **IF** CVF enabled **THEN** disable button visible; on click toast displays and re-enrollment becomes available

---

### GNGR-35825
**Surcharging | Disable Credit Card Surcharging collapsible container [Gingr Admin View]**
**Type:** New Feature | **Status:** Closed | **Priority:** Low

**User Story**
As a Gingr Admin [internal], I need the ability to disable credit card surcharging for any app to troubleshoot customer issues.

**In Scope**
- Additional collapsible container: **Disable Credit Card Surcharging** (with "Internal Use Only" pill)
- **Disable Surcharging for This Merchant** button (blue, left-aligned)
- Confirmation popup with red alert icon; Cancel or **Disable Surcharging** (blue) buttons
- On confirm: toast *Surcharging has been removed successfully!*; location can re-enroll; audit log and Signed Surcharge Terms remain

**Acceptance Criteria**
- **IF** Gingr Admin [internal] with permission **WHEN** location has surcharge enabled **THEN** can disable via workflow above; Audit Log and Signed Surcharge Terms remain read-only after disenrollment

---

### GNGR-36993
**Surcharge page visible when switching to a location without a Stripe account**
**Type:** Bug | **Status:** Closed | **Priority:** Medium

**Description**
- **Scenario 1:** Switching GP Dashboard location to one without a Stripe account still shows the Surcharge page (even after refresh)
- **Scenario 2:** When location is changed in GP Dashboard, surcharge page continues to display previous location's rates instead of the new location's rates

**Expected Result**
- Surcharge page reflects selected GP Dashboard location; switching locations updates rates accordingly

---

### GNGR-37001
**Remove existing CVF setting from Credit Card Processing page (NTH)**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**In Scope**
- From Admin >> Credit Card Processing >> Location Settings: remove container that enables convenience fees

**Acceptance Criteria**
- **WHEN** viewing Location Settings **THEN** there is no reference to CVF

---

### GNGR-37365
**Surcharge | Existing customer rate to be increased by 50bps**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**User Story**
As Gingr, I want a standard way to calculate card rate increase for existing customers.

**In Scope**
- Existing merchants: New Rate = Current Rate + 0.50 basis points (percentage only)
- New merchants with standard rates (2.99%+$0.30 CNP / 2.79%+$0.15 CP): no further calculation needed

**Acceptance Criteria**
- **WHEN** existing merchant rates differ from standard **THEN** percentages for both card types increase by 0.50 and display accurately before and after enrollment

---

### GNGR-37560
**[Bug] Database Error When Accessing Transactions After Stripe Account Location Setup**
**Type:** Bug | **Status:** Closed | **Priority:** Critical

**Description**
After setting up Stripe account location details, navigating to the Transactions page results in a database error. Page also fails to update transaction data.

**Expected Result:** Transactions page loads successfully with relevant records.

---

### GNGR-37567
**[Bug] Inconsistent Surcharge Processing Rates for Different Users at Same Location**
**Type:** Bug | **Status:** Closed | **Priority:** Critical

**Description**
Different users logged into the same location see different surcharge processing rates.

**Expected Result:** All users at the same location see identical surcharge processing rates.

---

### GNGR-38362
**Surcharge | Add 1.50% marker and resize number box**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**In Scope**
- Add **1.50%** marker in the middle of the surcharge rate sliding scale
- Reduce white space on left side of number input box

**Acceptance Criteria**
- **WHEN** viewing surcharge rate page **THEN** 1.50% marker is included on the scale AND text box is proportionate

---

### GNGR-38784
**[UAT Failed] Surcharging | New GP Dashboard Surcharge page**
**Type:** Bug | **Status:** Cancelled | **Priority:** Low

**Issues Found**
- Current Card Not Present Rate not showing two decimals (e.g., $0.3 instead of $0.30)
- New customers incorrectly shown rate change banner, current+new rates box, and processing rate checkbox

---

### GNGR-39273
**For Gingr Admins only, display audit log after surcharge is disabled**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**User Story**
As Gingr Support, if a merchant disables surcharging, I still want access to the audit log to understand what occurred.

**In Scope**
- After disenrollment, merchant can re-enroll AND below this section, Gingr Admins (appadmin@gingrapp.com) can still see the full Audit Log

**Acceptance Criteria**
- **IF** Gingr Admin **WHEN** surcharging has been disabled **THEN** option to enroll displays AND Audit Log with previous information is visible below

---

### GNGR-39776
**Cannot Access Card Reader Tab From Surcharge Tab in Gingr Payment Dashboard**
**Type:** Bug | **Status:** Closed | **Priority:** Critical

**Description**
Card Reader tab disappears from the navigation list when user is on the Surcharge tab.

**Expected Result:** All tabs remain accessible from every tab in the GP Dashboard.

---

### GNGR-39929
**Surcharge | New merchants will not have a rate increase (Scope Change)**
**Type:** Enhancement | **Status:** Closed | **Priority:** Low

**In Scope**
- Standard rates remain: Card Present 2.79% + $0.15 | Card Not Present 2.99% + $0.30
- All merchants go through "existing merchant workflow"; Updated Rate = Current Rate + 0.50 bps
- Remove "new merchant" workflow and wording; all merchants see current and new rates
- Always include rate change authorization checkbox

**Acceptance Criteria**
- **WHEN** any merchant starts surcharge enrollment **THEN** percentages increase by 0.50 bps and display accurately before and after enrollment

---

### GNGR-40821
**[Bug] Updated Rates Not Reflected in Signed Surcharge Terms Container**
**Type:** Bug | **Status:** Closed | **Priority:** Medium

**Description**
Signed Surcharge Terms container continues to display outdated/current rates instead of the updated (new) rates shown during enrollment.

**Expected Result:** Signed Surcharge Terms shows the updated rate details from the enrollment page.

---

### GNGR-41076
**[Bug] Surcharge Column Not Displaying Consistently When Navigating to Next Page**
**Type:** Bug | **Status:** Closed | **Priority:** Medium

**Scenario 1:** Surcharge column disappears or fails to display on subsequent pages after pagination in Transactions → Payments.

**Scenario 2:** Card Type column remains empty after processing a refund even when Card Type was selected during refund.

---

### GNGR-41760
**[QA Task] Migration of Existing Convenience Fees to Gingr Payments Dashboard**
**Type:** Task | **Status:** Closed | **Priority:** Low

**Scope of Testing**
- Verify existing CVF-enabled customers retain configurations after migration
- Confirm CVF page no longer accessible from Card Processing Admin page
- Validate CVF fully operational within GP Dashboard
- Confirm no regression issues in payment processing

**Acceptance Criteria**
- All CVF configurations migrated without data loss | No errors or disruptions | CVF applies correctly post-migration | No access to deprecated Card Processing Admin page

---

### GNGR-42562
**Confirm rate button does not display and user is able to click away without warning**
**Type:** Bug | **Status:** Closed | **Priority:** Low

**Description**
On first enrollment, user sees "Save Changes" instead of "Confirm Rate" and can leave the page without warning.

**Expected Result**
- User sees **Confirm Rate** button on first enrollment
- If attempting to leave without confirming: popup *Please confirm surcharge percentage rate to complete Surcharge enrollment*
- After confirming, button becomes **Save Changes** (greyed until rate is edited)
- Subheader updates to: *Set the surcharge percentage that applies to all credit card transactions*

---

### GNGR-44189
**[Bug] Incorrect CVF Payment Amount Displayed in Customer Portal Invoice**
**Type:** Bug | **Status:** Closed | **Priority:** Medium

**Description**
Customer Portal displays invoice payment amount incorrectly (including CVF amount) after Gingr Payment transaction. Invoice search shows the correct amount.

**Expected Result:** PAYMENTS amount (excluding CVF) displays correctly in Customer Portal invoice immediately after payment.

---

### GNGR-44223
**[Eng AI Defect Analysis] US-only restriction not enforced on the surcharge page**
**Type:** Enhancement | **Status:** Closed | **Priority:** Critical

**Problem Statement**
- US-only geographic restriction not enforced server-side on surcharge page
- `surcharge()` controller action does not validate admin permissions

**Acceptance Criteria**
- Surcharge page enforces US-only restriction server-side
- Admin permission gate from GNGR-35767 and GNGR-42562 confirmed active
- QA validates non-US location receives denied/restricted response

---

### GNGR-44343
**[Eng AI Defect Analysis] `getEnrollAuditLog` server endpoint missing authorization**
**Type:** Bug | **Status:** Closed | **Priority:** Low

**Problem Statement**
`getEnrollAuditLog` endpoint performs no server-side check for `is_admin` or `can_edit_stripe_verification_data`. Audit log data returned to all authenticated users regardless of role.

**Acceptance Criteria**
- Endpoint validates `is_admin` or `can_edit_stripe_verification_data` before returning data
- Non-admin users receive 403 Forbidden
- Server-side check confirmed via code review before closure

---

### GNGR-44833
**[4.9.0 Regression Bug] Current Rates and New Rates not displaying on Surcharge Configuration page**
**Type:** Bug | **Status:** Closed | **Priority:** High

**Description**
Non-admin and admin users see only "Card Present" / "Card Not Present" labels with no rate values in Signed Surcharge Terms. Only super admin (appadmin@gingrapp.com) sees both rates. Also: pagination on Transactions page causes all data to disappear and Surcharge column to vanish.

---

### GNGR-44848
**[4.9.0 Regression Bug] Transaction page load time is excessively slow**
**Type:** Bug | **Status:** Closed | **Priority:** High

**Description**
Transaction page takes excessive time to load when navigating via Reports > Gingr Payment Dashboard > Transactions. Also slow after applying date range filter.

**Expected Result:** Transaction page loads within 2–3 seconds.

---

### GNGR-44918
**[4.9.0 Regression Bug] CVF $0.75 Deduction Not Applied to Net Amount in Gingr Payments Dashboard**
**Type:** Bug | **Status:** Closed | **Priority:** Medium

**Description**
The $0.75 CVF deduction is not applied to the Net amount in the Payments section of GP Dashboard when CVF toggle is ON and payments are made via Gingr Payments.

**Expected Result:** Net amount reflects $0.75 CVF deduction for card-not-present transactions when CVF is enabled.

---

### GNGR-44925
**Users can navigate away from Surcharge Configuration page without warning**
**Type:** Bug | **Status:** Ready for Development | **Priority:** Medium

**Description**
After modifying surcharge rates (enabling "Save Changes" button), users can freely navigate away without any warning or prevention.

**Expected Result**
When "Save Changes" button is enabled (unsaved changes exist), system should either:
- Display warning popup: *You have unsaved changes. Are you sure you want to leave this page?*
- OR block navigation entirely until changes are saved

---

### GNGR-44954
**[4.9.0 Regression Bug] Refund surcharge checkbox displays incorrectly when Gingr Payments is disabled**
**Type:** Bug | **Status:** Closed | **Priority:** Low

**Description**
When a deposit is paid via Gingr Payments (credit card with surcharge) and then Gingr Payments is disabled at the location, the refund popup shows Payment Method as "Cash" but still shows the "Refund Surcharge" checkbox — an inconsistent and incorrect state.

**Expected Result:** When payment method shows as Cash, "Refund Surcharge" checkbox should not display.
