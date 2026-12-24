# Unseen change requests for a take-home interview

Use these as separate tickets. Start from a fresh branch. Before writing any code, send your reviewer a failing example and a prediction. Do not open the reference implementation until you can explain the failure. Have a peer change the fixture, repeat a request or change the order of arrival. Each ticket needs a brief design note, tests, a measured result and one limitation.

## Python and debugging

1. **Bounded history.** Read a one-pass iterator of (owner, event) pairs. Keep only the last three per owner. Interleave two owners with the same event ID. A second pass through the input must fail in your test double. Explain the memory bound as a function of owners.
2. **Fragile CSV.** Import rows containing a quoted comma, an empty count, leading zero identifiers and a duplicate header. Keep exact source line information. Reject ambiguous headers, distinguish missing from zero and keep accepted rows reproducible across runs.
3. **Partial line.** Feed a JSON lines decoder single bytes, including the UTF-8 bytes of a rupee symbol. A final incomplete line must be reported. Assert that every split of a two-line fixture emits exactly two records.
4. **Clock boundary.** Add an expiry rule to the approval store. Test one millisecond before, at and after expiry using an injected clock. Reopen the database and repeat. Describe why a process-relative monotonic value cannot be stored as a cross-restart timestamp.
5. **Slow reader.** Create two asynchronous fakes, one blocked and one immediate. Cancel their parent. Prove no background task still holds a semaphore permit. Supply separate timings for queue wait and active work.
6. **Stable top k.** Rank a stream by score descending, then ID ascending. Preserve first arrival for complete ties. Test negative scores, k larger than input and invalid numeric values. Compare the full-sort answer with a bounded heap on 100 seeded inputs.
7. **Duplicate import.** Interrupt ingestion after the first row of a two-row update. Reopen the database. Show an unchanged first row after rollback. Fix the bad second row and retry without duplicating history.
8. **Library shadowing.** In an isolated scratch project, explain why naming a local module like a dependency changes the import. Report the actual module file, interpreter path and working directory. Demonstrate the clean checkout passing without editor-specific search paths.
9. **Unexpected precision.** Compare fractional per-call prices using integer micro-units and decimal arithmetic. Round only at invoice level. Construct one input on which per-request rounding changes the total. Document the rounding convention.
10. **Malformed stream.** Use a fake provider returning a valid first word followed by a truncated object. Test both a timeout before content and the same timeout after content. Save the terminal events and explain why the fallback paths differ.

## SQL

Create accounts(id), cases(shop, id, opened_at), events(shop, case_id, seq, at, status, latency_ms) and reviews(shop, case_id, reviewer, verdict). Use UTC timestamps and a two-column case key. Include a shop with no cases, a case with no events, tied timestamps, two reviewers for one case and a null latency. All joins must preserve tenant identity.

1. **Latest status.** Return one row per case. Break ties by sequence. Keep cases with no events and mark them pending. Compare a window function with an aggregate join on a timestamp tie.
2. **Inflated counts.** Count approved cases after a join to reviews. Start with two reviewers and three events for one case. Explain the six rows and show a query that returns one case.
3. **Time to first success.** Find minutes from opening to first successful event. Retain unresolved cases with a null result. Reject negative durations as bad data.
4. **Daily cohorts.** Compute same-day success by opening date. Freeze the observation cutoff. Exclude partial observation windows and explain how a late event would change an older report.
5. **Consecutive failures.** Find runs of at least three failures within a case. Show two failures followed by a success and another failure do not count as a run.
6. **SLO report.** Produce nearest-rank p95 per shop and count timeouts separately. Compare with a version that counts a timeout as infinite latency. State the denominator in both.
7. **Retry deduplication.** Add an operation ID and charge. Keep the earliest successful charge for each scoped operation. Flag two incompatible charges for the same operation.
8. **Zero-activity report.** Return every account with no successful case using NOT EXISTS. Add an event with null case ID. Explain how a naive NOT IN expression can hide rows.
9. **Point-in-time features.** Compute the number of earlier failures visible at case opening. Insert a future success and prove it cannot change the feature. Add an index and inspect the execution plan.
10. **Incremental export.** Page through ordered events using (at, seq, shop, case_id). Resume after a crash at a boundary where multiple rows share a timestamp. Compare emitted keys with one complete snapshot.

## AI service design

1. **Mixed languages.** Label Hindi, English and code-switched versions of five questions with the same source ID. Keep translations together during splitting. Compare a character baseline with a multilingual encoder. Report a separate failure slice for unsupported languages.
2. **Ambiguous dates.** The same policy appears in two versions. A customer asks about a purchase before the change. Scope the query by effective time, store the selected revision and show both a historical query and a current query.
3. **Competing evidence.** Two authorized records disagree on the same field. Make the service request clarification. Record the conflicting IDs in a restricted audit event. Retest after one is revoked.
4. **Long document.** Label answers across a page break. Compare a fixed window, a heading boundary and a table-aware split. Hold the total prompt budget constant. Report both pre-packing and post-packing coverage.
5. **Judge calibration.** Collect two independent human labels on an answer sample. Separate ambiguity from error. Compare automated acceptance against an adjudicated set. Report false acceptance among bad cases and the raw counts.
6. **Cache isolation.** Two users share a shop and have different grants. Reuse an identical question, revoke one source and replay it. Prove that neither a summary nor the answer cache serves stale text.
7. **Provider migration.** Use a saved response for each schema. Normalize event framing, roles and terminal states. Simulate missing usage data. Separate estimated cost from billed cost and record which backend produced the accepted answer.
8. **Queue overload.** At 30 arrivals per second, a pool serves 20. Compute the backlog after one minute, then compare admission caps, asynchronous scheduling and priority shedding. Measure cancelled work alongside accepted work.
9. **Partial regional outage.** A failover site has an older index. Design a rule for which queries may safely cross regions. Include an explicit stop when access policy revisions differ. Describe reconciliation and rollback.
10. **Reproducible handover.** Give a colleague only the release record and a clean checkout. They must start the service, trace a refusal, reproduce one incident, revert a bad revision and present a cost per correct outcome without your intervention.

## Scoring

Award two points for each of five observable results. A reviewer can reproduce the failure. The patch handles normal and boundary cases. Tests fail against the old behaviour. Performance or quality is measured against a baseline. The author can defend a rejected alternative and a rollback. Revisit any task below eight points. A scope violation or duplicated irreversible effect blocks sign-off regardless of score.