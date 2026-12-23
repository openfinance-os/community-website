---
title: "CFPB 1033 Is in Limbo. The UAE Published Its Answer on Fees"
date: 2026-12-15
type: opinion
region: uae
country: ["US", "AE"]
author: OpenFinance-OS
description: "US open banking is stuck on who pays for data access. UAE Open Finance publishes its data-sharing fee rules, with a free tier and bank-set rates above it in a public directory."
image: /news/cfpb-1033-uae-open-finance-fee-schedule/hero.svg
imageAlt: "Cover comparing who sets the price of bank data. United States: the 2024 Section 1033 rule bans data access fees but is stayed by a court, a revised proposal has been at OIRA since 4 August 2026, and JPMorgan Chase's fees to aggregators sit in undisclosed contracts. UAE: a published AlTareq schedule with free data sharing up to 15 pages per customer per day when the customer is present, or 5 when not, an API Hub fee of 2.5 fils per chargeable call, and per-bank overage rates in a public directory."
imageCaption: "Two answers to the same question. Sources: Federal Register (89 FR 90838, 90 FR 40986), E.D. Ky. order of 29 Oct 2025, CNBC, AlTareq Commercial and Pricing Model, Nebras pricing pages."
---

Who should pay when a fintech pulls a customer's bank data? In the United States the question is still open: the 2024 rule banned fees, a court has barred enforcement since October 2025, and the rewrite is not yet public. In the UAE the answer is written into a public fee schedule. With the US rewrite still in review and the next court status report due on 24 December, it's worth setting the two side by side.

![Cover: who sets the price of bank data, the United States or the UAE](/news/cfpb-1033-uae-open-finance-fee-schedule/hero.svg)

## Where Section 1033 stands

The Consumer Financial Protection Bureau's Personal Financial Data Rights rule was published on 18 November 2024. It says a data provider "must not impose any fees or charges on a consumer or an authorized third party" for building its interfaces or answering data requests (12 CFR 1033.301(c), [89 FR 90838](https://www.federalregister.gov/documents/2024/11/18/2024-25079/required-rulemaking-on-personal-financial-data-rights)).

