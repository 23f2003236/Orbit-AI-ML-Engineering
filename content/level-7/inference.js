registerChapter({
  "id": "inference",
  "name": "LLM inference and context engineering",
  "desc": "Follow a request from token selection through decoding, validation, cost accounting and adaptation.",
  "level": "L7",
  "icon": "",
  "intro": [
    "Follow a request from token selection through decoding, validation, cost accounting and adaptation. The first document gives a rule and its exception. Additional passages may fit after a large candidate is skipped. Preserve priority order and report exclusions for diagnosis. Counts here are fixture values from a hypothetical tokenizer.",
    "Change the ranking so the exception lives in a separate document. Require linked clauses to enter as a group. Measure lost relevant sources as well as token use.",
    "Select evidence → Budget tokens → Decode response → Validate result",
    "llm:0",
    "transformers:1"
  ],
  "lessons": [
    {
      "title": "Pack evidence into a finite window",
      "definition": "A tokenizer maps input into model-specific IDs. Character counts are only estimates. Transformer blocks combine attention with token-wise transformations.",
      "mins": 18,
      "tags": [
        "Tokenization",
        "Transformers",
        "Self-attention",
        "Context window"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Tokenization",
                "A tokenizer maps input into model-specific IDs. Character counts are only estimates."
              ],
              [
                "Transformers",
                "Transformer blocks combine attention with token-wise transformations."
              ],
              [
                "Self-attention",
                "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions."
              ],
              [
                "Context window",
                "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A shared window allows 4096 tokens. Reserve 800 for output, 360 for instructions and 136 for the user and message wrapper. The remaining 2800 tokens fit four 700-token passages. If tools consume 350 tokens, only three complete passages fit. Rank first and avoid cutting a clause away from its exception."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "4096 total"
            ],
            [
              "Process",
              "1296 reserved"
            ],
            [
              "Check",
              "350 for tools"
            ],
            [
              "Result",
              "3 whole passages"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compute remaining context window and how many 700-token chunks fit\nfor tools in [0, 350]:\n    space = 4096 - 800 - 360 - 136 - tools\n    print(space, space // 700)",
          "out": "2800 4\n2450 3"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Token boundaries can change when strings are concatenated. A final count should run over the complete formatted request with the deployed tokenizer. Store separate counters for evidence, tools and output so shrinking the wrong component does not mask a retrieval problem."
        },
        {
          "sim": "packingAI"
        },
        {
          "task": "If instructions grow by 400 tokens with tools enabled, how many complete passages remain?",
          "solution": "2450 minus 400 leaves 2050 tokens. Two passages occupy 1400. A third would need 2100, exceeding the budget by 50."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What competes for context space?",
              "a": "Instructions, history, tool schemas, evidence, the request and output reserves. Count with the deployed tokenizer and log what was dropped."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A teacher writes five paraphrases of one failure. Can four train and one test?",
          "solution": "Keep all variants in the same split. Hold out different source documents or customer intents to avoid measuring memorized fixes."
        },
        {
          "bridge": "delivery:0",
          "name": "Budget device memory and test quantization"
        }
      ],
      "check": [
        "Which should change first if the fourth document contains the answer?",
        "Improve evidence ranking",
        "Remove the answer reserve",
        "Ranking controls what survives packing. Log excluded source IDs and test whether the answer-bearing span entered the final request.",
        1
      ],
      "quiz": [
        "Self-attention",
        [
          "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions.",
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates.",
          "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
        ],
        0
      ],
      "extra": [
        "Self-attention",
        "Self-attention weights permitted values by query-key compatibility. Causal decoding hides later positions.",
        [
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates.",
          "Transformer blocks combine attention with token-wise transformations.",
          "The context window bounds the sequence the model can use. Account for format overhead and output reserves."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Bind tools to each item of [0, 350]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Compute 4096 - 800 - 360 - 136 and tools before applying Sub. Track units or tensor dimensions, then write the result beside space.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Separate generation controls from speedups",
      "definition": "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths. Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
      "mins": 18,
      "tags": [
        "KV cache",
        "Temperature & top-p",
        "Reasoning models",
        "Prompt caching"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "KV cache",
                "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths."
              ],
              [
                "Temperature &amp; top-p",
                "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling."
              ],
              [
                "Reasoning models",
                "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency."
              ],
              [
                "Prompt caching",
                "Prompt caching can reuse compatible computation for an identical prefix across requests."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A stable policy precedes a changing question. Prefix reuse may save prefill computation, but the response still has to be generated. For probabilities .60, .25 and .15, a threshold of .80 includes two options. Renormalizing changes the first probability to about .706. This affects variation, not evidence quality."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Sorted probabilities"
            ],
            [
              "Process",
              "Keep .60"
            ],
            [
              "Check",
              "Include .25"
            ],
            [
              "Result",
              "Divide by .85"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Apply top-p (nucleus) cutoff at 0.80 and renormalize probabilities\np = [.60, .25, .15]\nkept = []\nfor v in p:\n    # Append highest-probability tokens in descending order\n    kept.append(v)\n    # Stop adding tokens once cumulative probability reaches 0.80\n    if sum(kept) >= .8: break\nprint([round(x/sum(kept),3) for x in kept])",
          "out": "[0.706, 0.294]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "How much memory can reuse consume? A simple cache estimate is 2 × layers × KV heads × head dimension × bytes × tokens per sequence. The factor two counts keys and values. Multiply by active sequences before adding allocator overhead."
        },
        {
          "task": "Use 2 layers, 4 KV heads, 8 values per head, 2 bytes each and 100 tokens. What is the raw estimate?",
          "solution": "2 × 2 × 4 × 8 × 2 × 100 = 25600 bytes. Query heads can outnumber KV heads, so inspect the actual architecture."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What does caching keys and values save?",
              "a": "The decoder reuses earlier projections. It still attends over earlier positions, and active requests consume cache memory."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A judge approves 98 of 100 answers. Two reviewers disagree on 12. What would you publish?",
          "solution": "Record the vote matrix and unresolved count. Adjudicate ambiguous labels before reporting judge error by severity and category."
        },
        {
          "bridge": "modelops:0",
          "name": "Build a provider adapter and real tool loop"
        }
      ],
      "check": [
        "Does lowering temperature repair a stale fact?",
        "Refresh and verify the evidence",
        "A deterministic answer must be current",
        "A high-probability error can repeat consistently. Compare exact answers against current references.",
        0
      ],
      "quiz": [
        "Reasoning models",
        [
          "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency.",
          "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
          "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths."
        ],
        0
      ],
      "extra": [
        "Reasoning models",
        "Reasoning-oriented models may spend extra inference computation on difficult tasks. Evaluate observable results and latency.",
        [
          "KV caching reuses attention keys and values during decoding. Memory grows with active sequence lengths.",
          "Positive temperature rescales logits. Top-p keeps a high-probability nucleus before sampling.",
          "Prompt caching can reuse compatible computation for an identical prefix across requests."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "1": "Evaluate [0.6, 0.25, 0.15] before assigning p. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate [] before assigning kept. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind v to each item of p. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Call kept.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Enter this branch only if sum(kept) >= 0.8 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary."
        }
      }
    },
    {
      "title": "Design an extraction contract",
      "definition": "System instructions describe the application’s intended task and constraints. Few-shot examples demonstrate edge cases with representative inputs and outputs.",
      "mins": 18,
      "tags": [
        "System prompts",
        "Few-shot prompting",
        "Structured outputs",
        "Function calling"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "System prompts",
                "System instructions describe the application’s intended task and constraints."
              ],
              [
                "Few-shot prompting",
                "Few-shot examples demonstrate edge cases with representative inputs and outputs."
              ],
              [
                "Structured outputs",
                "Structured output restricts shape and types. Business rules check meaning."
              ],
              [
                "Function calling",
                "Function calling proposes an operation and arguments for application code to validate."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "Extract a refund amount in cents. Show one valid receipt and one missing amount labelled unknown. A response of 700 has the right type but exceeds the 500 cents paid. Validate amount, ownership and refund state against server records. Extraction must never issue payment by itself."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Receipt"
            ],
            [
              "Process",
              "Validate type"
            ],
            [
              "Check",
              "Check paid amount"
            ],
            [
              "Result",
              "Require authorization"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Validate integer amount strictly (rejecting bools and out-of-range)\ndef admissible(x, paid):\n    return type(x) is int and 0 < x <= paid\nprint([admissible(x, 500) for x in [300,700,True,None]])",
          "out": "[True, False, False, False]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A good extractor separates syntax, type, semantic checks and authority. Parsing can succeed for true, whose Python type behaves numerically in some comparisons. The exact type check deliberately excludes it. An external write also needs an independently verified actor and remaining balance."
        },
        {
          "task": "The customer already received 350 of the original 500. Should a request for 300 pass?",
          "solution": "Only 150 remains. Compare against the verified remaining balance in an atomic operation. The demonstration checks only the original amount and should be extended."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What guarantees usable JSON?",
              "a": "Use supported schema constraints, parse strictly, validate types and business invariants, then handle refusals and truncated responses explicitly."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "The answer is correct but the agent sent two emails. How should the run score?",
          "solution": "Fail the action contract separately from answer quality. Assert the allowed trace and count real receiver effects under a retry."
        },
        {
          "bridge": "modelops:2",
          "name": "Structured outputs and model migration"
        }
      ],
      "check": [
        "Which output passes the amount rule for 500 paid?",
        "300",
        "700 because it is an integer",
        "Type checks are necessary but incomplete. Test zero, negative, Boolean and values above the verified maximum.",
        0
      ],
      "quiz": [
        "Structured outputs",
        [
          "Structured output restricts shape and types. Business rules check meaning.",
          "Few-shot examples demonstrate edge cases with representative inputs and outputs.",
          "Function calling proposes an operation and arguments for application code to validate."
        ],
        0
      ],
      "extra": [
        "Structured outputs",
        "Structured output restricts shape and types. Business rules check meaning.",
        [
          "System instructions describe the application’s intended task and constraints.",
          "Few-shot examples demonstrate edge cases with representative inputs and outputs.",
          "Function calling proposes an operation and arguments for application code to validate."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 2,
        "guide": {
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Return type(x) is int and 0 < x <= paid to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Price and verify a multimodal stream",
      "definition": "Pricing can differ by input, output, cached tokens, images and tools. A hallucination is an unsupported or false claim even when expressed confidently.",
      "mins": 18,
      "tags": [
        "Token pricing",
        "Hallucinations",
        "Multimodal input",
        "Streaming"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Token pricing",
                "Pricing can differ by input, output, cached tokens, images and tools."
              ],
              [
                "Hallucinations",
                "A hallucination is an unsupported or false claim even when expressed confidently."
              ],
              [
                "Multimodal input",
                "Multimodal inputs add images or other data to a request and can introduce new processing costs."
              ],
              [
                "Streaming",
                "Streaming sends partial events before a final response is available."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A receipt image contains a smudged date. Display progress while reading it, then require a verified date or an explicit unknown. With fictional rates of 2 and 8 credits per million text tokens, 1000 input and 250 output cost .004 credits before image charges. Partial text can still be revised or interrupted."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "Read receipt"
            ],
            [
              "Process",
              "Show progress"
            ],
            [
              "Check",
              "Validate full fields"
            ],
            [
              "Result",
              "Publish or abstain"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Price input/output tokens per request and scale to 5,000 requests\ntext_cost = (1000*2 + 250*8)/1_000_000\nprint(text_cost, round(text_cost*5000,2))",
          "out": "0.004 20.0"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "Input charges, output charges and optional image processing may have different units. Normalize each line item before adding them. Compare by verified result because a cheap extraction that forces manual correction can raise total operating cost."
        },
        {
          "task": "If image processing adds .003 credits per receipt, what do 5000 completed calls cost?",
          "solution": "Text plus image costs .007 credits per call. Multiplying by 5000 gives 35 credits before retries or review."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What does streaming improve?",
              "a": "Users can see progress earlier and cancel. Final completion can take just as long. Validate complete actions before committing."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A new release passes its average threshold but has one forbidden disclosure. How do you prove the block?",
          "solution": "Run a deliberately bad fixture through CI and capture a nonzero process exit. Block on the policy rule independently of performance metrics."
        },
        {
          "bridge": "productstudio:1",
          "name": "Transcribe a request and retrieve a page by meaning"
        }
      ],
      "check": [
        "When should a streamed field trigger a write?",
        "After complete validation and authorization",
        "On the first plausible token",
        "A prefix such as 12 may later become 120. Assemble the final object and check the supporting region before any side effect.",
        1
      ],
      "quiz": [
        "Multimodal input",
        [
          "A hallucination is an unsupported or false claim even when expressed confidently.",
          "Streaming sends partial events before a final response is available.",
          "Multimodal inputs add images or other data to a request and can introduce new processing costs."
        ],
        2
      ],
      "extra": [
        "Multimodal input",
        "Multimodal inputs add images or other data to a request and can introduce new processing costs.",
        [
          "Pricing can differ by input, output, cached tokens, images and tools.",
          "A hallucination is an unsupported or false claim even when expressed confidently.",
          "Streaming sends partial events before a final response is available."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Compute 1000 * 2 + 250 * 8 and 1000000 before applying Div. Track units or tensor dimensions, then write the result beside text_cost.",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Choose the smallest effective adaptation",
      "definition": "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training. LoRA represents a weight update as two thin matrices with a chosen rank.",
      "mins": 18,
      "tags": [
        "Fine-tune vs prompt",
        "LoRA",
        "Quantization",
        "Distillation"
      ],
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Four ideas in this decision"
        },
        {
          "table": {
            "head": [
              "Concept",
              "What it means"
            ],
            "rows": [
              [
                "Fine-tune vs prompt",
                "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training."
              ],
              [
                "LoRA",
                "LoRA represents a weight update as two thin matrices with a chosen rank."
              ],
              [
                "Quantization",
                "Quantization stores selected values at lower numerical precision and may change outputs."
              ],
              [
                "Distillation",
                "Distillation trains a student using signals from a teacher, subject to permitted data use."
              ]
            ]
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Work through the case"
        },
        {
          "p": "A 512 by 512 weight has 262144 entries. At rank eight a two-factor update needs 8192 trainable entries for that layer. The base still occupies memory. First test whether two better examples fix the format. For a cheaper student compare held-out failures as well as median speed."
        },
        {
          "p": "Save the code below in <code>example.py</code> and run <code>python example.py</code> in that folder. The inputs are synthetic. No external service or account is required."
        },
        {
          "flow": [
            [
              "Start",
              "512 × 512 base"
            ],
            [
              "Process",
              "Rank 8 factors"
            ],
            [
              "Check",
              "8192 trainable"
            ],
            [
              "Result",
              "Compare held-out results"
            ]
          ]
        },
        {
          "h": "Predict the output before you run it"
        },
        {
          "lang": "python",
          "label": "Python 3.13 · standalone illustration",
          "code": "# Compare LoRA rank-8 adapter parameters against full weight matrix\nd,r = 512,8\nprint(d*d, 2*d*r, (2*d*r)/(d*d))",
          "out": "262144 8192 0.03125"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review the decision"
        },
        {
          "p": "A rank-r update can be written B times A where B is output-width by r and A is r by input-width. The product has the base shape, but the number trained is r times the sum of the widths. More rank increases flexibility and training cost."
        },
        {
          "task": "How many parameters for input width 512, output width 256 and rank 4?",
          "solution": "4 × (512 + 256) = 3072 entries for the two factors, excluding biases and any other trainable modules."
        },
        {
          "bridge": "llm:0",
          "name": "Prerequisite lesson",
          "source": [
            "Technical reference",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "Which parameters change in adapter tuning?",
              "a": "Full tuning updates the base. LoRA learns low-rank deltas. QLoRA trains adapters with a quantized frozen base."
            }
          ]
        },
        {
          "h": "Design review · defend your decision"
        },
        {
          "task": "A new feedback form doubles positive responses. Does this prove quality changed?",
          "solution": "Compare exposure, response rate and traffic mix. Replay a frozen set and sample nonresponding sessions under the same review rules."
        },
        {
          "bridge": "opsstudio:0",
          "name": "Build a release report from labelled cases"
        }
      ],
      "check": [
        "Does training 3.125% as many entries imply 3.125% total runtime memory?",
        "The base and activations remain",
        "All other storage disappears",
        "Report adapter size, resident base precision, activations and optimizer memory separately. Benchmark on the target device.",
        0
      ],
      "quiz": [
        "Quantization",
        [
          "Quantization stores selected values at lower numerical precision and may change outputs.",
          "Distillation trains a student using signals from a teacher, subject to permitted data use.",
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training."
        ],
        0
      ],
      "extra": [
        "Quantization",
        "Quantization stores selected values at lower numerical precision and may change outputs.",
        [
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training.",
          "LoRA represents a weight update as two thin matrices with a chosen rank.",
          "Distillation trains a student using signals from a teacher, subject to permitted data use."
        ]
      ],
      "workshop": {
        "block": 9,
        "line": 1,
        "guide": {
          "1": "Evaluate (512, 8) before assigning (d, r). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Pack a request without truncating a clause",
      "definition": "A packing policy chooses complete evidence units within a reserved input budget.",
      "mins": 24,
      "tags": [
        "Chapter lab",
        "Python",
        "standard library"
      ],
      "blocks": [
        {
          "h": "Your brief"
        },
        {
          "p": "The first document gives a rule and its exception. Additional passages may fit after a large candidate is skipped. Preserve priority order and report exclusions for diagnosis. Counts here are fixture values from a hypothetical tokenizer."
        },
        {
          "flow": [
            [
              "Step 1",
              "Set window"
            ],
            [
              "Step 2",
              "Reserve output"
            ],
            [
              "Step 3",
              "Account for overhead"
            ],
            [
              "Step 4",
              "Choose complete spans"
            ],
            [
              "Step 5",
              "Report gaps"
            ]
          ]
        },
        {
          "setup": "inference"
        },
        {
          "lang": "python",
          "label": "Reference solution · synthetic inputs",
          "code": "# Greedily pack intact clauses within context window budget\ndef pack(items, window, overhead, reserve):\n    remaining = window - overhead - reserve\n    # Reject negative budgets or overhead exceeding context window\n    if min(window, overhead, reserve, remaining) < 0:\n        raise ValueError(\"invalid budget\")\n    # Skip items exceeding remaining space instead of truncating mid-clause\n    kept, skipped = [], []\n    for key, size in items:\n        # Reject non-positive chunk sizes to prevent infinite/invalid packs\n        if size <= 0:\n            raise ValueError(\"invalid size\")\n        # Skip clause when remaining context budget is insufficient\n        if size > remaining:\n            skipped.append(key)\n        # Commit fitting item and deduct its tokens from remaining budget\n        else:\n            kept.append(key)\n            # Subtract accepted item size from remaining budget\n            remaining -= size\n    return kept, skipped, remaining\n# Verify exact packing behavior and empty-input edge case\nitems = [(\"rule\",400), (\"history\",390), (\"exception\",200)]\nresult = pack(items, 1024, 200, 224)\nassert result == ([\"rule\",\"exception\"],[\"history\"],0)\n# Verify packed items, skipped item, and zero-remaining budget\nprint(result)\nassert pack([],256,200,56) == ([],[],0)",
          "out": "(['rule', 'exception'], ['history'], 0)"
        },
        {
          "h": "Inspect the boundary"
        },
        {
          "p": "Ranking order reflects relevance rather than size. A greedy packer is simple but may miss a more valuable combination."
        },
        {
          "h": "Make it yours"
        },
        {
          "p": "Change the ranking so the exception lives in a separate document. Require linked clauses to enter as a group. Measure lost relevant sources as well as token use."
        },
        {
          "bridge": "transformers:1",
          "name": "Related lesson",
          "source": [
            "Further reading",
            "https://arxiv.org/abs/1706.03762"
          ]
        },
        {
          "iq": [
            {
              "q": "What if chat history no longer fits?",
              "a": "Keep recent turns and authoritative task state, summarize older material with links and retrieve omitted details only when relevant."
            }
          ]
        }
      ],
      "check": [
        "Why skip a large passage but keep searching?",
        "A later smaller passage may fit",
        "Every remaining passage must be longer",
        "Ranking order reflects relevance rather than size. A greedy packer is simple but may miss a more valuable combination.",
        0
      ],
      "quiz": [
        "Pack a request without truncating a clause",
        [
          "A tokenizer maps input into model-specific IDs. Character counts are only estimates. Transformer blocks combine attention with token-wise transformations.",
          "Prompting changes inputs. Fine-tuning changes learned behaviour through additional training. LoRA represents a weight update as two thin matrices with a chosen rank.",
          "A packing policy chooses complete evidence units within a reserved input budget."
        ],
        2
      ],
      "transfer": [
        "A decoder has 8 layers, 4 KV heads of width 64, fp16 cache and 512 tokens. How many MiB of KV per sequence?",
        "Include both K and V.",
        4.0,
        "2 × 8 × 4 × 64 × 2 × 512 = 4,194,304 bytes. Query heads are absent from the cache. Add allocator overhead separately."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "22": "Evaluate [('rule', 400), ('history', 390), ('exception', 200)] before assigning items. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to pack and call it before binding result. Check the returned type. A function that mutates in place may return None.",
          "24": "The invariant is result == (['rule', 'exception'], ['history'], 0). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "The invariant is pack([], 256, 200, 56) == ([], [], 0). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Compute window - overhead and reserve before applying Sub. Track units or tensor dimensions, then write the result beside remaining.",
          "4": "Enter this branch only if min(window, overhead, reserve, remaining) < 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Evaluate ([], []) before assigning (kept, skipped). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Bind (key, size) to each item of items. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Return (kept, skipped, remaining) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Stop the normal path with ValueError('invalid budget'). Follow the nearest matching handler and check what state has already been written.",
          "10": "Enter this branch only if size <= 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "13": "Enter this branch only if size > remaining is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "11": "Stop the normal path with ValueError('invalid size'). Follow the nearest matching handler and check what state has already been written.",
          "14": "Call skipped.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Call kept.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "19": "Update remaining using size. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
