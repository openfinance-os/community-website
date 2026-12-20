---
title: "What's Next in UAE Open Finance Standards: Portable KYC and Account Opening"
date: 2026-12-19
type: opinion
region: uae
country: "AE"
author: OpenFinance-OS
description: "What is on main, what is on the unratified v2.2-rc2 branch, and how the UAE Open Finance Account Opening API and OFP-018 frame portable KYC."
image: /news/uae-account-opening-standards-update/cover-revised.png
imageAlt: "Cover separating UAE Open Finance specifications published on main (v2.1) from unratified branch and proposal work. The published side includes the Account Opening API and an AEAccountIdType limit of 1 to 40 characters. The branch and proposals side includes the v2.1-errata3 AccountId change on PR #36, the unratified v2.2-rc2 release candidate, which is not for production, and OFP-018 Product Application Submission."
imageCaption: "Specifications published on main (v2.1) versus unmerged branch work and proposals in UAE Open Finance. Sources: Nebras-Open-Finance/api-specs (main and v2.2-rc2-nebras PR #36) and Nebras-Open-Finance/community-standards."
---

Most public discussion of AlTareq covers the live banking families: Bank Data Sharing, Payment Initiation, Confirmation of Payee, Products and Leads, and ATMs. The official OpenAPI source of truth, [Nebras-Open-Finance/api-specs](https://github.com/Nebras-Open-Finance/api-specs) on `main`, also contains another published `v2.1` file: the [UAE Account Opening API](https://github.com/Nebras-Open-Finance/api-specs/blob/main/dist/standards/v2.1/uae-account-opening-service-initiation-openapi.yaml). It is absent from the live TPP banking index on the community docs site ([nebras-open-finance.com](https://nebras-open-finance.com/tech/tpp-standards/v2.1/banking/), which explicitly notes it is not the official source of truth), and its `main` copy last changed on 28 April 2026.

To see where the standard is moving, you have to separate `main` from unmerged branch work and proposals. On `main`, Account Opening still caps `AEAccountIdType` at 1 to 40 characters with no pattern. On 8 December 2026, commit `eed19fd` on the unmerged `v2.2-rc2-nebras` branch (open [PR #36](https://github.com/Nebras-Open-Finance/api-specs/pull/36)) added a `v2.1-errata3` [Account Opening spec](https://github.com/Nebras-Open-Finance/api-specs/blob/v2.2-rc2-nebras/dist/standards/v2.1-errata3/uae-account-opening-service-initiation-openapi.yaml) raising `AccountId` to 1 to 100 base64url characters (`^[A-Za-z0-9_-]+$`), also recorded in [erratas-registry.ts](https://github.com/Nebras-Open-Finance/community-standards/blob/main/src/data/erratas-registry.ts). That same branch carries `v2.2-rc2` copies of Account Opening and FX Service Initiation alongside eight other TPP specs, but `v2.2-rc2` is an unratified release candidate that **must not be used for production**.

## Built around FX settlement

On `main`, the Account Opening API (`v2.1`, base path `/open-finance/account-opening/v2.1`; `v2.2-rc2` uses `/v2.2`) is explicitly scoped to FX: "Open an LFI account to complete an FX transaction." Under the published [UAE FX API](https://github.com/Nebras-Open-Finance/api-specs/blob/main/dist/standards/v2.1/uae-fx-service-initiation-openapi.yaml) (which supports `Spot`, `Remittance`, and `SpotAndRemittance` quotes), a customer may pick a quoting Licensed Financial Institution (LFI) where they hold no settlement account. If the LFI supports it (otherwise the FX path can return `AccountOpeningNotSupported`), the TPP calls `POST /accounts` using an OAuth2 `clientCredentials` token with scope `account-opening`.

Inside the request, `LinkedOperations` is an optional object containing the required string `FxQuoteId`. If the receiving bank needs interactive steps to finish the FX trade or account creation, it returns an optional `AccountOpeningRedirectUrl` in `Links`. While `LinkedOperations` is optional in schema, that alone does not establish a scheme decision to open general origination; the surrounding specification stays FX-focused.

## Portable, TPP-attested KYC and async status

`POST /accounts` requires a JWS-signed payload (`application/jwt`) and returns `201` (`application/jwt`). Its `Party` field uses `AEIdentityAssurance`, where `Claims` is a `oneOf` of retail `Claims` or `CorporateClaims` (OpenID Connect Core and Identity Assurance) and `Verification` is optional. Data can come from a customer's existing bank via a separate Bank Data Sharing consent (initiated by the TPP through PAR) or be collected manually by the TPP.

![Account Opening API flow: existing bank to TPP to receiving LFI with AEIdentityAssurance, DataSharingAudit, optional FxQuoteId, and status lifecycle](/news/uae-account-opening-standards-update/account-opening-flow-revised.png)

When a user edits pre-filled fields at the TPP, `DataSharingAudit` records each change using an RFC 9535 `JSONPath` (such as `$.Data.Party.GivenName`) and an `Action` (`Added`, `Updated`, or `Removed`). `OriginalValue` is optional and applies only to `Updated` or `Removed`; the array is omitted if nothing changed. Crucially, this audit is TPP-attested: the receiving bank does not verify the diff back against the existing bank.

For progress tracking, `GET /accounts/{AccountId}/status` returns `200` (unsigned JSON or signed JWT) across five `OpeningStatus` values: `Pending`, `AwaitingUserInput`, `AwaitingLFIProcesses`, `Rejected`, and `Completed`. `Completed` uses a distinct response shape requiring IBAN `AccountIdentifiers`, `Currency`, and `CreationDateTime`, and the spec defines no transition matrix. Webhooks can be updated via `PATCH /accounts/{AccountId}/subscription`, which takes a JSON request and returns `204` with no content. Because the `account-opening` token cannot fetch full account details, TPPs still need a separate Bank Data Sharing consent afterwards.

## OFP-018 and the origination debate

Proposal `OFP-018` (**Product Application Submission**, [ofp-018.vue](https://github.com/Nebras-Open-Finance/community-standards/blob/main/src/pages/proposals/ofp-018.vue)) explicitly cites Account Opening as its closest precedent. It introduces the "Host LFI" and "Candidate LFI" role names (terms not used in the Account Opening YAML itself) and extends user-edit source marking to retail current accounts, savings accounts, personal finance, and credit cards for individual customers, encrypting applicant payloads (JWE) to the Candidate LFI so the API Hub cannot read them.

Voting closed on 9 November 2026 with 3 votes in favour, 9 against (all from LFIs), and 1 abstaining ([ofp-018.outcome.vue](https://github.com/Nebras-Open-Finance/community-standards/blob/main/src/pages/proposals/ofp-018.outcome.vue)). Nebras recorded the outcome as optional for LFIs (`ratified: false`) and handed it over for `v2.2` specification. Today, the `v2.2-rc2` Products file still exposes only `GET /products` and `POST /leads`, and each receiving LFI keeps KYC, credit assessment, and final decisioning. Separately, draft Biometric Payments (`BioPay`) specs exist on unmerged [PR #37](https://github.com/Nebras-Open-Finance/api-specs/pull/37), but they remain proof-of-concept material rather than an issued release.

## What to build now versus what to watch

For production builds, target `api-specs` `main` (`v2.1`), where `AccountId` remains 1 to 40 characters. Do not copy `v2.2-rc2` JWT examples into `v2.1` code: `v2.2-rc2` types `aud` as a single string, whereas `v2.1` uses an array. Treat PR #36 (the 100-character base64url `AccountId` erratum) and `OFP-018` as watch items until they merge to `main` and land in ratified OpenAPI definitions.
