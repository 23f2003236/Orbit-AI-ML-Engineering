registerChapter({
  "id": "firstai",
  "level": "L0",
  "name": "Debugging and your first model",
  "icon": "",
  "desc": "Replace guesswork with a repeatable experiment. Learn how to investigate an error, check a library claim and train a tiny classifier from examples.",
  "intro": [
    "Replace guesswork with a repeatable experiment. Learn how to investigate an error, check a library claim and train a tiny classifier from examples.",
    "Make one mistake on purpose in a scratch file, describe what you observed and change one thing at a time.",
    "observe → reduce → change → verify"
  ],
  "project": {
    "title": "Ticket triage · When should a human decide?",
    "tags": "Rules · classification · review",
    "brief": "A support team uses a small count to estimate urgency. Values around five are ambiguous. Send those to a person and measure what happens to the automatic decisions. Start on paper. Revisit the code after Python functions and loops.",
    "steps": [
      "Draw six rows for counts 1, 4, 5, 6, 7 and 9. Give them labels 0, 1, 0, 1, 0 and 1. Here 1 means urgent.",
      "With a margin of zero send exactly five to a person. Mark higher counts urgent and lower counts routine. Count a missed urgent case separately.",
      "Repeat with a margin of one. Now four through six go to a person. Compare review work with missed urgent cases.",
      "Run the file. The function chooses a label or None for a human decision. The outer loop repeats the experiment for three margins. Add one urgent example with a low count."
    ],
    "give": "Submit your six-row trace, one counterexample and a recommendation for a team with capacity for only three reviews.",
    "review": "Margin one sends three to review and removes the urgent miss on this fixture. A calm but urgent message with a low count can still fail. A review is pending work and must not be counted as an automatic success.",
    "code": "\"\"\"Triage, with a human review zone. No dependencies.\"\"\"\n# Labeled evaluation cases as (message_count, urgent_label)\ncases = [(1,0), (4,1), (5,0), (6,1), (7,0), (9,1)]\n# Defer to human review (None) when within margin of the boundary 5\ndef classify(n, margin):\n    if abs(n - 5) <= margin:\n        return None\n    # Otherwise classify counts above 5 as urgent (1) and below as routine (0)\n    return int(n > 5)\n# Sweep margin widths 0, 1, and 2 to measure human workload vs. errors\nfor margin in (0,1,2):\n    deferred = wrong = missed = 0\n    for count, label in cases:\n        result = classify(count, margin)\n        # Track deferred cases separately from wrong automatic decisions\n        if result is None:\n            deferred += 1\n        elif result != label:\n            wrong += 1\n            # Flag false negatives where an urgent case (1) was labeled routine\n            if label == 1:\n                missed += 1\n    # Report deferral count, automatic mistakes, and missed urgent tickets\n    print(\"margin\", margin, \"to human\", deferred,\n          \"wrong automatic\", wrong, \"urgent misses\", missed)",
    "out": "margin 0 to human 1 wrong automatic 2 urgent misses 1\nmargin 1 to human 3 wrong automatic 1 urgent misses 0\nmargin 2 to human 4 wrong automatic 0 urgent misses 0"
  },
  "lessons": [
    {
      "title": "Read an error without panic",
      "definition": "An error message reports what failed. A traceback points to the chain of running code that led there. The final line normally names the exception and gives a clue.",
      "mins": 8,
      "tags": [
        "Debugging and your first model",
        "Read an error without panic"
      ],
      "blocks": [
        {
          "p": "Type print(&quot;2&quot; + 3) in a separate throwaway file. The quotes make the first value text. Adding text to a number has no defined meaning here. Read the last line first, then find your filename and line number. Check both types instead of randomly reinstalling Python."
        },
        {
          "flow": [
            [
              "Step 1",
              "Read error"
            ],
            [
              "Step 2",
              "Locate line"
            ],
            [
              "Step 3",
              "Compare types"
            ],
            [
              "Step 4",
              "Verify fix"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Store a numeric digit as a string rather than an int\nvalue = \"2\"\n# Inspect the runtime type (<class 'str'>)\nprint(type(value))\n# Convert text to an integer before arithmetic addition\nprint(int(value) + 3)\n# Convert the integer to a string to concatenate instead of adding\nprint(value + str(3))",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "<class 'str'>\n5\n23"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "The function type reports what kind of value it received. int converts suitable text to a whole number. str converts a value to text. Decide which meaning you want before fixing the bug. Both of these programs can run, but they give different results."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Change the input to \"two\". What happens?"
        },
        {
          "iq": [
            {
              "q": "Change the input to \"two\". What happens?",
              "a": "int cannot parse that word as digits. It raises ValueError. Decide whether to reject the input or explicitly map allowed words to numbers."
            }
          ]
        }
      ],
      "check": [
        "Which expression computes a numeric total of five?",
        "int(value) + 3",
        "value + str(3)",
        "A crash tells you something is wrong. A successful run can still produce the wrong result. Predict the intended answer first.",
        1
      ],
      "quiz": [
        "Read an error without panic",
        [
          "A feature is a measurable property of an input. A label is the answer supplied for training. A classifier predicts a category. A nearest-neighbour classifier copies the label of a similar example.",
          "An evaluation set contains examples whose answers were not used to fit the predictor. A baseline is a simple alternative that the learned rule must earn the right to replace.",
          "An error message reports what failed. A traceback points to the chain of running code that led there. The final line normally names the exception and gives a clue."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 1,
        "guide": {
          "1": "Evaluate '2' before assigning value. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Learn a new library from its documentation",
      "definition": "Documentation is the contract for a particular version. A function signature lists the inputs, while examples show selected ways to use them.",
      "mins": 8,
      "tags": [
        "Debugging and your first model",
        "Learn a new library from its documentation"
      ],
      "blocks": [
        {
          "p": "Open the official Python library reference for str.split. Find the separator and maxsplit arguments. Square brackets in a documentation signature often mark optional parts. They are not necessarily characters to type. Start with the smallest example and record the installed version before copying larger examples."
        },
        {
          "flow": [
            [
              "Step 1",
              "Find signature"
            ],
            [
              "Step 2",
              "Predict split"
            ],
            [
              "Step 3",
              "Try counterexample"
            ],
            [
              "Step 4",
              "Record result"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Define a colon-delimited log string with three segments\nline = \"billing:invoice:late\"\n# Split on every colon into a three-element list\nprint(line.split(\":\"))\n# Limit to one split so only the prefix is separated\nprint(line.split(\":\", 1))\n# Return a one-element list when the delimiter is absent\nprint(\"unknown\".split(\":\", 1))",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "['billing', 'invoice', 'late']\n['billing', 'invoice:late']\n['unknown']"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "In a short support log the first colon separates the topic from the message. The second colon belongs to the message. The dot asks the text value to perform an operation. The number one limits splitting to a single cut. The brackets in the output show a list of pieces."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "How do you check the installed behaviour offline?"
        },
        {
          "iq": [
            {
              "q": "How do you check the installed behaviour offline?",
              "a": "Run help(str.split) in Python. Then keep a tiny example that demonstrates what you depend on. Compare the matching version of the reference when upgrading."
            }
          ]
        }
      ],
      "check": [
        "Will split always produce two fields with a maximum of one split?",
        "No, the separator can be absent",
        "Yes, it always pads missing fields",
        "A maximum is an upper bound. Check the number of pieces before unpacking. When learning another library, repeat this process for empty inputs, invalid inputs and version-specific options.",
        0
      ],
      "quiz": [
        "Learn a new library from its documentation",
        [
          "An error message reports what failed. A traceback points to the chain of running code that led there. The final line normally names the exception and gives a clue.",
          "A feature is a measurable property of an input. A label is the answer supplied for training. A classifier predicts a category. A nearest-neighbour classifier copies the label of a similar example.",
          "Documentation is the contract for a particular version. A function signature lists the inputs, while examples show selected ways to use them."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 1,
        "guide": {
          "1": "Evaluate 'billing:invoice:late' before assigning line. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "A tiny model trained with examples",
      "definition": "A feature is a measurable property of an input. A label is the answer supplied for training. A classifier predicts a category. A nearest-neighbour classifier copies the label of a similar example.",
      "mins": 8,
      "tags": [
        "Debugging and your first model",
        "A tiny model trained with examples"
      ],
      "blocks": [
        {
          "p": "We have two labelled tickets. A message with two urgent terms was marked routine. Another with eight was marked urgent. This is deliberately tiny. For a new message containing seven terms, compare the distance to each stored example. The closer one is eight. The training step here just stores the examples."
        },
        {
          "flow": [
            [
              "Step 1",
              "Input 7"
            ],
            [
              "Step 2",
              "Distances 5 and 1"
            ],
            [
              "Step 3",
              "Select closer"
            ],
            [
              "Step 4",
              "Urgent"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Set reference centroids for routine (2) and urgent (8) tickets\nroutine = 2\nurgent = 8\nnew = 7\n# Compute absolute distances from the new count to each class center\na = abs(new - routine)\nb = abs(new - urgent)\nprint(a, b)\n# Route equidistant inputs to human review, otherwise pick the closer class\nif a == b:\n    print(\"review\")\nelif a < b:\n    print(\"routine\")\nelse:\n    print(\"urgent\")",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "5 1\nurgent"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "abs turns a difference into a nonnegative distance. The line beginning with if selects a branch. The indented print runs only under that branch. Equal distances route to a human. When you see a colon before an indented line, read those lines together."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Move the urgent example from eight to ten. What changes at six?"
        },
        {
          "iq": [
            {
              "q": "Move the urgent example from eight to ten. What changes at six?",
              "a": "Both distances become four. A different training example changed a prediction without changing the algorithm."
            }
          ]
        }
      ],
      "check": [
        "Which input is a tie?",
        "5",
        "6",
        "Five is three steps from both stored values. There is no reason to claim confidence here. A count of urgent terms is an imperfect feature and the labels are fictional.",
        1
      ],
      "quiz": [
        "A tiny model trained with examples",
        [
          "An error message reports what failed. A traceback points to the chain of running code that led there. The final line normally names the exception and gives a clue.",
          "A feature is a measurable property of an input. A label is the answer supplied for training. A classifier predicts a category. A nearest-neighbour classifier copies the label of a similar example.",
          "An evaluation set contains examples whose answers were not used to fit the predictor. A baseline is a simple alternative that the learned rule must earn the right to replace."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate 2 before assigning routine. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 8 before assigning urgent. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate 7 before assigning new. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Evaluate the arguments to abs and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate the arguments to abs and call it before binding b. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Enter this branch only if a == b is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Enter this branch only if a < b is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Build a ticket classifier and measure it",
      "definition": "An evaluation set contains examples whose answers were not used to fit the predictor. A baseline is a simple alternative that the learned rule must earn the right to replace.",
      "mins": 24,
      "tags": [
        "Debugging and your first model",
        "Build a ticket classifier and measure it"
      ],
      "blocks": [
        {
          "p": "Use the two training examples from the previous lesson. Before running this lab, trace one row of the test list by hand. A pair such as (3,0) stores a feature and a known answer. Zero means routine and one means urgent. The loop looks at each pair once. An equality comparison is worth one point when true and zero when false."
        },
        {
          "flow": [
            [
              "Step 1",
              "Store examples"
            ],
            [
              "Step 2",
              "Predict five rows"
            ],
            [
              "Step 3",
              "Score both policies"
            ],
            [
              "Step 4",
              "Inspect miss"
            ]
          ]
        },
        {
          "h": "Trace one row without a computer"
        },
        {
          "p": "Start with two dots on a number line, at 2 and 8. A new ticket contains six urgent terms. Count four steps to 2 and two steps to 8. The shorter distance wins, so write urgent. If the true label is urgent, add one to the score. Repeat for the next row."
        },
        {
          "table": {
            "head": [
              "Count",
              "Truth",
              "To 2",
              "To 8",
              "Prediction",
              "Points so far"
            ],
            "rows": [
              [
                "1",
                "0",
                "1",
                "7",
                "0",
                "1"
              ],
              [
                "3",
                "0",
                "1",
                "5",
                "0",
                "2"
              ],
              [
                "6",
                "1",
                "4",
                "2",
                "1",
                "3"
              ],
              [
                "7",
                "0",
                "5",
                "1",
                "1",
                "3"
              ],
              [
                "9",
                "1",
                "7",
                "1",
                "1",
                "4"
              ]
            ]
          }
        },
        {
          "h": "Translate the table into Python"
        },
        {
          "lang": "python",
          "code": "# Represent one labeled example as (message_count, actual_class)\nrow = (6, 1)\ncount, actual = row\n# Measure distance from this example to the routine (2) and urgent (8) centers\nroutine_distance = abs(count - 2)\nurgent_distance = abs(count - 8)\n# Predict class 1 (urgent) only when urgent_distance is strictly smaller\ncloser = urgent_distance < routine_distance\npredicted = int(closer)\n# Print raw features, predicted label, and 1 if the prediction matches actual\nprint(count, actual, closer, predicted)\nprint(int(predicted == actual))",
          "label": "One row, one point",
          "out": "6 1 True 1\n1"
        },
        {
          "steps": [
            "Parentheses group the count and its label into a pair called a tuple. The comma on the left gives each value a name.",
            "abs measures distance without direction. The less-than comparison produces True or False. int converts those values into 1 or 0.",
            "Square brackets hold a list of rows. Read the for line as “take the next pair and name its two values”. Indented lines run once for each pair.",
            "correct += 1 adds one to the old total. In the reference program the amount added is the result of the equality check. A double equals sign compares values. A single equals sign stores a result."
          ]
        },
        {
          "lang": "python",
          "code": "# Test the tie case where count=5 is equidistant from 2 and 8\ncount = 5\nleft = abs(count - 2)\nright = abs(count - 8)\n# Verify both distances equal 3 before applying the tie-breaking rule\nprint(left, right)\nprint(\"review\" if left == right else \"choose the nearer class\")\n# Strict inequality defaults ties to routine when not handled separately\nprint(\"urgent\" if right < left else \"routine\")\nassert left == right and not right < left",
          "label": "Tie policy · read the value before if as the result when true",
          "out": "3 3\nreview\nroutine"
        },
        {
          "p": "At five both distances equal three. The previous lesson deferred ties. This lab needs one label per row and sends ties to routine. With the extra pair (5, 1) that policy misses an urgent ticket. A human review policy leaves a decision pending. Keep pending cases separate from correct answers."
        },
        {
          "setup": "firstai"
        },
        {
          "code": "# Set class centers and a small test set of (count, actual_label) pairs\nroutine, urgent = 2, 8\ntests = [(1,0),(3,0),(6,1),(7,0),(9,1)]\n# Initialize accuracy counters for the nearest-center model and an all-zero baseline\ncorrect = 0\nbaseline = 0\nfor count, actual in tests:\n    # Predict 1 if closer to urgent, then update model and always-routine hit counts\n    predicted = int(abs(count-urgent) < abs(count-routine))\n    correct += int(predicted == actual)\n    baseline += int(actual == 0)\n    print(count, predicted, actual)\n# Compare total correct predictions against the majority-class baseline\nprint(\"model\", correct, \"baseline\", baseline)",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "1 0 0\n3 0 0\n6 1 1\n7 1 0\n9 1 1\nmodel 4 baseline 3"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "The list named tests is separate from the two stored values. For each row compare the distances. In this exercise ties go to routine. Count correct decisions and also count how well always choosing routine would perform. The print inside the loop exposes mistakes for you to inspect."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Give an example of a real urgent case this feature might miss."
        },
        {
          "iq": [
            {
              "q": "Give an example of a real urgent case this feature might miss.",
              "a": "A calm message can describe a serious outage without using urgent words. Ask reviewers to label such examples before adding other features. You now have a reason to learn Python data structures."
            }
          ]
        }
      ],
      "check": [
        "Which count made the classifier disagree with the label?",
        "7",
        "9",
        "The classifier gets four of five and the baseline gets three. One extra correct answer on five toy cases is weak evidence. Put the failure into a regression set and obtain new examples before claiming a general improvement.",
        0
      ],
      "quiz": [
        "Build a ticket classifier and measure it",
        [
          "A feature is a measurable property of an input. A label is the answer supplied for training. A classifier predicts a category. A nearest-neighbour classifier copies the label of a similar example.",
          "An evaluation set contains examples whose answers were not used to fit the predictor. A baseline is a simple alternative that the learned rule must earn the right to replace.",
          "Documentation is the contract for a particular version. A function signature lists the inputs, while examples show selected ways to use them."
        ],
        1
      ],
      "transfer": [
        "A model predicts “no” for all 20 messages. Four are spam. How many spam messages did it catch?",
        "Count true positives only.",
        0.0,
        "Sixteen correct negatives give 80% accuracy, yet recall is 0/4. Add at least one known spam message to a smoke test."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "1": "Evaluate (6, 1) before assigning row. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Bind (count, actual) to the same object as row. Rebinding one name and changing a shared object have different effects.",
          "4": "Evaluate the arguments to abs and call it before binding routine_distance. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to abs and call it before binding urgent_distance. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate urgent_distance < routine_distance before assigning closer. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Evaluate the arguments to int and call it before binding predicted. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
