---
title: "PSD3 and the PSR Are Nearly Law: Five Lessons for GCC Open Finance"
date: 2026-12-08
type: opinion
region: uae
country: ["EU", "AE"]
author: OpenFinance-OS
description: "Europe's PSD3 and PSR are one vote from adoption. Five rules in them (name checks, spoofing refunds, anti-obstacle rules) matter for UAE and GCC open finance."
image: /news/psd3-psr-lessons-gcc-open-finance/hero.svg
imageAlt: "Cover reading PSD3 and the PSR: five lessons for GCC open finance, with five numbered tiles: check the name, price the spoofing scam, write the obstacles down, a dashboard on both sides, and define down. A footer notes the European Parliament plenary vote is indicatively set for 14 December 2026."
imageCaption: "Five rules from the EU payments package, read against UAE Open Finance. Sources: Council first-reading position on the PSR (doc. 8543/26), CBUAE Rulebook, AlTareq standards."
---

Europe's replacement for PSD2 is one vote from adoption. EU governments adopted their positions on the third Payment Services Directive (PSD3) and the new Payment Services Regulation (PSR) unanimously on 29 October ([PSR vote](https://data.consilium.europa.eu/doc/document/ST-15154-2026-INIT/en/pdf); [PSD3 vote](https://data.consilium.europa.eu/doc/document/ST-15152-2026-INIT/en/pdf)), and the European Parliament's economics committee backed both by wide margins on 1 December ([Agence Europe](https://agenceurope.eu/en/bulletin/article/13995/24/meps-recommend-final-adoption-of-payment-services-legislative-package); [@EP_Economics](https://x.com/EP_Economics/status/2127801115664118248)). The plenary vote is indicatively set for 14 December ([our coverage](/news/2026-12-02-psd3-and-psr-clear-the-european-parliaments-econ-c/)).

The timing matters for the Gulf. Qatar Central Bank's Open Banking Regulation (Governor's Decision No. 24 of 2026) took effect on 2 December ([Crowell](https://www.crowell.com/en/insights/client-alerts/qatars-open-banking-regulation-market-access-mandatory-platform-connectivity-and-customer-protection)) and was announced on 6 December ([Gulf Times](https://www.gulf-times.com/article/739602/business/qcb-issues-open-banking-regulation); [@QCBQATAR](https://x.com/QCBQATAR/status/2129455126075306451)). The rules license third-party providers and require in-scope data sharing and service initiation to go through a QCB-operated Open Banking Platform once QCB declares that platform operational ([our coverage](/news/2026-12-06-qatar-central-bank-issues-its-open-banking-regulat/)). The UAE is already live on AlTareq. Europe has run open banking under PSD2 since 2019, and the new texts write what it learned about PSD2's weak spots into law. Here are five of them, each read against what the UAE already has.

![Cover: five lessons from PSD3 and the PSR for GCC open finance](/news/psd3-psr-lessons-gcc-open-finance/hero.svg)

## What is being adopted, and when it bites

PSD3 repeals PSD2 and the second E-Money Directive. The PSR holds most of the conduct rules and applies directly in every member state. In the Council's text (Article 124), the PSR enters into force on the twentieth day after Official Journal publication and applies 21 months after that entry into force. Articles 51 and 58 (name check and its liability rule) apply 27 months after entry into force; Articles 92 and 118 apply from entry into force ([Council position, Article 124](https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1/en/pdf)). [FinTech Weekly](https://www.fintechweekly.com/magazine/articles/psd3-psr-final-vote-fraud-liability-timeline-2026) estimates that the main rules will apply between November 2028 and January 2029, depending on when the texts are published.

So Europe will not feel these rules for about two years. A GCC scheme writing its rules now can start with them.

![Timeline of PSD3 and the PSR from the June 2023 proposal to the indicative 14 December 2026 plenary, then application 21 months and the name check 27 months after entry into force](/news/psd3-psr-lessons-gcc-open-finance/timeline.svg)

## 1. Check the name on every transfer, not only some

The Council summarises the core fraud rule as a check that the IBAN matches the beneficiary's name before a credit transfer is executed ([statement of reasons](https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1-ADD-1/en/pdf)). Article 51 extends the Verification of Payee rules in Article 5c of Regulation (EU) No 260/2012 ([Regulation (EU) 2024/886](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R0886)) — already required for euro credit transfers (instant and non-instant) in the euro area since 9 October 2025 — to all credit transfers, including those outside that regulation. If a failed check leads to a defective payment, Article 58 makes the payer's provider refund the payer without delay. A payee's provider or a payment initiation provider whose failure caused it must then compensate the payer's provider.

AlTareq already has the tool. Confirmation of Payee lets a TPP check that an IBAN belongs to the named holder before a payment, and a Partial or No result must be shown to the payer ([AlTareq standards](https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/confirmation-of-payee/)). The lesson is about reach. In the UAE the name check is part of Open Finance payments. In the EU it will cover every credit transfer, whichever channel starts it.

## 2. Price the spoofing scam

The PSR's new liability rule targets impersonation. Suppose a scammer poses as a consumer's payment service provider, using channels that look like the provider's own, and talks the consumer into paying. If the consumer tells the provider without undue delay and reports the fraud to the police, Article 60 entitles them to a full refund. The provider has 15 business days from the notice and the police report to refund or justify a refusal, and it must prove fraud or gross negligence. Unauthorised payments must be refunded by the end of the next business day (Article 57) ([Council position](https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1/en/pdf)).

The UAE's baseline is Article 21 of the CBUAE Open Finance Regulation. It makes the initiating provider liable for non-execution or defective execution, and that provider must prove the transaction was correctly processed. The bank holding the account is also liable to the user, unless the loss came from the initiating provider ([CBUAE Rulebook](https://rulebook.centralbank.ae/en/rulebook/article-21-liability-unauthorised-transactions-defective-transactions-and-data-breaches-0)). The scheme's [Limitation of Liability Model](https://openfinanceuae.atlassian.net/wiki/spaces/OF/pages/124944402/Limitation+of+Liability+Model) prices specific failures, such as AED 500 for fraudulent or erroneous authentication by the bank. We found no scenario in it for a customer talked into paying by someone posing as their payment service provider. That gap is cheap to close while volumes are small.

## 3. Write the obstacles down

The Council says banks will be prohibited from creating "artificial technical obstacles, or discriminatory delays" for authorised TPPs ([statement of reasons](https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1-ADD-1/en/pdf)). Article 45 (*Prohibited obstacles to data access*) sets a non-exhaustive list of 12 examples, including extra TPP registrations and requiring strong customer authentication more often than in the bank's own channel. Article 50(5) adds that banks may not verify the consent a customer gave a TPP ([Council position](https://data.consilium.europa.eu/doc/document/ST-8543-2026-REV-1/en/pdf)).

The UAE has the principle. Article 17 of the regulation requires the bank to treat a TPP-initiated instruction as if the user had given it directly ([CBUAE Rulebook](https://rulebook.centralbank.ae/en/rulebook/open-finance-regulation-0)). One item on Europe's list is already settled here by design: the API Hub holds every consent, and banks rely on it rather than checking the consent themselves. Europe's experience is that a principle needs a list before it can be enforced. A list is something a certification test can check.

![Five rules from the EU payments package beside where UAE Open Finance stands on each](/news/psd3-psr-lessons-gcc-open-finance/five-lessons.svg)

## 4. A dashboard on both sides

Under Article 44, banks must provide a dashboard showing every ongoing open banking consent. Customers must be able to withdraw access free of charge and re-establish it within 48 hours, and withdrawn or expired consents must stay on record for two years. The dashboard may not use language that discourages customers from using TPPs.

Here the UAE is ahead by design. Every TPP must provide a Consent Management Interface, which complements the interfaces banks provide, and a revocation is sent straight to the API Hub ([AlTareq standards](https://nebras-open-finance.com/tech/tpp-standards/v2.1/consent/consent-management-interface/)). Because consents sit in one central store, both sides read the same state. What is worth copying from Europe is the conduct rule: no nudging and no dark patterns, written into the text.

## 5. Define "down" in law, then publish it

Article 39 says a bank's open banking interface is presumed unavailable when five consecutive requests get server errors or no response within 30 seconds. The interface must perform at least as well as the bank's own customer interface. The EBA must also set rules for publishing quarterly availability statistics.

The UAE has the definition at scheme level. Nebras sets a 99.5% monthly availability target for each bank's interface and counts a request as failed on a server error, a failed TLS connection or a timeout at the API Hub ([availability policy](https://nebras-open-finance.com/policy/ozone-connect-availability)). A separate policy sets 500 ms at the 95th percentile ([response-time policy](https://nebras-open-finance.com/policy/api-response-time)). What it does not do is publish the results: Nebras monitors each bank from the Hub's own logs, and the reviews stay private.

What is public is raw activity. AlTareq's public logs show 1,374,791 calls in November, up 63% on October's 842,969, and 9.0% of calls across full months returned an error. The same logs carry no environment label, and no public source reports uptime or latency ([Ecosystem Watch, 8 December](/observatory/watch/)). Publishing each bank's availability against the policy, as Europe will require, would turn that traffic into a service measure.

![Monthly API calls in UAE Open Finance public logs, June to November 2026, rising to 1,374,791 in November](/news/psd3-psr-lessons-gcc-open-finance/monthly-calls.svg)

## The GCC advantage

Europe is fixing a market built on bilateral bank interfaces. The UAE runs a central platform, and Qatar's rules now require one, so consent state, name checks and performance logs can sit in one place from the start. PSD3 and the PSR show which rules should go on top of that: who pays when the scam starts with someone posing as the payment service provider, what counts as an obstacle, and what counts as down. Those are policy decisions, and the Gulf can make them before 2028.

**Building on AlTareq or preparing for Qatar's platform?** Follow the [Ecosystem Watch](/observatory/watch/) for the weekly numbers, and [subscribe to the newsletter](/newsletter/) for one analysis like this each week.
