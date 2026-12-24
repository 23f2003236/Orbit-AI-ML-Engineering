# Ten portfolio briefs

## Tenant-aware support API

A returning customer wants the policy for their own shop. Start with one anonymous route on synthetic data and replace it with a scoped read. Draw the trust boundary and document the HTTP contract.

Replay a request with no key, an extra tenant field, a conflicting key and a valid south account. Include error responses, stream termination and a request after cancellation.

Require 401 for absent credentials, 422 for extra fields and zero cross-shop evidence. Report latency on 120 attempts and explain what changes across processes.

## Document intelligence

Index a Markdown policy and a multi-page document with a table. Save the source version, page, row and quoted offsets. Write a manifest of failed or scanned pages.

Change a value on page two. Reindex only the affected source. Prove the stale quote is gone. Route scans for OCR and manually compare totals against five sampled pages.

Show a before/after manifest, at least ten verified facts, two parse failures and exact source links. Describe merged cells, repeated headers and extraction limits.

## Research assistant

Decompose a question into three bounded reads. Store each excerpt and an unresolved list. Fuse BM25 and dense results, then compare a reranked run on the same questions.

Suppress one needed fact, add a contradictory revision and simulate a timeout. Distinguish evidence that was never retrieved from evidence the answer ignored.

Report all-required-source recall, citation precision and latency for each configuration. Include two complete traces and an abstention.

## Analytics assistant

Interview a mock analyst about what counts as open. Record the agreed metric, grain and timezone. Implement fixed intents and a clarifying question for ambiguous dates.

Add two event rows for one case and a second tenant with an identical local ID. Show a failed join and its repair. Compare every answer with hand-authored SQL.

Pass exact-result checks for totals, empty scopes, duplicates and missing values. Show the maximum work per query and how access is enforced.

## Voice support

Use approved local speech samples and hand transcripts. Run recognition, confirm high-impact fields and route the resulting question. Start with text fixtures if a model is unavailable.

Compare digits, mixed-language phrases and short silences. Replay the same transcript through the text baseline to isolate recognition errors.

Present word error rate, critical-field accuracy and median latency. Require confirmation before an action. Distinguish transcript-only checks from audio runs.

## Multimodal page search

Label five queries against ten approved pages. Compare an extracted-text search with a visual ranking. Preserve page IDs when combining results.

Insert a near-duplicate with the wrong amount and a chart without a text layer. Inspect the failure by query type and add a verification stage.

Report recall at three by query type. Include a correctly refused number, the retrieved page and its visual or textual evidence.

## Approval workflow

Propose a change, persist a task and request a reviewer decision. Use a file-backed store and versioned artifacts. Keep all actions inside a sandbox ledger.

Change the amount after approval, replay a message, expire an approval and restart after a pending action. Log one state transition per step.

Demonstrate a single committed effect and no unapproved effect. Supply the state diagram and a recovery procedure for an uncertain remote result.

## Evaluation service

Write a labelling guide. Have two people independently label a sample and record disagreements. Split by source document. Compare two releases on the same input IDs.

Make one release always refuse. Demonstrate where aggregate accuracy is misleading. Vary the cost of wrong answers and missed answers.

Publish the case manifest, paired differences, slice results, coverage floor and an automated stop rule. Save a new blind set after tuning.

## Model gateway

Implement one streaming client with a request deadline and per-call budget. Compare a deterministic fixture with an installed model using the same contract.

Inject an incomplete frame, a timeout before data, a timeout after data and a tool argument outside the schema. Track the last safely emitted byte.

Report first-token latency separately from full duration and explain fallback after partial output. Supply cost per successful task, counting retries.

## SaaS release rehearsal

Join the scoped API, database, background delivery and metrics in one local stack. Document the readiness check, versions and canary route. Define one service objective and one safety invariant.

Introduce a slower dependency and a revoked grant. Capture the trace and route traffic back. Test that queued work still understands the old schema.

Deliver a reproducible launch command, a dashboard query, an incident timeline, a rollback rehearsal and a short cost estimate for ten times the traffic.