That ban did not last long. On 22 August 2025 the CFPB opened a reconsideration and asked, among other things, whether the fee ban is the best reading of the statute (question 9), whether banks should be able to "recover a reasonable rate" (question 15), and, if so, whether that rate should be capped and at what level (question 16) ([90 FR 40986](https://www.federalregister.gov/documents/2025/08/22/2025-16139/personal-financial-data-rights-reconsideration)). On 29 October 2025 a federal court in Kentucky enjoined the CFPB from enforcing the rule until the reconsideration is finished and stayed its compliance dates ([Forcht Bank v. CFPB, order](https://law.justia.com/cases/federal/district-courts/kentucky/kyedce/5:2024cv00304/106299/90/); [CFPB](https://www.consumerfinance.gov/compliance/compliance-resources/other-applicable-requirements/personal-financial-data-rights/)).

The CFPB sent a proposed rewrite to the White House Office of Information and Regulatory Affairs (OIRA) on 4 August 2026 ([Consumer Finance Monitor](https://www.consumerfinancemonitor.com/2026/08/06/cfpb-sends-new-section-1033-open-banking-proposal-to-oira-for-review/)). On 15 December 2026 it was still listed as pending review ([OIRA, Executive Order submissions under review](https://www.reginfo.gov/public/do/eoReviewSearch?agencyCode=&rin=3170-AB39)). The text isn't public, and nothing on part 1033 has appeared in the Federal Register since the August 2025 notice. The next status report in the appeal is due on 24 December ([remwm, citing the Sixth Circuit docket](https://remwm.com/embedded-finance/cfpb-open-banking-rule)).

![Timeline of US Section 1033 from the November 2024 final rule to the 24 December 2026 status report](/news/cfpb-1033-uae-open-finance-fee-schedule/timeline.svg)

## Meanwhile, the price was set in private

The market didn't wait. In September 2025 JPMorgan Chase and Plaid renewed their data access agreement, and the bank said it "includes a pricing structure" ([JPMorganChase](https://www.jpmorganchase.com/newsroom/press-releases/2025/jpmc-plaid-renewed-data-access-agreement)). By November the bank had signed contracts with the aggregators behind more than 95% of the data pulls on its systems, including Plaid, Yodlee, Morningstar and Akoya. Neither side disclosed the prices or how long the deals run ([CNBC](https://www.cnbc.com/2025/11/14/jpmorgan-chase-fintech-fees.html)). The Financial Technology Association said it maintains "that these fees are prohibited under current law and statute" ([FTA statement, 16 September 2025](https://www.ftassociation.org/fta-statement-on-plaid-jpmc-consumer-data-access-agreement/)).

So at least one large US bank now charges aggregators for data access. What the US lacks is a public price. A fintech can't see what a competitor pays, and a smaller bank has no reference point.

## How the UAE prices a data call

UAE Open Finance took a different route: one schedule, written down before go-live. The AlTareq Commercial and Pricing Model is regulated by CBUAE and part of the AlTareq Standards, so breaching it is a breach of the Open Finance Regulation. CBUAE reviews it every year with the Nebras board ([AlTareq Commercial and Pricing Model](https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/124846096/Commercial+and+Pricing+Model)). For retail and SME data sharing it works like this ([pricing on nebras-open-finance.com](https://nebras-open-finance.com/pricing/)):

- **Free up to a daily threshold.** Transaction data is free up to **15 pages per customer per day** when the customer is actively using the TPP's service (attended), and **5 pages** when the call runs without them (unattended), for example a background refresh. A page is 100 transaction lines covering at most 13 months.
- **The bank sets the price above it.** Beyond the threshold, the bank (LFI) charges the TPP its own rate. A call that returns more than 100 lines counts as several pages.
- **Everything else is free.** Confirmation of Payee, balances, payment status, product data and customer records cost the TPP nothing at the bank layer.
- **The platform charges per call.** Nebras charges **2.5 fils per chargeable API call**. Consent, authentication and discovery calls are free ([endpoint pricing on nebras-open-finance.com](https://nebras-open-finance.com/pricing/endpoints/)).
- **No extra charges to customers.** Banks may not charge end users anything extra for data sharing through the APIs. For corporate customers, the bank's charge is capped at 40 fils per page.

Fees apply only to technically successful calls, and Nebras calculates and collects them, so a TPP doesn't negotiate a contract with each bank ([AlTareq Commercial and Pricing Model](https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/124846096/Commercial+and+Pricing+Model)). For scale, a million chargeable calls at 2.5 fils comes to AED 25,000 in platform fees (our calculation).

![How a UAE retail data-sharing call is priced: free tier, bank-set rate above it, and the API Hub fee](/news/cfpb-1033-uae-open-finance-fee-schedule/fee-ladder.svg)

## The overage rates are public too

The part the US debate would find most unusual is how the above-threshold rates are disclosed. Each bank publishes its rate in the `OverLimitFees` field of its account-information listing in the Open Finance directory, and anyone can read it without logging in ([Nebras: per-LFI rates](https://nebras-open-finance.com/pricing/lfi-rates/); [directory](https://data.directory.openfinance.ae/participants)). A blank field means no charge above the free tier.

We read the production directory again on 15 December 2026. It has 16 account-information listings across 10 banks. Seven listings, at five banks, publish a value. The values run from 9.00 to 50.00, and eight listings are blank and one (Mashreq SME) has no OverLimitFees field. Both count as no charge. The Nebras per-LFI rates page documents the field as a string in AED, and the same page's display code reads the stored number as AED. Taken that way, the published values are AED 9.00 to AED 50.00 per call, which is 900 to 5,000 fils. That is high next to the corporate cap of 40 fils per page, so it is worth confirming that no listing was entered in fils. Until the banks or Nebras confirm the unit, we report the values as published and would not put them in a cost model.

![Above-threshold data-sharing rates published in the UAE Open Finance directory, by listing, 15 December 2026](/news/cfpb-1033-uae-open-finance-fee-schedule/overage-rates.svg)

How much of this traffic is data sharing? Account-information calls made up 1,702,766 of the 3,634,647 calls in AlTareq's public logs across the full months from November 2025 to November 2026, about 47%. Our [Ecosystem Watch](/observatory/watch/) (run of 15 December) still doesn't publish fee totals. The logs don't show who was present, how many pages a call returned, or which exemptions applied.

## Three things Washington could take from this

**1. A fee ban and private pricing aren't the only choices.** Question 16 asks whether a recovery rate should be capped. The UAE's retail and SME answer is a free tier for normal use and a bank-set rate above it; for corporate customers the bank's charge is capped at 40 fils per page. That lets banks recover costs from heavy users without putting a price on ordinary consumer access.

**2. Give unattended access a smaller free allowance.** The UAE's free tier is three times larger when the customer is present (15 pages) than when they aren't (5). The schedule does not say how a request made by an AI agent on a customer's behalf would be classed, but it shows that attended and unattended use can be treated differently. TrueLayer now connects UK bank data to Claude ([our coverage](/news/2026-12-10-truelayer-links-uk-bank-data-to-claude-through-ope/)), and Law360 asked on 10 December whether agentic AI could make the CFPB rule obsolete ([Law360](https://www.law360.com/compliance/articles/2560004/agentic-ai-use-could-make-cfpb-data-access-rule-obsolete)). Any US rule that deals with agent traffic will have to say which side of that line an agent falls on.

**3. Publish the price, and say what unit it is in.** The UAE's directory lists each bank's above-threshold rate in machine-readable form, but a published rate only helps if readers know its unit. At least one large US bank now charges aggregators, and the prices are not public. Whatever the CFPB decides, requiring banks to disclose their rates, with the unit stated, would give fintechs a price to compare.

## The caveats

The UAE runs one central platform; the Ecosystem Watch run of 15 December 2026 found 18 LFI names and 18 TPP names in the public API log, which is [not the same as commercially live](/observatory/methodology#live). The US has 4,205 FDIC-insured institutions as of 1 July 2026 ([FDIC data via FRED](https://fred.stlouisfed.org/series/QBPBSNUMINST)) and no shared hub, so the schedule can't simply be copied. The UAE model is still version 1.0, and the fee totals behind it aren't public, so nobody can yet say whether the free tier is too generous or too tight. The design point still looks useful: publish the pricing rules, and the rates, before private deals set the price.

**Building on AlTareq?** Model your data costs from the [pricing pages on nebras-open-finance.com](https://nebras-open-finance.com/pricing/), track the weekly traffic in the [Ecosystem Watch](/observatory/watch/), and [subscribe to the newsletter](/newsletter/) for one analysis like this each week.

*Open Finance OS is an independent, community-run project. It is not affiliated with CBUAE or Nebras. US status is as of 15 December 2026. UAE figures come from the AlTareq Commercial and Pricing Model, the Nebras pricing pages and the production directory, all checked on 15 December 2026. This is not legal advice.*
