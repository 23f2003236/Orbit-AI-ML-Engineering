registerChapter({
  "id": "dataquality",
  "level": "L2",
  "name": "Real-World Datasets & Data Quality",
  "icon": "",
  "desc": "Turn raw campaign records into a documented dataset with a trustworthy time boundary.",
  "synopsis": "Turn raw campaign records into a documented dataset with a trustworthy time boundary.",
  "intro": [
    "Turn raw campaign records into a documented dataset with a trustworthy time boundary.",
    "List three things you learn only after a customer answers the phone.",
    "Decision time → eligible inputs → mature labels → frozen split",
    "pandas:9",
    "stats:2"
  ],
  "lessons": [
    {
      "title": "From a business question to a training row",
      "tags": [
        "prediction time",
        "grain",
        "horizon"
      ],
      "definition": "A prediction contract specifies the decision, the unit being scored, the available evidence and when the outcome becomes observable.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A team can call 100 customers tomorrow. “Predict subscriptions” leaves important choices open. Are we ranking customers or calls? Does a renewal count? Is a subscription next month a success? Write a sentence a reviewer can refute. At 09:00 each day, rank each eligible customer once by the chance of a new subscription in the next seven days."
        },
        {
          "h": "Separate event, availability and outcome time"
        },
        {
          "p": "An event from Monday can enter the warehouse on Wednesday. A Tuesday decision cannot use that record. Keep event time and available time separately. Here days are integer boundaries. At the start of day 10 we know only events before day 10 that have already arrived. A row scored at day 10 matures at day 17 if the outcome feed is complete."
        },
        {
          "table": {
            "head": [
              "Field",
              "Available",
              "Role"
            ],
            "rows": [
              [
                "Prior visits",
                "Before ranking",
                "Candidate feature"
              ],
              [
                "Call duration",
                "After call",
                "Audit only"
              ],
              [
                "New subscription",
                "Within 7 days",
                "Outcome"
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "# Define events as (event_time, available_time, kind) tuples\nevents = [(6, 7, \"visit\"), (8, 12, \"payment\"), (10, 10, \"call\")]\ncutoff, horizon = 10, 7\n# Keep only events that occurred before cutoff and were available by cutoff\nknown = [kind for at, seen, kind in events if at < cutoff and seen <= cutoff]\nprint(known)\n# Check whether each candidate day is past the cutoff + outcome horizon\nfor today in [16, 17]:\n    print(today, \"mature\" if today >= cutoff + horizon else \"pending\")",
          "label": "Separate event, availability and outcome time",
          "lang": "python",
          "verify": "run",
          "out": "['visit']\n16 pending\n17 mature"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Only the visit qualifies. A missing outcome during the pending period is unknown. Treating it as zero makes the newest rows appear artificially negative. If outcomes arrive two days late, move the maturity cutoff forward by two more days."
        },
        {
          "task": "Two calls target the same customer today. How many rows should this contract create?",
          "solution": "One. Aggregate eligible history before ranking and retain the original call events for audit."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Will a high response score prove the call caused a conversion?",
              "a": "No. Customers who would have subscribed anyway can score highly. Measuring incremental benefit needs a credible comparison, such as randomized contact assignment."
            },
            {
              "q": "A payment occurred yesterday but arrived tomorrow. Can it enter today’s training snapshot?",
              "a": "Exclude it. Both the event and its visibility must satisfy the historical decision boundary."
            }
          ]
        },
        {
          "hw": [
            "Two calls target the same customer today. How many rows should this contract create?",
            "Write a test for this claim. A historical event that arrives late must be excluded even when its event date is old."
          ]
        }
      ],
      "check": [
        "A payment occurred yesterday but arrived tomorrow. Can it enter today’s training snapshot?",
        "Exclude it",
        "Include it by event date",
        "Both the event and its visibility must satisfy the historical decision boundary.",
        1
      ],
      "quiz": [
        "From a business question to a training row",
        [
          "Define who gets scored and freeze the information visible then.",
          "Start with every outcome column and let regularization select.",
          "Use the last recorded state for all historical rows."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 4,
        "guide": {
          "4": "A historical event that arrives late must be excluded even when its event date is old."
        }
      }
    },
    {
      "title": "Provenance, permissions and a dataset card",
      "tags": [
        "provenance",
        "data dictionary",
        "versions"
      ],
      "definition": "A dataset card records how data was collected, what each column means, which uses are permitted and where the sample may fail.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Two analysts received a file called customers.csv. One copy treats blank as no response. The other treats blank as pending. Matching filenames hide a change in meaning. Record source URL, retrieval date, release, permitted uses, owner, target population and exclusions before combining extracts."
        },
        {
          "h": "Make the contract executable"
        },
        {
          "p": "Preserve identifiers as text and document units. Count unexpected fields before silently dropping them. Here the score consumes only historical minutes. A new export contains seconds and a contact field. Reject the change at ingestion, keep the source private and log only column names and counts."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "# Specify required schema columns for the data contract\nrequired = {\"customer_id\", \"prior_minutes\", \"as_of\"}\ndef audit(columns):\n    actual = set(columns)\n    # Return missing required columns and unexpected extra columns\n    return sorted(required - actual), sorted(actual - required)\n# Test against a drifted schema and a conforming schema\nprint(audit([\"customer_id\", \"prior_seconds\", \"as_of\", \"contact\"]))\nprint(audit(sorted(required)))\n# Verify zero-padded string IDs are not coerced to plain integers\nassert \"001\" != \"1\"",
          "label": "Make the contract executable",
          "lang": "python",
          "verify": "run",
          "out": "(['prior_minutes'], ['contact', 'prior_seconds'])\n([], [])"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Renaming seconds to minutes without converting values scales the feature by sixty. Exclude direct contact details from a modelling extract unless the task specifically requires them and the use is authorized. Store the transformation version alongside the immutable input revision."
        },
        {
          "task": "The same filename now has twice as many rows and no new columns. What should you record?",
          "solution": "Check the source revision, export filters, date range, key uniqueness and units. Save a new manifest before comparing outcomes."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "What would a teammate need to recreate your data?",
              "a": "A versioned source, selection query, dictionary, allowed purpose, transformation code, split specification and validation counts."
            },
            {
              "q": "Which field distinguishes a new cohort from duplicated deliveries?",
              "a": "A stable decision key paired with the collection window distinguishes a new cohort from duplicated deliveries. A repeated decision key can describe a retry, whereas a later decision window can represent a legitimate new observation."
            }
          ]
        },
        {
          "hw": [
            "The same filename now has twice as many rows and no new columns. What should you record?",
            "Write a test for this claim. The two set differences distinguish missing requirements from added fields."
          ]
        }
      ],
      "check": [
        "Which field distinguishes a new cohort from duplicated deliveries?",
        "Stable decision key plus collection window",
        "File modification time alone",
        "A repeated decision key can describe a retry. A later decision window can represent a legitimate new observation.",
        1
      ],
      "quiz": [
        "Provenance, permissions and a dataset card",
        [
          "Record origin, collection rules, restrictions and field meanings.",
          "Store package versions as the only provenance.",
          "Copy identifiers into an unrestricted sample for review."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "5": "The two set differences distinguish missing requirements from added fields."
        }
      }
    },
    {
      "title": "Audit keys, duplicates and join fan-out",
      "tags": [
        "grain",
        "joins",
        "deduplication"
      ],
      "definition": "Fan-out occurs when one decision joins to several rows and receives extra weight in an aggregate or training loss.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "A customer made one purchase and opened three tickets. A raw join repeats the full order value three times. The same effect during training gives frequent callers more weight even when the model never sees ticket ID. First decide whether duplicates are retries, revisions or valid events."
        },
        {
          "h": "Aggregate before joining"
        },
        {
          "p": "The decision table has unique customer IDs. Events have their own IDs and can repeat across exports. Deduplicate identical event IDs, surface conflicting payloads and aggregate at the target grain. A left join keeps customers who have never contacted support."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "from collections import Counter\n# Order totals keyed by account ID, and raw event log with duplicates\norders = {\"A\": 80, \"B\": 20}\nevents = [(\"x\", \"A\"), (\"x\", \"A\"), (\"y\", \"A\")]\nseen = {}\n# Deduplicate events while rejecting conflicting owner assignments\nfor event, owner in events:\n    if event in seen and seen[event] != owner:\n        raise ValueError(\"conflicting event\")\n    seen[event] = owner\n# Pre-aggregate event counts per owner before joining onto orders\ncounts = Counter(seen.values())\nrows = [(k, price, counts[k]) for k, price in orders.items()]\n# Verify the join preserved total order revenue without fan-out\nassert sum(r[1] for r in rows) == sum(orders.values())\nprint(rows)",
          "label": "Aggregate before joining",
          "lang": "python",
          "verify": "run",
          "out": "[('A', 80, 2), ('B', 20, 0)]"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "A contributes two distinct tickets and one amount. B contributes zero tickets and one amount. In pandas, add validate=\"one_to_one\" after aggregation. Include account or tenant in a composite key if identifiers are only locally unique."
        },
        {
          "task": "Add (\"x\", \"B\") to the events. Is keeping the last row defensible?",
          "solution": "It changes ownership without evidence. Quarantine or apply a documented revision rule and retain both source locations."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "When is a one-to-many join correct?",
              "a": "When the output unit is an event. Parent-level measures still need aggregation at the correct grain."
            },
            {
              "q": "Revenue doubles after a join while the unique customer count stays fixed. What do you inspect?",
              "a": "Inspect matches per original row. Distinct customer count can hide repeated purchases, so reconcile the original monetary total and per-key multiplicity."
            }
          ]
        },
        {
          "hw": [
            "Add (\"x\", \"B\") to the events. Is keeping the last row defensible?",
            "Write a test for this claim. Conflicting payloads for the same key must trigger a review."
          ]
        }
      ],
      "check": [
        "Revenue doubles after a join while the unique customer count stays fixed. What do you inspect?",
        "Matches per original row",
        "The plot axis first",
        "Distinct customer count can hide repeated purchases. Reconcile the original monetary total and per-key multiplicity.",
        1
      ],
      "quiz": [
        "Audit keys, duplicates and join fan-out",
        [
          "Check multiplicity and reconcile totals at the target grain.",
          "Use DISTINCT on equal prices.",
          "Always drop rows without matches."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "7": "Conflicting payloads for the same key must trigger a review."
        }
      }
    },
    {
      "title": "EDA that changes a decision",
      "tags": [
        "missingness",
        "EDA",
        "sensitivity"
      ],
      "definition": "Exploratory analysis tests plausible explanations for patterns before committing to a feature or model.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Observed waiting time fell after a new reporting system arrived. The new system also drops more measurements. Plot distributions and counts by period and source. Use training data for these decisions. A single average cannot tell you whether the slowest cases disappeared."
        },
        {
          "h": "Bound the effect of missing values"
        },
        {
          "p": "Assume wait lies between zero and sixty minutes by contract. Compute the observed mean and then assign all unknowns the lower and upper bounds. A real zero still counts. If the resulting change interval crosses zero the evidence permits both improvement and deterioration."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "def bounds(rows, cap=60):\n    # Filter out None entries to isolate observed measurements\n    valid = [v for v in rows if v is not None]\n    if not rows or not valid:\n        raise ValueError(\"insufficient observations\")\n    missing = len(rows) - len(valid)\n    # Return observed mean, zero-imputed lower bound, and cap-imputed upper bound\n    return sum(valid)/len(valid), sum(valid)/len(rows), (sum(valid)+cap*missing)/len(rows)\n# Compare a complete baseline against a period containing missing values\nbefore = bounds([10, 20, 30, 20])\nafter = bounds([0, 10, None, None])\nprint(before, after)\n# Compute worst-case and best-case bounds on the change between periods\nprint(\"change\", after[1]-before[2], after[2]-before[1])",
          "label": "Bound the effect of missing values",
          "lang": "python",
          "verify": "run",
          "out": "(20.0, 20.0, 20.0) (5.0, 2.5, 32.5)\nchange -17.5 12.5"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "The complete-case mean drops from 20 to 5. With the stated cap, the actual change ranges from −17.5 to +12.5. Investigate the measurement pipeline. Imputing a median can be useful for a predictor but cannot establish that the service improved."
        },
        {
          "task": "Repeat with a cap of 120 minutes. What happens to the conclusion?",
          "solution": "The upper change increases to 42.5. The lower bound stays fixed. The sign remains uncertain."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Which EDA artifacts belong in the report?",
              "a": "A distribution with counts, a missingness breakdown, a clearly stated assumption and one decision that changes under sensitivity analysis."
            },
            {
              "q": "Which baseline reveals a change in measurement reliability?",
              "a": "Missing fraction by source and period reveals a change in measurement reliability; the post-imputation distribution hides the records that never arrived."
            }
          ]
        },
        {
          "hw": [
            "Repeat with a cap of 120 minutes. What happens to the conclusion?",
            "Write a test for this claim. Zero belongs in the observed sample. Filtering by truthiness would remove it."
          ]
        }
      ],
      "check": [
        "Which baseline reveals a change in measurement reliability?",
        "Missing fraction by source and period",
        "Only the post-imputation mean",
        "The post-imputation distribution hides the records that never arrived.",
        1
      ],
      "quiz": [
        "EDA that changes a decision",
        [
          "Compare plausible bounds before claiming a change.",
          "Treat every missing duration as an instantaneous response.",
          "Impute on the full dataset before setting a holdout."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "2": "Zero belongs in the observed sample. Filtering by truthiness would remove it."
        }
      }
    },
    {
      "title": "Sampling, coverage and selection bias",
      "tags": [
        "sampling",
        "selection bias",
        "weights"
      ],
      "definition": "Selection bias arises when observed examples differ systematically from the population receiving predictions.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "The call team previously selected its most promising customers. You only observe outcomes for those selected. An accurate model on that group can still fail on new regions. Compare counts and coverage to a separate roster of eligible customers before trusting a random holdout."
        },
        {
          "h": "Reweight a measured mixture"
        },
        {
          "p": "Suppose established customers have 90% success and new customers have 50%. The evaluation sample is 90% established, but traffic is evenly split. Standardize to the target proportions while stating the assumption that each group rate generalizes."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "# Observed success rates within each customer segment\nrates = {\"established\": .9, \"new\": .5}\ndef standardize(mix):\n    # Ensure target segment weights sum to 1\n    if abs(sum(mix.values()) - 1) > 1e-9:\n        raise ValueError(\"invalid proportions\")\n    # Reweight segment rates to match the target population mixture\n    return sum(weight * rates[group] for group, weight in mix.items())\n# Compare an established-heavy mix against an equal 50/50 mix\nprint(round(standardize({\"established\": .9, \"new\": .1}), 2))\nprint(standardize({\"established\": .5, \"new\": .5}))",
          "label": "Reweight a measured mixture",
          "lang": "python",
          "verify": "run",
          "out": "0.86\n0.7"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "The same conditional results imply 86% in the sample and 70% in deployment. Reweighting cannot recover a missing group or correct a hidden within-group difference. A low-volume group with a large weight adds uncertainty. Report counts beside the adjusted result."
        },
        {
          "task": "Traffic includes a third group with no historical outcomes. How should you score it?",
          "solution": "Report missing coverage. Collect representative labels before projecting a combined estimate."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Why can a random split still mislead?",
              "a": "Both sides can share the same collection bias and omit the population that matters next."
            },
            {
              "q": "Only contacted customers have labels. How should uncontacted customers enter evaluation?",
              "a": "Track them as unobserved rather than negative, because absence of a measurement is not evidence of a negative outcome."
            }
          ]
        },
        {
          "hw": [
            "Traffic includes a third group with no historical outcomes. How should you score it?",
            "Write a test for this claim. The target mixture determines how much each observed rate contributes."
          ]
        }
      ],
      "check": [
        "Only contacted customers have labels. How should uncontacted customers enter evaluation?",
        "Track them as unobserved",
        "Label them all negative",
        "Absence of a measurement is not evidence of a negative outcome.",
        1
      ],
      "quiz": [
        "Sampling, coverage and selection bias",
        [
          "Estimate performance under an explicit target mix.",
          "Randomly duplicate rare rows until missing populations appear.",
          "Use the dominant group rate for all new customers."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 7,
        "guide": {
          "7": "The target mixture determines how much each observed rate contributes."
        }
      }
    },
    {
      "title": "Label guidelines and disagreement",
      "tags": [
        "annotation",
        "label noise",
        "agreement"
      ],
      "definition": "An annotation protocol defines the evidence required for a label, an abstention rule and a procedure for resolving disagreements.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Your team trains a refund router. “Where is my money?” might refer to a delayed refund or a failed payment. Write positive, negative and ambiguous examples. Give two reviewers the same sample and hide each other’s answers. Keep uncertainty distinct from a negative label."
        },
        {
          "h": "Measure agreement before adjudication"
        },
        {
          "p": "Raw agreement counts exact matches. Cohen’s kappa subtracts the agreement expected from the two marginal distributions. Here both reviewers use two labels. If expected agreement reaches one, the denominator vanishes. Report the constant-label case explicitly."
        },
        {
          "math": "\\kappa = (p_o-p_e)/(1-p_e)",
          "mcap": "Observed agreement adjusted for expected agreement."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "from collections import Counter\n# Independent label assignments from two annotators\na = [\"refund\",\"refund\",\"other\",\"other\",\"other\",\"other\"]\nb = [\"refund\",\"other\",\"other\",\"other\",\"other\",\"other\"]\nn = len(a)\n# Compute raw observed agreement rate across paired items\nagree = sum(x == y for x,y in zip(a,b,strict=True))/n\nca, cb = Counter(a), Counter(b)\n# Estimate expected agreement by chance from marginal label counts\nchance = sum(ca[k]*cb[k] for k in ca)/n**2\n# Compute Cohen's kappa when chance agreement is below 1\nkappa = (agree-chance)/(1-chance) if chance < 1 else None\nprint(round(agree,3), round(kappa,3) if kappa is not None else None)\n# List item indices where the two annotators disagreed\nprint([i for i,(x,y) in enumerate(zip(a,b)) if x != y])",
          "label": "Measure agreement before adjudication",
          "lang": "python",
          "verify": "run",
          "out": "0.833 0.571\n[1]"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Five of six decisions agree. The disagreement at index one merits review even if overall agreement seems adequate. Preserve the original votes, adjudicator rationale and guideline revision. Recheck a fresh sample after clarifying a rule."
        },
        {
          "task": "Two reviewers always choose other. Is kappa one?",
          "solution": "It is undefined because chance agreement is also one. Deliberately sample informative examples and disclose the sampling policy."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "Does high agreement prove the labels are correct?",
              "a": "Reviewers can share a biased rule. Check against independently verified outcomes and inspect disagreements by category."
            },
            {
              "q": "How do you measure the effect of a guideline change?",
              "a": "Independently label a fresh sample before and after the change. Adjudication overwrites disagreements and makes a repeat score misleading."
            }
          ]
        },
        {
          "hw": [
            "Two reviewers always choose other. Is kappa one?",
            "Write a test for this claim. Compute expected agreement from both reviewer marginals, including imbalanced labels."
          ]
        }
      ],
      "check": [
        "How do you measure the effect of a guideline change?",
        "Independently label a fresh sample",
        "Recount adjudicated labels as reviewer votes",
        "Adjudication overwrites disagreements and makes a repeat score misleading.",
        1
      ],
      "quiz": [
        "Label guidelines and disagreement",
        [
          "Preserve votes and resolve ambiguous cases explicitly.",
          "Use model confidence as the final human label.",
          "Replace all disagreements with the majority class."
        ],
        0
      ],
      "workshop": {
        "block": 6,
        "line": 9,
        "guide": {
          "9": "Compute expected agreement from both reviewer marginals, including imbalanced labels."
        }
      }
    },
    {
      "title": "Leakage investigation and a split manifest",
      "tags": [
        "leakage",
        "purging",
        "holdout"
      ],
      "definition": "A split manifest fixes row membership and records why each row was assigned or excluded.",
      "mins": 24,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Predicting future calls for returning customers and predicting outcomes for entirely new customers are different experiments. Choose the question first. Chronology protects a future-facing test. A group split protects a new-customer test. A combined design may require discarding overlapping histories."
        },
        {
          "h": "Purge labels that are still in flight"
        },
        {
          "p": "At day 20 the training job knows only outcomes that have matured. A decision on day 18 with a seven-day horizon has a future label even though its features are historical. Store that row as purged. Produce deterministic IDs and record the cutoff, horizon, timezone and source version."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "code": "# Sample records with event-day timestamps\nrows = [(\"a\", 10), (\"b\", 13), (\"c\", 18), (\"d\", 20), (\"e\", 22)]\ndef split(day, cutoff=20, horizon=7):\n    # Route records at/after cutoff to test, and purge labels still in flight\n    if day >= cutoff:\n        return \"test\"\n    return \"train\" if day + horizon <= cutoff else \"purged\"\n# Build split manifest and verify every record is assigned\nmanifest = {key: split(day) for key, day in rows}\nassert len(manifest) == len(rows)\nprint(manifest)",
          "label": "Purge labels that are still in flight",
          "lang": "python",
          "verify": "run",
          "out": "{'a': 'train', 'b': 'train', 'c': 'purged', 'd': 'test', 'e': 'test'}"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Day 13 is the latest eligible training decision. Day 20 belongs to the test block. Fit encoders, imputers and thresholds inside development data. Freeze a separate validation boundary using the same rule before making modelling choices."
        },
        {
          "task": "If delivery of labels takes another two days, what is the last training day?",
          "solution": "Day 11. The horizon and reporting delay together consume nine days."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "How would you catch a future join in CI?",
              "a": "Append a future event and assert that every historical feature and split assignment remains unchanged."
            },
            {
              "q": "A feature tracks the final resolution of a case. Its column has no missing values. Should you use it at opening?",
              "a": "Exclude it until availability at opening is proven, because completeness says nothing about what the system knew at opening."
            }
          ]
        },
        {
          "hw": [
            "If delivery of labels takes another two days, what is the last training day?",
            "Write a test for this claim. No training label may mature beyond the snapshot cutoff."
          ]
        }
      ],
      "check": [
        "A feature tracks the final resolution of a case. Its column has no missing values. Should you use it at opening?",
        "Exclude it until availability is proven",
        "Keep it because it is complete",
        "Completeness says nothing about what the system knew at opening.",
        1
      ],
      "quiz": [
        "Leakage investigation and a split manifest",
        [
          "Freeze membership, including rows excluded by label delay.",
          "Fit once on every row before splitting.",
          "Choose the split yielding the highest score."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 6,
        "guide": {
          "6": "No training label may mature beyond the snapshot cutoff."
        }
      }
    },
    {
      "title": "Lab · Audit the Bank Marketing dataset",
      "tags": [
        "UCI",
        "campaigns",
        "data card"
      ],
      "definition": "An audit turns a raw export into a reproducible feature contract and a chronological split with explicit limitations.",
      "mins": 55,
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "p": "Use the UCI Bank Marketing archive. Extract bank.zip and use the older, date-ordered bank-full.csv with 45,211 rows. Leave the source unchanged. The smaller random sample cannot support this chronological exercise. Run the lab without a file for a six-row parser rehearsal, then run python lab_dataquality.py bank-full.csv in the extracted folder."
        },
        {
          "h": "Choose features before the call"
        },
        {
          "p": "The task is pre-call ranking for records like those in the campaign. Call duration arrives after the conversation. The campaign count includes the current contact. Use a conservative allowlist of prior campaign information only. The sentinel −1 for pdays in this file means no earlier contact. The additional dataset uses different conventions."
        },
        {
          "sources6": "<a href=\"https://archive.ics.uci.edu/dataset/222/bank%2Bmarketing\" target=\"_blank\" rel=\"noopener\">UCI Bank Marketing · Moro, Rita and Cortez · dataset and attribution</a>"
        },
        {
          "flow": [
            [
              "Audit",
              "Validate rows"
            ],
            [
              "Freeze",
              "Record boundaries"
            ],
            [
              "Compare",
              "Check leakage in validation"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "setup": "dataquality"
        },
        {
          "code": "import csv, sys, json\nfrom pathlib import Path\nfrom collections import Counter\nfrom io import StringIO\n# Inline Bank Marketing sample rows used when no CSV path argument is given\nsample = \"\"\"previous;pdays;poutcome;duration;y\n0;-1;unknown;110;no\n2;15;failure;65;no\n1;32;success;400;yes\n0;-1;unknown;60;no\n1;10;failure;88;no\n2;45;success;500;yes\"\"\"\n# Open either the CLI-provided CSV path or the inline sample buffer\nreal = len(sys.argv) > 1\nsrc = Path(sys.argv[1]).open(encoding=\"utf-8-sig\", newline=\"\") if real else StringIO(sample)\nwith src:\n    reader = csv.DictReader(src, delimiter=\";\")\n    cols = reader.fieldnames or []\n    # Select only pre-call features, excluding post-call leakage column 'duration'\n    features = [\"previous\", \"pdays\", \"poutcome\"]\n    if len(set(cols)) != len(cols) or not set(features+[\"duration\",\"y\"]) <= set(cols):\n        raise ValueError(\"check release and header\")\n    rows = list(reader)\n# Verify exact row count when running against the full original dataset\nif real and len(rows) != 45211:\n    raise ValueError(\"expected original bank-full.csv\")\n# Validate schema completeness, binary target values, and numeric bounds per row\nfor i, r in enumerate(rows, 2):\n    if None in r or None in r.values() or r[\"y\"] not in (\"yes\",\"no\"):\n        raise ValueError(f\"malformed row {i}\")\n    if int(r[\"previous\"]) < 0 or int(r[\"pdays\"]) < -1:\n        raise ValueError(f\"check history on row {i}\")\n# Partition rows chronologically into 60% train, 20% validation, and 20% test\nn = len(rows)\na, b = int(n*.6), int(n*.8)\nassert 0 < a < b < n and \"duration\" not in features\n# Emit split boundaries and training outcome counts as sorted JSON\nreport = dict(features=features, train=[0,a], validation=[a,b], test=[b,n],\n              train_outcomes=dict(Counter(r[\"poutcome\"] for r in rows[:a])))\nprint(json.dumps(report, sort_keys=True))",
          "label": "Choose features before the call",
          "lang": "python",
          "verify": "run",
          "out": "{\"features\": [\"previous\", \"pdays\", \"poutcome\"], \"test\": [4, 6], \"train\": [0, 3], \"train_outcomes\": {\"failure\": 1, \"success\": 1, \"unknown\": 1}, \"validation\": [3, 4]}"
        },
        {
          "h": "Read the result"
        },
        {
          "p": "Intervals include the left endpoint and exclude the right. Redirect the report to a new file with > split.json and add source version, file checksum and audit date. Full-file validation checks structure only. Inspect distributions on training records. No stable client ID is supplied, so this design cannot establish performance on unseen individuals. Ordered rows also cannot reconstruct exact outcome arrival times."
        },
        {
          "task": "Why can two identical records represent different people?",
          "solution": "The file lacks a customer key. Count duplicate patterns and investigate sensitivity before deleting legitimate repeated observations."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "iq": [
            {
              "q": "What belongs in the handoff?",
              "a": "Supply the dataset card, exclusions, split manifest, three training-only EDA findings and a test that fails if duration is added."
            },
            {
              "q": "How should duration enter the final feature matrix?",
              "a": "Exclude it. At decision time this value does not exist, so a model trained on duration can learn a shortcut unavailable to the caller."
            }
          ]
        },
        {
          "hw": [
            "Why can two identical records represent different people?",
            "Write a test for this claim. Use disjoint half-open ranges and retain the original source order."
          ]
        },
        {
          "h": "Reproduce the validation experiment"
        },
        {
          "p": "Download the field kit under Projects. Put the original bank-full.csv beside campaign.py, install pandas and scikit-learn, then run <code>python campaign.py bank-full.csv</code>. This compares three legal strategies to the deliberately leaky control. The test block is used only for the chosen fitted model."
        },
        {
          "table": {
            "head": [
              "Validation experiment",
              "Average precision",
              "Eligible at decision time"
            ],
            "rows": [
              [
                "Prior success rule",
                "0.1362",
                "Yes"
              ],
              [
                "Logistic regression",
                "0.1423",
                "Yes"
              ],
              [
                "Histogram boosting",
                "0.1165",
                "Yes"
              ],
              [
                "Logistic regression with duration",
                "0.3790",
                "No"
              ]
            ],
            "cap": "Reference run on the ordered UCI file, rows 27126 to 36167, zero-based. scikit-learn 1.8.0."
          }
        },
        {
          "p": "The apparently strongest method knows part of the future. Remove it from consideration. The linear model wins among eligible fitted candidates on this window. Compare the fraction of prior outcomes marked unknown across time before assuming that the validation result will transfer."
        }
      ],
      "check": [
        "How should duration enter the final feature matrix?",
        "Exclude it",
        "Set every future duration to the training median after learning from it",
        "At decision time this value does not exist. A model trained on duration can learn a shortcut unavailable to the caller.",
        1
      ],
      "quiz": [
        "Lab · Audit the Bank Marketing dataset",
        [
          "Audit pre-call inputs and preserve chronological order.",
          "Shuffle a date-ordered file before the temporal test.",
          "Treat repeated feature vectors as proven duplicate customers."
        ],
        0
      ],
      "workshop": {
        "block": 8,
        "line": 34,
        "guide": {
          "34": "Use disjoint half-open ranges and retain the original source order."
        }
      },
      "transfer": [
        "A file has 2,000 ordered rows. How many are in the last 20%?",
        "Multiply the total by 0.2.",
        400,
        "Rows 1600 through 1999 comprise 400 decisions."
      ]
    }
  ]
});
