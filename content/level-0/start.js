registerChapter({
  "id": "start",
  "level": "L0",
  "name": "What an AI engineer builds",
  "icon": "",
  "desc": "Start here even if you have never opened a terminal. No software is needed for the first three lessons. Read each program as a small recipe and check the printed result.",
  "intro": [
    "Start here even if you have never opened a terminal. No software is needed for the first three lessons. Read each program as a small recipe and check the printed result.",
    "Pick a task and draw the boundary between what a program can decide and what needs human review.",
    "input → rule or model → checked output → action"
  ],
  "lessons": [
    {
      "title": "From a user question to an application",
      "definition": "An application accepts input, does work and produces a result. AI engineering combines learned models with ordinary software, data and checks to solve a user’s problem.",
      "mins": 8,
      "tags": [
        "What an AI engineer builds",
        "From a user question to an application"
      ],
      "blocks": [
        {
          "p": "Imagine a shop that gets the question “Can I return this item?” A person checks the shop, date and policy. A computer also needs those facts. A language model can interpret the sentence. A rule can compare dates. A database stores the policy. A person handles an exception. You can start by implementing the rule alone."
        },
        {
          "flow": [
            [
              "Step 1",
              "Order age 30"
            ],
            [
              "Step 2",
              "Compare with 30"
            ],
            [
              "Step 3",
              "Eligible"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Set an input value and an upper-bound threshold\nage = 12\nlimit = 30\n# Evaluate whether age is within the allowed limit (True)\nprint(age <= limit)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "True"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "A made-up policy permits a return through day 30, including day 30. Read the first line as “remember 12 under the name age”. The next line compares two numbers. print displays the result on screen. True means the comparison succeeded."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Change the age to 31. Which part of the application should decide?"
        },
        {
          "iq": [
            {
              "q": "Change the age to 31. Which part of the application should decide?",
              "a": "The comparison returns False. Keep a precise boundary rule in code and get its inputs from trusted records."
            }
          ]
        }
      ],
      "check": [
        "What if the order date is missing?",
        "Ask for the date",
        "Assume the order is new",
        "Missing data is a separate state. Guessing zero days would approve an order with no evidence. Write down the three outcomes eligible, ineligible and needs information.",
        1
      ],
      "quiz": [
        "From a user question to an application",
        [
          "A rule is a decision someone writes explicitly. A trained model learns a mapping by adjusting itself using examples. Inference means applying that learned mapping to new input.",
          "A program is a sequence of instructions. A variable gives a value a name. An expression computes a value, and a function such as print performs a named operation.",
          "An application accepts input, does work and produces a result. AI engineering combines learned models with ordinary software, data and checks to solve a user’s problem."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate 12 before assigning age. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 30 before assigning limit. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "What is learned and what is programmed?",
      "definition": "A rule is a decision someone writes explicitly. A trained model learns a mapping by adjusting itself using examples. Inference means applying that learned mapping to new input.",
      "mins": 8,
      "tags": [
        "What an AI engineer builds",
        "What is learned and what is programmed?"
      ],
      "blocks": [
        {
          "p": "A support team labels past tickets as urgent or routine. Training can learn which patterns were associated with urgent tickets. Suppose one ticket gets a score of 0.82. The team decides that scores of at least 0.8 should enter review. Changing this cutoff does not retrain the model."
        },
        {
          "flow": [
            [
              "Step 1",
              "Message"
            ],
            [
              "Step 2",
              "Model score"
            ],
            [
              "Step 3",
              "Review decision"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Store a model confidence score between 0.0 and 1.0\nscore = 0.82\n# Check the score against two decision thresholds (0.8 passes, 0.9 fails)\nprint(score >= 0.8)\nprint(score >= 0.9)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "True\nFalse"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "Here the score is supplied by us. There is no model call. Follow how one fixed number produces different decisions under two review policies. Decimal numbers such as 0.8 work like points along a number line."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Why might one team choose a lower threshold?"
        },
        {
          "iq": [
            {
              "q": "Why might one team choose a lower threshold?",
              "a": "If missing an urgent complaint is expensive and reviewers have spare capacity, the team may accept more false alarms. Test the effect on labelled tickets."
            }
          ]
        }
      ],
      "check": [
        "What changed between the two lines of output?",
        "The decision threshold",
        "The training data",
        "The model score is identical. Raising the threshold accepts fewer scores. Real scores need evaluation before interpreting them as probabilities.",
        1
      ],
      "quiz": [
        "What is learned and what is programmed?",
        [
          "A program is a sequence of instructions. A variable gives a value a name. An expression computes a value, and a function such as print performs a named operation.",
          "An application accepts input, does work and produces a result. AI engineering combines learned models with ordinary software, data and checks to solve a user’s problem.",
          "A rule is a decision someone writes explicitly. A trained model learns a mapping by adjusting itself using examples. Inference means applying that learned mapping to new input."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 1,
        "guide": {
          "1": "Evaluate 0.82 before assigning score. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Read a program like a recipe",
      "definition": "A program is a sequence of instructions. A variable gives a value a name. An expression computes a value, and a function such as print performs a named operation.",
      "mins": 8,
      "tags": [
        "What an AI engineer builds",
        "Read a program like a recipe"
      ],
      "blocks": [
        {
          "p": "Three people each need four minutes of help. On paper draw three boxes with four dots in each. Multiplication counts all the dots. Python writes multiplication as an asterisk. The equals sign stores the value on the right under the name on the left. Lines beginning with # are notes for people."
        },
        {
          "flow": [
            [
              "Step 1",
              "3 × 4"
            ],
            [
              "Step 2",
              "Store 12"
            ],
            [
              "Step 3",
              "Change input only"
            ],
            [
              "Step 4",
              "Still 12"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Set initial ticket count and handling time per ticket\ntickets = 3\nminutes_each = 4\n# Compute total minutes using the current value of tickets (12)\ntotal = tickets * minutes_each\n# Reassigning tickets later does not retroactively change total\ntickets = 5\nprint(total)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "12"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "Read the first two lines, cover the last two and predict the total. The third line computes a new value. Changing tickets later does not automatically recalculate that value. Code executes when the program reaches it."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "What would the total become if you moved tickets = 5 before the multiplication?"
        },
        {
          "iq": [
            {
              "q": "What would the total become if you moved tickets = 5 before the multiplication?",
              "a": "It would be 20. Check this by tracing the value of each name after each line."
            }
          ]
        }
      ],
      "check": [
        "What will make the total reflect five tickets?",
        "Calculate total again",
        "Print the same stored total twice",
        "Assignment stores the result of evaluating an expression at that moment. It does not create a continuously updated spreadsheet cell.",
        0
      ],
      "quiz": [
        "Read a program like a recipe",
        [
          "A rule is a decision someone writes explicitly. A trained model learns a mapping by adjusting itself using examples. Inference means applying that learned mapping to new input.",
          "A trace is a record of how a program’s values change while it runs. A test compares what actually happened with a result you expected before running it.",
          "A program is a sequence of instructions. A variable gives a value a name. An expression computes a value, and a function such as print performs a named operation."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate 3 before assigning tickets. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 4 before assigning minutes_each. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute tickets and minutes_each before applying Mult. Track units or tensor dimensions, then write the result beside total.",
          "6": "Evaluate 5 before assigning tickets. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Trace a decision by hand",
      "definition": "A trace is a record of how a program’s values change while it runs. A test compares what actually happened with a result you expected before running it.",
      "mins": 8,
      "tags": [
        "What an AI engineer builds",
        "Trace a decision by hand"
      ],
      "blocks": [
        {
          "p": "You have 20 minutes to handle requests. Handle tasks taking 6 and 9 minutes in that order. Draw a table with one row per line and columns for budget, spent and remaining. Update only the name on the left side of each equals sign."
        },
        {
          "flow": [
            [
              "Step 1",
              "Budget 20"
            ],
            [
              "Step 2",
              "Spend 15"
            ],
            [
              "Step 3",
              "5 left"
            ],
            [
              "Step 4",
              "Accept 5"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "setup": "start"
        },
        {
          "code": "# Set starting budget and sum two expense items\nbudget = 20\nspent = 6 + 9\n# Subtract total spent from budget and check if at least 5 remains\nremaining = budget - spent\nprint(remaining)\nprint(remaining >= 5)",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "5\nTrue"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "Write 20 in the budget column. After the second line, spent is 15. Subtraction gives 5. The last line asks whether another five-minute job fits. You can read all four results from the table even without a computer."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Predict the last line if the second task takes 10 minutes."
        },
        {
          "iq": [
            {
              "q": "Predict the last line if the second task takes 10 minutes.",
              "a": "Four minutes remain. The last comparison is False. Try 8 minutes next and verify that six minutes remain."
            }
          ]
        }
      ],
      "check": [
        "Which test distinguishes greater than from greater than or equal?",
        "Exactly five minutes left",
        "Ten minutes left",
        "Both rules accept ten. Only equality distinguishes them. A test aimed at a likely bug can be more useful than many easy examples.",
        0
      ],
      "quiz": [
        "Trace a decision by hand",
        [
          "A trace is a record of how a program’s values change while it runs. A test compares what actually happened with a result you expected before running it.",
          "An application accepts input, does work and produces a result. AI engineering combines learned models with ordinary software, data and checks to solve a user’s problem.",
          "A rule is a decision someone writes explicitly. A trained model learns a mapping by adjusting itself using examples. Inference means applying that learned mapping to new input."
        ],
        0
      ],
      "transfer": [
        "A manual queue costs ₹12 per ticket. A draft costs ₹2, then review costs ₹6 on every ticket. How many rupees do 50 tickets save?",
        "Price the whole workflow.",
        200.0,
        "50 × (12 − 2 − 6) = 200. If fixing one error costs ₹100, two errors consume the saving. Track corrections per 50 before expanding."
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "1": "Evaluate 20 before assigning budget. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Compute 6 and 9 before applying Add. Track units or tensor dimensions, then write the result beside spent.",
          "4": "Compute budget and spent before applying Sub. Track units or tensor dimensions, then write the result beside remaining.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
