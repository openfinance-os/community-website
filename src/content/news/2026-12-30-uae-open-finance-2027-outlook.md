---
title: "UAE Open Finance in 2027: What Changes for Payers, Lenders and Businesses"
date: 2026-12-30
type: opinion
region: uae
country: ["AE"]
author: OpenFinance-OS
origin: analysis
description: "What UAE Open Finance could change in 2027 for customers paying and sharing data, and for lenders, insurers, businesses and merchants."
image: /news/uae-open-finance-2027-outlook/cover-2027.svg
imageAlt: "Landscape cover of UAE Open Finance in 2027, with four situations: a monthly payment, a lender checking credit, a merchant refund, and business payroll. Marked as the v2.2-rc2 release candidate, not for production, as of 30 December 2026."
imageCaption: "Who the drafted V2.2 changes matter to. The v2.2-rc2 release candidate is not for production. As of 30 December 2026. Source: Nebras-Open-Finance."
---

A customer sets up a monthly payment through a finance app and expects each one to go through. A lender looks at a shared credit card account and wants to know whether its owner is behind on repayments. A shopper returns an order and waits for a refund. Many of the changes drafted for UAE Open Finance would give the people and businesses in these situations more information.

The next version of the standards, V2.2, is still a draft. As of 30 December 2026, V2.2 Final has not been published, and the [official Open Finance Roadmap](https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/6259008/Roadmap) lists its publication date as to be confirmed. The latest draft is the v2.2-rc2 release candidate on a separate branch of the [public API specifications](https://github.com/Nebras-Open-Finance/api-specs). It is not for production, and its details may still change.

## Repeat payments and the data customers share

Under rc2, the licensed third-party provider (TPP) running that monthly payment would have to send the customer's Emirates ID with every payment made under a long-lived consent. For a business, the TPP would send its trade licence number instead. The bank could reject the payment if the identifier is missing or doesn't match its own records. Single instant payments are exempt ([rc2 changelog](https://nebras-open-finance.com/tech/release-notes-and-erratas/changelog/v2.2-rc2/)).

That rule may narrow before the final release. A separate proposal, [OFP-022](https://nebras-open-finance.com/proposals/ofp-022), would require the identifier only for payments above AED 50,000 under a multi-payment consent. Voting closed on 9 December 2026 with two votes in favour. As of 30 December 2026, we found no published outcome, and rc2 still requires the identifier on every such payment. TPPs that run recurring payments should work out where they would get these identifiers and follow the decision on OFP-022.

The same customer may also want to share less. Under the published v2.1 standard, the party permission that gives a TPP a person's Emirates ID also returns their date of birth, contact details, address and employer. rc2 adds a narrower permission that covers only the name and Emirates ID, or a business's name and trade licence details. And when a customer withdraws a consent or it expires, rc2 gives the TPP a way to confirm that it has deleted the data or lawfully retained it.

## A clearer picture for lenders

The published v2.1 standard has no status for arrears, default or write-offs on credit accounts, and banks report these accounts inconsistently. Under rc2, banks must mark a credit card, finance or mortgage account as in arrears, defaulted or written off whenever one of those applies, instead of reporting it as active. A lender reading those accounts with the customer's consent would see the problem directly. Banks will need to pull this information from their collections or credit risk systems, and lenders will need to make sure their apps handle the new statuses.

New accounts and products are less settled. The published standard lets a TPP read a bank's product list and send the bank a lead. Nebras decided that V2.2 should include full product applications (OFP-018), with support optional for each bank, but rc2 has no endpoint for it as of 30 December 2026. The published account opening API only opens accounts to complete a foreign exchange transaction. Our [earlier post on portable KYC and account opening](/news/2026-12-19-uae-open-finance-account-opening-portable-kyc/) covers both journeys in detail.

## Sending money and getting it back

When a customer or a business sends money to someone new, Confirmation of Payee under v2.1 says only whether the recipient's name matches the account. The sender may learn that the account is closed or suspended only when the payment fails. Under rc2, the check also returns the account's status, so the TPP can warn the sender before the payment starts.

When a shopper returns an order, the merchant's TPP asks for the customer's refund account. Under v2.1, the bank returns an error if that account can't receive money. Under rc2, the bank returns the account anyway, together with its status. Merchants should ask their TPP to test a refund to a closed or blocked account during joint testing, and agree how staff will handle customers whose account can't receive the money.

## Payroll and supplier bills for businesses

A small business paying its staff or suppliers sends many payments at once. No bank built the file upload that v2.1 offered for this, according to the changelog. rc2 replaces the file with a single request listing every payment. The business approves one consent showing the reason, the number of payments and the total. Each payment is then processed on its own, so one rejected payment doesn't stop the rest.

This option is limited to business customers, and each bank decides whether to offer it. Businesses should ask their bank whether it plans to support batch payments, and providers should offer the service only where a bank has confirmed support.

## Insurance and customers comparing cover

The Roadmap requires Tier 1 insurers to offer individuals data sharing and near real-time quotes for seven kinds of cover: home, health, renters, motor, life assurance, travel and involuntary loss of employment. With those in place, a customer could show a provider their existing policies and compare quotes in one place. Our [getting started guide](/learn/getting-started/) describes this kind of insurance overview.

As of 29 December 2026, the community [What's Live](https://nebras-open-finance.com/program/whats-live) record showed no insurer commercially live, and three in production testing. The [Commercial and Pricing Model](https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/124846096/Commercial+and+Pricing+Model) sets default commissions that insurers pay TPPs for policies sold after a quote, unless the two have agreed their own terms. Insurers in scope should plan their integration and joint testing around the products the Roadmap requires of them.

## Where AI agents fit

An AI assistant that pays bills or tops up an account for its user is not a journey defined in the standards. None of the changes in rc2 mentions AI agents. Our reading of the published standards, set out in our [agentic access guide](/learn/agentic/), is that customers grant each consent to a licensed TPP, so an AI agent would have to act through that provider.

<figure class="post-visual">
<img src="/news/uae-open-finance-2027-outlook/journeys-2027.png" alt="Grouped chart of UAE Open Finance journeys for 2027, under published v2.1, the v2.2-rc2 release candidate, proposals, a Roadmap requirement, and journeys not defined in the standards." />
<figcaption>Where each journey stands, grouped by status. Release candidates and proposals are not live. Status as of 30 December 2026, except insurer commercial status as of 29 December 2026. Sources: published v2.1, the v2.2-rc2 release candidate, OFP-022, OFP-018, the Open Finance Roadmap, and What's Live.</figcaption>
</figure>

## Preparing for the year ahead


Banks should map rc2 against their current systems, starting with the identity checks, the new credit statuses and refunds, and decide whether to offer optional services such as batch payments. Our [bank guide](/learn/bank-guide/) explains which parts of the customer journey sit with the bank and which with the central API Hub.

TPPs should keep production on the published v2.1 standard and its errata while they test against rc2. The Roadmap sets 31 March 2027 as the public go-live deadline for Tier 1 banks, insurers and their TPPs, after joint testing in production. Teams can use our [TPP guide](/learn/tpp-guide/) for the role of TPPs and the [readiness worksheet](/learn/readiness/) to record what still depends on each partner.

**Planning your UAE Open Finance work for 2027?** [Subscribe to the newsletter](/newsletter/) for our weekly analysis of the standards and the ecosystem.

*Open Finance OS is an independent, community-run project. It is not affiliated with CBUAE or Nebras. Status claims are as of 30 December 2026 unless another date is given. Release candidates and proposals are not live standards. This is not legal advice.*
