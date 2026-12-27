registerChapter({
  "id": "craft",
  "name": "From a blank file to a reviewed change",
  "level": "L8",
  "icon": "",
  "desc": "Learn how to translate a requirement into a small test, isolate errors and hand a working change to another developer.",
  "intro": [
    "Learn how to translate a requirement into a small test, isolate errors and hand a working change to another developer.",
    "Work through the first trace on paper. Hide the solution and write it again from memory.",
    "Build → Test → Explain → Hand over",
    "python:2",
    "git:0"
  ],
  "lessons": [
    {
      "title": "Decompose a ticket before coding",
      "definition": "A contract describes acceptable input, observable output and failure behaviour. A test is one concrete claim about that contract.",
      "mins": 35,
      "tags": [
        "From a blank file to a reviewed change",
        "Decompose a ticket before coding"
      ],
      "blocks": [
        {
          "p": "A teammate asks you to estimate the wait for a support queue. Ask what waiting means. Are we estimating when the last ticket starts, or when it finishes? For five tickets, two identical workers and four minutes each, the last ticket starts after eight minutes and finishes after twelve."
        },
        {
          "flow": [
            [
              "Step 1",
              "Name the result"
            ],
            [
              "Step 2",
              "Draw two lanes"
            ],
            [
              "Step 3",
              "Predict boundaries"
            ],
            [
              "Step 4",
              "Implement"
            ],
            [
              "Step 5",
              "Test"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Write one row per batch. After two batches four jobs have finished. The fifth needs a third batch. Integer division discards any remainder. Adding workers minus one before division rounds a positive count up. Keep zero jobs at zero."
        },
        {
          "table": {
            "head": [
              "Minutes",
              "Worker A",
              "Worker B"
            ],
            "rows": [
              [
                "0–4",
                "1",
                "2"
              ],
              [
                "4–8",
                "3",
                "4"
              ],
              [
                "8–12",
                "5",
                "idle"
              ]
            ]
          }
        },
        {
          "lang": "python",
          "code": "# Validate integer capacities and compute ceil(jobs/workers)*minutes\ndef finish(jobs, workers, minutes):\n    if any(type(v) is not int for v in (jobs, workers, minutes)):\n        raise TypeError(\"whole counts required\")\n    # Reject negative job counts or non-positive worker/minute values\n    if jobs < 0 or workers <= 0 or minutes <= 0:\n        raise ValueError(\"invalid capacity\")\n    # Round up batch count via integer arithmetic before multiplying\n    batches = (jobs + workers - 1) // workers\n    return batches * minutes\n\n# Test zero, exact-fit, and partial-batch job counts\nfor n in [0, 1, 2, 3, 5]:\n    print(n, finish(n, 2, 4))\nassert finish(5, 2, 4) == 12",
          "label": "Read the function as a recipe",
          "out": "0 0\n1 4\n2 4\n3 8\n5 12"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Now one worker can start only after minute six. Can you keep the same formula?",
          "solution": "No. Track the next available time of each worker. Assign the next job to the earliest free worker. For start times 0 and 6 the five finish times in assignment order are 4, 8, 10, 12 and 14. Test the tie rule and the empty queue."
        },
        {
          "iq": [
            {
              "q": "Now one worker can start only after minute six. Can you keep the same formula?",
              "a": "No. Track the next available time of each worker. Assign the next job to the earliest free worker. For start times 0 and 6 the five finish times in assignment order are 4, 8, 10, 12 and 14. Test the tie rule and the empty queue."
            }
          ]
        }
      ],
      "check": [
        "Which count first exposes a floor-division mistake with two workers?",
        "One job",
        "Two jobs",
        "A whole batch of two hides rounding errors. One job still consumes a full batch.",
        0
      ],
      "quiz": [
        "Decompose a ticket before coding",
        [
          "A traceback lists the calls that led to an exception. The last line names the failure. The last relevant frame in your code shows where it became visible.",
          "Dependency injection passes collaborators into a component so callers can choose a database, model adapter or test double.",
          "A contract describes acceptable input, observable output and failure behaviour. A test is one concrete claim about that contract."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "12": "Bind n to each item of [0, 1, 2, 3, 5]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is finish(5, 2, 4) == 12. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Enter this branch only if any((type(v) is not int for v in (jobs, workers, minutes))) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "5": "Enter this branch only if jobs < 0 or workers <= 0 or minutes <= 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "8": "Compute jobs + workers - 1 and workers before applying FloorDiv. Track units or tensor dimensions, then write the result beside batches.",
          "9": "Return batches * minutes to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Stop the normal path with TypeError('whole counts required'). Follow the nearest matching handler and check what state has already been written.",
          "6": "Stop the normal path with ValueError('invalid capacity'). Follow the nearest matching handler and check what state has already been written."
        }
      }
    },
    {
      "title": "Read a traceback and isolate the cause",
      "definition": "A traceback lists the calls that led to an exception. The last line names the failure. The last relevant frame in your code shows where it became visible.",
      "mins": 35,
      "tags": [
        "From a blank file to a reviewed change",
        "Read a traceback and isolate the cause"
      ],
      "blocks": [
        {
          "p": "An API changes a field from a number to text. A downstream multiply repeats the text and subtraction finally fails. Reproduce the error with a dictionary before editing the web service."
        },
        {
          "flow": [
            [
              "Step 1",
              "Read exception"
            ],
            [
              "Step 2",
              "Locate frame"
            ],
            [
              "Step 3",
              "Inspect type"
            ],
            [
              "Step 4",
              "Reduce"
            ],
            [
              "Step 5",
              "Fix boundary"
            ],
            [
              "Step 6",
              "Add regression"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "In the example, the innermost calculation sees the string 333 and the integer 1. Inspect repr to preserve quotes. The multiplication has already happened, so converting the repeated value to 333 would produce a plausible but wrong result. Validate at entry."
        },
        {
          "lang": "python",
          "code": "# Reproduce TypeError from string input, then validate and coerce digits\ndef remaining(row):\n    return row[\"minutes\"] * 3 - 1\n# Trigger TypeError with string input and print failing repr\nbad = {\"minutes\": \"3\"}\ntry:\n    print(remaining(bad))\n# Catch and inspect TypeError caused by string multiplication\nexcept TypeError as error:\n    print(type(error).__name__, repr(bad[\"minutes\"]))\n# Reject non-ASCII or non-decimal strings before casting to int\nraw = bad[\"minutes\"]\nif not raw.isascii() or not raw.isdecimal():\n    raise ValueError(\"expected digits\")\n# Convert validated decimal string to int and re-run remaining()\nfixed = {\"minutes\": int(raw)}\nassert remaining(fixed) == 8\nprint(remaining(fixed))",
          "label": "Make the error reproducible",
          "out": "TypeError '3'\n8"
        },
        {
          "table": {
            "head": [
              "Observation",
              "Next inspection"
            ],
            "rows": [
              [
                "Import fails",
                "Print sys.executable and run the same interpreter with -m pip show PACKAGE."
              ],
              [
                "File missing",
                "Compare the working directory with the resolved input path."
              ],
              [
                "Correct type, wrong value",
                "Trace the first line where the value diverges."
              ],
              [
                "Test passes only in a notebook",
                "Restart, run cells in order and identify hidden state."
              ]
            ]
          }
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "What should happen for an empty string, negative text or a missing key?",
          "solution": "Decide the API contract explicitly. Reject malformed text and missing fields before computing. Add one positive case and separate tests for all three invalid cases. Preserve the offending field name without logging private data."
        },
        {
          "iq": [
            {
              "q": "What should happen for an empty string, negative text or a missing key?",
              "a": "Decide the API contract explicitly. Reject malformed text and missing fields before computing. Add one positive case and separate tests for all three invalid cases. Preserve the offending field name without logging private data."
            }
          ]
        }
      ],
      "check": [
        "Why inspect repr instead of printing the value alone?",
        "It can expose quotes and invisible whitespace",
        "It repairs the input automatically",
        "The representation helps separate text from a number while preserving clues.",
        1
      ],
      "quiz": [
        "Read a traceback and isolate the cause",
        [
          "A traceback lists the calls that led to an exception. The last line names the failure. The last relevant frame in your code shows where it became visible.",
          "A contract describes acceptable input, observable output and failure behaviour. A test is one concrete claim about that contract.",
          "Dependency injection passes collaborators into a component so callers can choose a database, model adapter or test double."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "4": "Evaluate {'minutes': '3'} before assigning bad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate bad['minutes'] before assigning raw. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Enter this branch only if not raw.isascii() or not raw.isdecimal() is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Evaluate {'minutes': int(raw)} before assigning fixed. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "The invariant is remaining(fixed) == 8. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Return row['minutes'] * 3 - 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Stop the normal path with ValueError('expected digits'). Follow the nearest matching handler and check what state has already been written.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Design for replacement and review",
      "definition": "Dependency injection passes collaborators into a component so callers can choose a database, model adapter or test double.",
      "mins": 35,
      "tags": [
        "From a blank file to a reviewed change",
        "Design for replacement and review"
      ],
      "blocks": [
        {
          "p": "An estimate service has three reasons to change. The incoming payload changes, the pricing rule changes or the storage technology changes. Keep the rule independent of HTTP and database details. In the field kit, policy holds the decision, knowledge handles stored documents and service translates HTTP."
        },
        {
          "flow": [
            [
              "Step 1",
              "HTTP adapter"
            ],
            [
              "Step 2",
              "Typed contract"
            ],
            [
              "Step 3",
              "Decision"
            ],
            [
              "Step 4",
              "Storage port"
            ],
            [
              "Step 5",
              "Fake in tests"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Write the smallest interface the decision needs. This is interface segregation. A second implementation must obey the same missing-key and failure semantics to remain substitutable. Use a strategy for replaceable choices and a repository for the persistence boundary. Add a wrapper only when a second concern such as timing must compose with the call."
        },
        {
          "lang": "python",
          "code": "# Define structural Prices Protocol so business logic stays decoupled\nfrom typing import Protocol\nclass Prices(Protocol):\n    def lookup(self, key: str) -> int: ...\n\n# Validate non-negative integer units and multiply by looked-up price\ndef quote(source: Prices, key: str, units: int) -> int:\n    if type(units) is not int or units < 0:\n        raise ValueError(\"invalid count\")\n    # Delegate price lookup to injected Protocol implementation\n    return source.lookup(key) * units\n\n# Inject in-memory stub implementing Prices for offline testing\nclass Fake:\n    def lookup(self, key: str) -> int:\n        return {\"read\": 2}[key]\n\n# Verify business calculation offline using Fake stub\nprint(quote(Fake(), \"read\", 5))",
          "label": "Test the business rule without a network",
          "out": "10"
        },
        {
          "h": "Small pull request checklist"
        },
        {
          "steps": [
            "Open an issue describing the failure and an example. Branch from a green revision. Add a failing test before the patch.",
            "In the field folder run uv run --frozen --no-sync python -m pytest -q. For a focused style and typing check run uvx ruff check --select F821 src/orbitdesk and uvx mypy --ignore-missing-imports src/orbitdesk/limits.py. First use of uvx needs internet.",
            "Review the staged diff. Explain the failure, compatibility impact, rollback and test output. Ask a peer to reproduce the original failure on a clean checkout."
          ]
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "A new backend returns zero for unknown keys. Does it satisfy the interface?",
          "solution": "The annotation is compatible but the observable behaviour changes. The fake raises KeyError. Add a shared contract test before swapping the backend. Translate missing data at the HTTP boundary."
        },
        {
          "iq": [
            {
              "q": "A new backend returns zero for unknown keys. Does it satisfy the interface?",
              "a": "The annotation is compatible but the observable behaviour changes. The fake raises KeyError. Add a shared contract test before swapping the backend. Translate missing data at the HTTP boundary."
            }
          ]
        }
      ],
      "check": [
        "Which test catches a free quote for a missing key?",
        "Run the same absent-key case on both adapters",
        "Check only the return type",
        "An integer return can still encode the wrong business decision.",
        0
      ],
      "quiz": [
        "Design for replacement and review",
        [
          "A contract describes acceptable input, observable output and failure behaviour. A test is one concrete claim about that contract.",
          "Dependency injection passes collaborators into a component so callers can choose a database, model adapter or test double.",
          "A traceback lists the calls that led to an exception. The last line names the failure. The last relevant frame in your code shows where it became visible."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 7,
        "guide": {
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Enter this branch only if type(units) is not int or units < 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Return source.lookup(key) * units to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Stop the normal path with ValueError('invalid count'). Follow the nearest matching handler and check what state has already been written.",
          "15": "Return {'read': 2}[key] to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Lab · Repair a drifting data contract",
      "definition": "A regression test preserves a behaviour that once failed. A minimal reproducer removes unrelated setup.",
      "mins": 45,
      "tags": [
        "From a blank file to a reviewed change",
        "Lab · Repair a drifting data contract"
      ],
      "blocks": [
        {
          "p": "Your input format promises a JSON integer from zero through 60. A colleague used isinstance and accidentally accepted true. Write the failing assertion first."
        },
        {
          "flow": [
            [
              "Step 1",
              "State invariant"
            ],
            [
              "Step 2",
              "Construct counterexample"
            ],
            [
              "Step 3",
              "Repair"
            ],
            [
              "Step 4",
              "Rerun"
            ]
          ]
        },
        {
          "h": "Work through the decision"
        },
        {
          "p": "Predict one result for every input. A browser may send 3 as a string. Decide whether to reject it according to this contract before adding conversions."
        },
        {
          "setup": "craft"
        },
        {
          "lang": "python",
          "code": "# Accept only true ints (excluding bools) within [0, 60]\ndef valid(v):\n    return type(v) is int and 0 <= v <= 60\n# Assert boundary values, booleans, and strings against contract\nfor value, expected in [(0, True), (60, True), (-1, False),\n                        (61, False), (True, False), (\"3\", False)]:\n    # Print validation result and assert expected contract outcome\n    print(repr(value), valid(value))\n    assert valid(value) == expected",
          "label": "Reference · strict input",
          "out": "0 True\n60 True\n-1 False\n61 False\nTrue False\n'3' False"
        },
        {
          "h": "Independent attempt"
        },
        {
          "task": "Modify the service to support a second input format without changing the original rule.",
          "solution": "Write a separate legacy adapter that parses a digit string into an integer. Run both old and new tests and check which endpoint accepts each shape. Keep the narrow validator unchanged."
        },
        {
          "iq": [
            {
              "q": "Modify the service to support a second input format without changing the original rule.",
              "a": "Write a separate legacy adapter that parses a digit string into an integer. Run both old and new tests and check which endpoint accepts each shape. Keep the narrow validator unchanged."
            }
          ]
        }
      ],
      "check": [
        "Which input specifically exposes the isinstance mistake?",
        "True",
        "A list",
        "A Boolean is a subclass instance of int in Python.",
        1
      ],
      "quiz": [
        "Lab · Repair a drifting data contract",
        [
          "A contract describes acceptable input, observable output and failure behaviour. A test is one concrete claim about that contract.",
          "A traceback lists the calls that led to an exception. The last line names the failure. The last relevant frame in your code shows where it became visible.",
          "A regression test preserves a behaviour that once failed. A minimal reproducer removes unrelated setup."
        ],
        2
      ],
      "transfer": [
        "A parser accepts exactly 1 through 100 inclusive. What is the smallest integer invalid above the range?",
        "Cross the boundary by one.",
        101.0,
        "Exercise 0, 1, 100 and 101. Check bool separately in Python because isinstance(True, int) is true."
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "4": "Bind (value, expected) to each item of [(0, True), (60, True), (-1, False), (61, False), (True, False)…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Return type(v) is int and 0 <= v <= 60 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "The invariant is valid(value) == expected. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it."
        }
      }
    }
  ]
});
