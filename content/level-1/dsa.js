registerChapter({
  "id": "dsa",
  "icon": "🧩",
  "level": "L1",
  "name": "DSA with Python",
  "desc": "Coding rounds are cleared with DSA — learn the patterns in Python, not syntax memorisation.",
  "intro": [
    "A data structure organizes values. An algorithm specifies how to use them. To find a ticket by ID, a scan may read every row. Building a dictionary costs an initial pass and makes repeated lookups cheaper on average.",
    "Compare one lookup with a million lookups and include the cost of building the index.",
    "by_id = {row[\"id\"]: row for row in rows}"
  ],
  "synopsis": "Choose the right data structures and reason about runtime and memory.",
  "lessons": [
    {
      "title": "Big-O Notation",
      "definition": "Big O describes an upper bound on how resource use grows with input size, ignoring constant factors.",
      "mins": 20,
      "tags": [
        "complexity",
        "growth",
        "amortized",
        "space"
      ],
      "blocks": [
        {
          "p": "Big-O describes how cost <i>grows</i> as input grows — not how fast code runs on your laptop. It is the language of technical interviews and the first thing you check when a pipeline 'suddenly got slow'. One hour of Big-O changes how you read every loop you ever write."
        },
        {
          "fig": {
            "t": "Growth curves — the visual cheat sheet",
            "cap": "n = input size. The gap between O(n) and O(n²) is why nested loops melt at 100k rows.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"30\" width=\"770\" height=\"220\" fill=\"none\" stroke=\"rgba(255,255,255,.15)\"/><line x1=\"60\" y1=\"250\" x2=\"830\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><line x1=\"60\" y1=\"30\" x2=\"60\" y2=\"250\" stroke=\"rgba(255,255,255,.3)\"/><path d=\"M60,240 L830,238\" stroke=\"#22c55e\" stroke-width=\"2.5\" fill=\"none\"/><path d=\"M60,240 L430,140 L830,40\" stroke=\"#fb923c\" stroke-width=\"2.5\" fill=\"none\" stroke-dasharray=\"6 4\"/><path d=\"M60,242 L200,235 L400,190 L600,60\" stroke=\"#ef4444\" stroke-width=\"2.5\" fill=\"none\"/><path d=\"M60,243 L830,225\" stroke=\"#38bdf8\" stroke-width=\"2.5\" fill=\"none\" stroke-dasharray=\"2 4\"/><text x=\"700\" y=\"228\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">O(1)</text><text x=\"640\" y=\"70\" fill=\"#ef4444\" font-size=\"12\" font-weight=\"700\">O(n²)</text><text x=\"480\" y=\"110\" fill=\"#fb923c\" font-size=\"12\" font-weight=\"700\">O(n log n)</text><text x=\"740\" y=\"230\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">O(n)</text><text x=\"445\" y=\"278\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">input size n →</text><text x=\"30\" y=\"40\" fill=\"#9a9a9a\" font-size=\"11\">time</text><text x=\"430\" y=\"296\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">at n=100,000: O(n) ≈ 0.1s · O(n log n) ≈ 1.7s · O(n²) ≈ 3 hours</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The common classes"
        },
        {
          "table": {
            "head": [
              "Complexity",
              "Name",
              "Typical code",
              "n = 1M → steps"
            ],
            "rows": [
              [
                "<code>O(1)</code>",
                "constant",
                "<code>dict[key]</code>, <code>arr[i]</code>",
                "1"
              ],
              [
                "<code>O(log n)</code>",
                "logarithmic",
                "binary search",
                "~20"
              ],
              [
                "<code>O(n)</code>",
                "linear",
                "one loop over the data",
                "1M"
              ],
              [
                "<code>O(n log n)</code>",
                "linearithmic",
                "sorting",
                "~20M"
              ],
              [
                "<code>O(n²)</code>",
                "quadratic",
                "nested loops",
                "10¹² — dead"
              ],
              [
                "<code>O(2ⁿ)</code>",
                "exponential",
                "brute-force subsets",
                "universe-scale"
              ]
            ],
            "cap": "Interview translation: 'what happens when input ×10?' — O(n) does 10× work; O(n²) does 100×."
          }
        },
        {
          "h": "How to read complexity off code"
        },
        {
          "code": "# Count nested iterations over input size n to derive Big-O complexity\ndef f(xs, target):                 # n = len(xs)\n    a = xs[0]                       # O(1)\n    # Single pass checks each element once -> O(n)\n    for x in xs:                    # O(n)\n        if x == target: return x\n    # Nested loop checks all (i, j) pairs -> O(n^2)\n    for i in range(len(xs)):        # O(n²) ← nested loop over n\n        for j in range(len(xs)):\n            if xs[i] + xs[j] == target:\n                return (i, j)\n    return None\n# total: O(n²) — the WORST term dominates as n grows\n",
          "lang": "python",
          "label": "count the loops over n"
        },
        {
          "note": {
            "t": "tip",
            "title": "Rules of thumb",
            "text": "Sequential blocks → add, keep the worst. Nested loops → multiply. Halving the search space each step (binary search) → log n. Drop constants: O(2n) is O(n); O(500) is O(1)."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Space complexity and amortized cost"
        },
        {
          "code": "# Materializes all n squares in memory at once: O(n) extra space\ndef sum_squares_bad(n):\n    return sum([i * i for i in range(n)])     # O(n) TIME + O(n) SPACE (the list)\n\n# Streams squares lazily through a generator: O(1) extra space\ndef sum_squares_good(n):\n    return sum(i * i for i in range(n))       # O(n) time + O(1) space (generator)\n\n# amortized: list.append is \"O(1)\" — occasionally the list resizes (O(n)),\n# but spread across n appends it averages out to O(1) per append.\n",
          "lang": "python",
          "label": "same output, different footprint"
        },
        {
          "h": "Python's built-in costs — the table interviews use"
        },
        {
          "table": {
            "head": [
              "Operation",
              "list",
              "dict",
              "set"
            ],
            "rows": [
              [
                "index / key access",
                "O(1)",
                "O(1)",
                "—"
              ],
              [
                "search for a value",
                "O(n)",
                "—",
                "O(1)"
              ],
              [
                "append / add",
                "O(1)*",
                "O(1)",
                "O(1)"
              ],
              [
                "insert / remove at front",
                "O(n)",
                "—",
                "—"
              ],
              [
                "membership <code>in</code>",
                "O(n)",
                "O(1) keys",
                "O(1)"
              ],
              [
                "sort",
                "O(n log n)",
                "—",
                "—"
              ]
            ],
            "cap": "*amortized. The single highest-leverage fact: <code>x in list</code> is O(n) but <code>x in set</code> is O(1)."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Amortized analysis, properly"
        },
        {
          "p": "When a rare expensive operation is 'paid for' by many cheap ones, we quote the average. <code>list.append</code> occasionally copies the whole array into a bigger one, but doubling capacity means copies cost 1 + ½ + ¼ + … ≈ 2 per element lifetime — hence O(1) amortized. Same logic: dict resizes, deque blocks. Interview form: 'append is O(1) amortized, O(n) worst-case single call'."
        },
        {
          "iq": [
            {
              "q": "What does Big-O actually measure?",
              "a": "The asymptotic growth rate of cost versus input size, ignoring constants and lower-order terms — a statement about scaling behaviour, not absolute speed."
            },
            {
              "q": "Why is a dict lookup O(1) while a list search is O(n)?",
              "a": "A dict hashes the key and jumps straight to a bucket (hash table); a list must scan element by element until it finds the value. The hash table trades memory for constant-time access."
            },
            {
              "q": "Your function is slow at 10k rows but fine at 1k — what do you suspect first?",
              "a": "A hidden quadratic: an O(n) membership test or concat inside a loop. Convert inner scans to sets/dicts, batch concatenations, and measure with timeit to confirm the complexity class."
            },
            {
              "q": "O(n log n) vs O(n²) at n = 100,000 — practical difference?",
              "a": "Roughly n/log n ≈ 6,000× fewer operations — minutes vs months in raw Python. This single ratio is why sort-based algorithms beat pairwise comparisons at scale."
            }
          ]
        },
        {
          "hw": [
            "Instrument three versions of duplicate-detection (nested loops, sort+adjacent, set) with timeit at n = 1k/10k/100k and map the timings to their Big-O classes."
          ]
        }
      ],
      "check": [
        "Processing n rows by scanning all n rows for each one takes what order of work?",
        "Quadratic",
        "Linear",
        "There are n groups of n comparisons. Doubling n roughly quadruples the comparison count.",
        0
      ],
      "quiz": [
        "Big-O Notation",
        [
          "A linked list connects nodes by references. Reaching a distant item requires following links.",
          "Recursion solves a problem through smaller calls. A base case gives a direct answer and ends the chain.",
          "Big O describes an upper bound on how resource use grows with input size, ignoring constant factors."
        ],
        2
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "2": "Evaluate xs[0] before assigning a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Bind x to each item of xs. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Bind i to each item of range(len(xs)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Return None to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Return x to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Bind j to each item of range(len(xs)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Enter this branch only if xs[i] + xs[j] == target is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "10": "Return (i, j) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Arrays & Strings",
      "definition": "An array indexes positions directly. A string is a sequence of characters and is immutable in Python.",
      "mins": 32,
      "tags": [
        "two pointers",
        "sliding window",
        "prefix sums"
      ],
      "blocks": [
        {
          "p": "Arrays and strings are the substrate of 80% of interview problems. Python gives you lists/strings plus slicing; the interview gives you <b>patterns</b>: two pointers, sliding window and prefix sums. Learn the patterns, not problems — each solves a whole family."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The toolbox you already have"
        },
        {
          "code": "# Create a list and exercise O(1) end append/pop and index mutation\nxs = [3, 1, 4, 1, 5]\nxs.append(9); xs.pop(); xs[0] = 42\n# Slice in reverse, return a new sorted copy, and search/count elements\nxs[::-1]                    # reversed copy\nsorted(xs)                  # new sorted list — O(n log n)\nxs.index(4); xs.count(1)\n# Split, join, and normalize strings via non-mutating methods\ns = \"hello world\"\ns.split(); \"-\".join([\"a\", \"b\"])      # join is THE way to build strings\ns.startswith(\"he\"); s.strip(); s.lower()\n# strings are IMMUTABLE: s[0] = \"H\" raises — build new strings or use lists\n",
          "lang": "python",
          "label": "list & string ops you must not think twice about"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why += on strings in loops is a trap",
            "text": "Strings are immutable, so repeated <code>s += ch</code> can copy the whole string each time — O(n²). Collect parts in a list and <code>''.join(parts)</code> once: O(n). The .join pattern is the senior signature."
          }
        },
        {
          "h": "Two pointers — converge from both ends"
        },
        {
          "code": "# Converge two pointers from both ends of a sorted list to find target sum in O(n)\ndef two_sum_sorted(xs, target):\n    lo, hi = 0, len(xs) - 1\n    while lo < hi:\n        # Compare current pair sum against target and move the tighter bound inward\n        s = xs[lo] + xs[hi]\n        if s == target: return lo, hi\n        if s < target: lo += 1       # need bigger\n        else:          hi -= 1       # need smaller\n    return None\n# O(n) time, O(1) space — vs O(n²) for nested loops\n\n# Mirror-compare outer characters inward until pointers cross\ndef is_palindrome(s):\n    lo, hi = 0, len(s) - 1\n    while lo < hi:\n        if s[lo] != s[hi]: return False\n        lo += 1; hi -= 1\n    return True\n",
          "lang": "python",
          "label": "pattern: sorted array pair-sum & palindrome"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Sliding window — subarrays/substring problems"
        },
        {
          "code": "# Track the longest duplicate-free substring using a sliding window and last-seen map\ndef longest_unique(s: str) -> int:\n    seen, best = {}, 0\n    left = 0                          # window = s[left..right]\n    for right, ch in enumerate(s):\n        # Jump left past any duplicate character currently inside [left, right]\n        if ch in seen and seen[ch] >= left:\n            left = seen[ch] + 1       # window shrinks from the left\n        # Record latest index of ch and update maximum window length\n        seen[ch] = right\n        best = max(best, right - left + 1)\n    return best\n\n# Expect 3 for \"abcabcbb\" (\"abc\")\nprint(longest_unique(\"abcabcbb\"))     # 3 — \"abc\"\n# template: expand right each step; shrink left only when the constraint breaks\n",
          "lang": "python",
          "label": "pattern: longest substring without repeats"
        },
        {
          "note": {
            "t": "tip",
            "title": "When to smell a sliding window",
            "text": "Keywords: 'substring/subarray', 'longest/shortest', 'at most k…', 'contiguous'. The insight: instead of re-examining every start (O(n²)), the window slides — each index enters and leaves once → O(n)."
          }
        },
        {
          "h": "Prefix sums — O(1) range queries"
        },
        {
          "code": "# Import accumulate to compute running cumulative sums in O(n)\nfrom itertools import accumulate\n\n# Prepend 0 so prefix[k] equals the sum of the first k elements\nxs = [2, 4, 1, 3, 5]\nprefix = [0, *accumulate(xs)]          # [0, 2, 6, 7, 10, 15]\n# sum of xs[i..j] inclusive:\n# Subtract prefix sums to answer any inclusive slice sum in O(1)\ndef range_sum(i, j):\n    return prefix[j + 1] - prefix[i]\n\nprint(range_sum(1, 3))                 # 4+1+3 = 8 — O(1) per query\n",
          "lang": "python",
          "label": "pattern: precompute once, query forever"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "In-place tricks and the interview classics"
        },
        {
          "code": "# Reverse slice xs[lo..hi] in place using symmetric two-pointer swaps\ndef reverse(xs, lo=0, hi=None):\n    hi = (hi if hi is not None else len(xs)) - 1\n    while lo < hi:\n        xs[lo], xs[hi] = xs[hi], xs[lo]   # tuple swap — python superpower\n        lo += 1; hi -= 1\n\n# Rotate right by k in O(1) space by reversing whole list, then prefix, then suffix\ndef rotate(xs, k):                     # rotate right by k, in place\n    n = len(xs); k %= n\n    reverse(xs); reverse(xs, 0, k - 1); reverse(xs, k)   # the 3-reversal trick\n\n# Mutate sample list in place and print the 3-step rotated result\na = [1, 2, 3, 4, 5, 6, 7]\nrotate(a, 3)\nprint(a)                               # [5, 6, 7, 1, 2, 3, 4]\n",
          "lang": "python",
          "label": "rotate & dedupe in-place (O(1) extra space)"
        },
        {
          "iq": [
            {
              "q": "How do you recognise a two-pointer problem?",
              "a": "Sorted input + pair/triplet targets, or palindrome structure, or removing elements in place. If a nested loop compares every pair, ask: can two indices converge instead?"
            },
            {
              "q": "Sliding window vs two pointers — same thing?",
              "a": "Sliding window IS two pointers with a constraint function: the window [left..right] must satisfy a property, so left chases right. Classic signal words: contiguous + longest/shortest + at most k."
            },
            {
              "q": "Why is join preferred over += when building strings?",
              "a": "Immutability makes += potentially O(n²) (repeated copying); collecting parts and joining once is O(n). At 100k parts the difference is seconds vs hours."
            }
          ]
        },
        {
          "hw": [
            "Solve: max average of any k-length subarray (window), two-sum on a sorted array (pointers), and range-sum queries via prefix sums — then re-solve each brute-force and time both at n=10k."
          ]
        },
        {
          "h": "Longest unique window"
        },
        {
          "p": "Keep the last position of each character and a left boundary. A repeat inside the live window jumps that boundary past its earlier copy. A repeat outside the window must never pull the boundary backward. This invariant replaces a nested scan with expected linear time and memory proportional to the alphabet seen."
        },
        {
          "code": "# Return length of longest substring without repeated characters\ndef longest(text):\n    left = best = 0\n    last = {}\n    for right, char in enumerate(text):\n        # Advance left monotonically past any prior occurrence of char\n        left = max(left, last.get(char,-1)+1)\n        best = max(best,right-left+1)\n        last[char] = right\n    return best\n# Verify empty, overlapping-repeat (\"abba\"), and shifted-window (\"pwwkew\") cases\nprint([longest(s) for s in [\"\",\"abba\",\"pwwkew\"]])",
          "label": "Longest unique window",
          "lang": "python",
          "verify": "run",
          "out": "[0, 2, 3]"
        },
        {
          "task": "Remove max around the new left boundary. Which case breaks?",
          "solution": "In abba, the final a previously occurred before the active window. Jumping backward incorrectly admits both b characters."
        }
      ],
      "check": [
        "Why can repeatedly removing the first element of a Python list be expensive?",
        "Remaining references shift left",
        "Python sorts the list each time",
        "A list uses a contiguous reference array. A deque avoids shifting the whole array for front removal.",
        0
      ],
      "quiz": [
        "In abba, the last a refers to a position before the current window. What happens to left?",
        [
          "Move left back to 1.",
          "Keep the current boundary.",
          "Reset the entire window."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate [3, 1, 4, 1, 5] before assigning xs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 42 before assigning xs[0]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Call sorted and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Call xs.count and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "8": "Evaluate 'hello world' before assigning s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Call '-'.join and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Call s.lower and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Linked Lists",
      "definition": "A linked list connects nodes by references. Reaching a distant item requires following links.",
      "mins": 20,
      "tags": [
        "ListNode",
        "dummy head",
        "fast/slow",
        "Floyd"
      ],
      "blocks": [
        {
          "p": "A linked list trades array indexing for cheap insertions: each node holds a value and a pointer to the next. You rarely use them in Python production code — but interviews love them because they test pointer discipline, and the patterns (dummy head, fast/slow) transfer to trees and graphs."
        },
        {
          "fig": {
            "t": "Singly linked list",
            "cap": "Head → node → node → None. No indexes: reaching the 5th node means walking 5 hops.",
            "svg": "<svg viewBox=\"0 0 860 200\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"70\" width=\"120\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"90.0\" y=\"99.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">head</text><line x1=\"150\" y1=\"95\" x2=\"205\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"210\" y=\"70\" width=\"130\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"275.0\" y=\"99.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">val: 1 | next</text><line x1=\"340\" y1=\"95\" x2=\"395\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"400\" y=\"70\" width=\"130\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"465.0\" y=\"99.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">val: 2 | next</text><line x1=\"530\" y1=\"95\" x2=\"585\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"590\" y=\"70\" width=\"130\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"655.0\" y=\"99.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">val: 3 | next</text><line x1=\"720\" y1=\"95\" x2=\"775\" y2=\"95\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"780\" y=\"70\" width=\"60\" height=\"50\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"810.0\" y=\"99.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">None</text><text x=\"430\" y=\"170\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">O(1) insert/delete at a known node · O(n) search · no random access</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The node + the basics"
        },
        {
          "code": "# Define a singly linked list node holding a value and next reference\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n\n# Walk from head to None collecting node values into a Python list\ndef to_list(head):\n    out = []\n    while head:\n        out.append(head.val)\n        head = head.next          # the walk\n    return out\n\n# Chain ListNode objects sequentially from a non-empty iterable of values\ndef build(values):\n    head = cur = ListNode(values[0])\n    for v in values[1:]:\n        cur.next = ListNode(v)\n        cur = cur.next\n    return head\n\n# Build 1->2->3 and convert back to [1, 2, 3]\nprint(to_list(build([1, 2, 3])))   # [1, 2, 3]\n",
          "lang": "python",
          "label": "ListNode and traversal"
        },
        {
          "h": "Reverse a linked list — THE interview classic"
        },
        {
          "code": "# Reverse a singly linked list in-place in O(n) time and O(1) space\ndef reverse(head):\n    prev = None\n    cur = head\n    while cur:\n        # Save next pointer before redirecting cur.next backward to prev\n        nxt = cur.next        # 1. save the rest\n        cur.next = prev       # 2. flip the pointer\n        # Shift prev and cur one node forward along the original list\n        prev = cur            # 3. advance prev\n        cur = nxt             # 4. advance cur\n    return prev               # new head\n\n# Verify reversing [1, 2, 3] yields [3, 2, 1]\nprint(to_list(reverse(build([1, 2, 3]))))   # [3, 2, 1]\n",
          "lang": "python",
          "label": "iterative reversal — memorise the three variables"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why this one matters",
            "text": "It's the #1 asked linked-list problem and the template for in-place pointer surgery: save → flip → advance. Draw the three arrows on paper once and the code is yours forever."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dummy head — delete like a pro"
        },
        {
          "code": "# Remove every node with value == val using a sentinel before head\ndef delete_val(head, val):\n    dummy = ListNode(0, head)         # dummy BEFORE head\n    cur = dummy\n    while cur.next:\n        # Unlink matching child node, or advance cur only when no node was skipped\n        if cur.next.val == val:\n            cur.next = cur.next.next  # bypass — works even for the head\n        else:\n            cur = cur.next\n    return dummy.next\n\n# without dummy, deleting the head needs a special case; with dummy: none.\n",
          "lang": "python",
          "label": "sentinel node removes edge cases"
        },
        {
          "h": "Fast & slow pointers"
        },
        {
          "code": "# Detect a cycle in O(1) space using Floyd's slow (1x) and fast (2x) pointers\ndef has_cycle(head):                  # tortoise & hare\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        # Pointer identity (is) detects meeting at the same node\n        if slow is fast: return True\n    return False\n\n# Return the middle node by stopping when the 2x pointer reaches the tail\ndef middle(head):                     # 1→2→3→4→5 gives 3\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n    return slow\n",
          "lang": "python",
          "label": "cycle detection (Floyd) + middle in one pass"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Merge two sorted lists — the building block of merge sort"
        },
        {
          "code": "# Merge two sorted linked lists by splicing smaller nodes onto a sentinel tail\ndef merge_sorted(a, b):\n    dummy = tail = ListNode()\n    while a and b:\n        # Attach whichever front node is smaller and advance that list\n        if a.val <= b.val:\n            tail.next, a = a, a.next\n        else:\n            tail.next, b = b, b.next\n        tail = tail.next\n    # Link any remaining non-empty suffix directly in O(1)\n    tail.next = a or b               # append the leftover\n    return dummy.next\n\nprint(to_list(merge_sorted(build([1, 3, 5]), build([2, 4]))))   # [1,2,3,4,5]\n",
          "lang": "python",
          "label": "dummy + tail-walking merge"
        },
        {
          "table": {
            "head": [
              "Operation",
              "Linked list",
              "Python list (array)"
            ],
            "rows": [
              [
                "Access i-th",
                "O(n) walk",
                "O(1) index"
              ],
              [
                "Insert/delete at known node",
                "O(1)",
                "O(n) shift"
              ],
              [
                "Search value",
                "O(n)",
                "O(n)"
              ],
              [
                "Memory",
                "extra pointer per node",
                "compact, cache-friendly"
              ],
              [
                "Real-world (Python)",
                "rarely — deque covers queue needs",
                "the default"
              ]
            ],
            "cap": "Interview line: 'in production Python I'd use a list/deque; linked lists matter for the pointer-manipulation patterns and in other languages.'"
          }
        },
        {
          "iq": [
            {
              "q": "Reverse a linked list — talk through it.",
              "a": "Three moving references: prev=None, cur=head. Loop: save cur.next, point cur.next at prev, slide prev and cur forward. Return prev — the old tail is the new head. O(n) time, O(1) space."
            },
            {
              "q": "How does Floyd's algorithm find a cycle?",
              "a": "Two pointers at speeds 1 and 2. Inside a loop they must eventually meet (relative speed 1). Once met, reset one pointer to head and move both at speed 1 — they re-meet exactly at the cycle's entry node."
            },
            {
              "q": "Why the dummy-head trick?",
              "a": "It guarantees every real node has a predecessor, so head-insertion/deletion stops being a special case. One extra node removes a whole family of if-statements — a pattern reused in merges and in interview edge-case handling."
            }
          ]
        },
        {
          "hw": [
            "Implement reverse (iterative + recursive), delete_val with dummy, has_cycle and merge_sorted — then chain them: build → reverse → merge with a second list → verify with to_list."
          ]
        }
      ],
      "check": [
        "Given only the head, how many links might you follow to reach the final node of an n-node singly linked list?",
        "n − 1",
        "One",
        "Each node names its successor. There is no direct indexing shortcut without additional structure.",
        1
      ],
      "quiz": [
        "Linked Lists",
        [
          "Dynamic programming saves solutions to overlapping subproblems so each state needs solving only once.",
          "A stack removes the newest item first. A queue serves the oldest first.",
          "A linked list connects nodes by references. Reaching a distant item requires following links."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Evaluate [] before assigning out. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Recheck head before every iteration. Identify the update or exit that guarantees termination.",
          "12": "Return out to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Evaluate the arguments to ListNode and call it before binding head. Check the returned type. A function that mutates in place may return None.",
          "17": "Bind v to each item of values[1:]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Return head to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Bind self.val to the same object as val. Rebinding one name and changing a shared object have different effects.",
          "4": "Bind self.next to the same object as next. Rebinding one name and changing a shared object have different effects.",
          "10": "Call out.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "11": "Evaluate head.next before assigning head. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate the arguments to ListNode and call it before binding cur.next. Check the returned type. A function that mutates in place may return None.",
          "19": "Evaluate cur.next before assigning cur. Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Stacks & Queues",
      "definition": "A stack removes the newest item first. A queue serves the oldest first.",
      "mins": 18,
      "tags": [
        "LIFO",
        "FIFO",
        "deque",
        "monotonic stack"
      ],
      "blocks": [
        {
          "p": "Stacks (last-in, first-out) and queues (first-in, first-out) are discipline, not data structures: they define the <i>order</i> of access. Python maps them to <code>list</code> and <code>collections.deque</code>. They power parsing, undo, DFS/BFS, and the monotonic-stack pattern that solves a whole family of 'next greater' problems."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Stack — LIFO with a list"
        },
        {
          "code": "# Use a Python list as a LIFO stack with O(1) append and pop\nstack = []\nstack.append(\"a\")            # push\nstack.append(\"b\")\nstack.append(\"c\")\n# Read the top without removing (stack[-1]), then pop it\nprint(stack[-1])             # peek → 'c'  (check emptiness first!)\nprint(stack.pop())           # pop → 'c'   LIFO\n\n# classic: matching brackets\n# Verify nested (), [], and {} delimiters match in LIFO order\ndef balanced(s: str) -> bool:\n    pairs = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    stack = []\n    for ch in s:\n        # Push opening brackets; match closing brackets against the stack top\n        if ch in \"([{\":\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack          # leftovers = unbalanced\n\nprint(balanced(\"{[()]}\"), balanced(\"{[(]}\"))   # True False\n",
          "lang": "python",
          "label": "push/pop/peek — all O(1)"
        },
        {
          "h": "Queue — FIFO with deque"
        },
        {
          "code": "# Import double-ended queue supporting O(1) pops/appends at both ends\nfrom collections import deque\n\n# Enqueue items on the right and dequeue FIFO from the left in O(1)\nq = deque()\nq.append(\"a\")                # enqueue at right\nq.append(\"b\")\nprint(q.popleft())           # dequeue → 'a'  FIFO — O(1)\nprint(q.pop())               # also O(1) at right when you need LIFO\n\n# why not a list?  list.pop(0) shifts every element — O(n).\n# deque is a doubly-linked block structure: both ends are O(1).\n",
          "lang": "python",
          "label": "deque: O(1) at BOTH ends"
        },
        {
          "note": {
            "t": "danger",
            "title": "The one rule",
            "text": "Queue in Python = <b>deque</b>, never list. <code>list.pop(0)</code> is the classic hidden O(n) — the exact bug pattern Big-O topic warned about."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Monotonic stack — the 'next greater element' family"
        },
        {
          "code": "# Compute days until a warmer temperature for each day using a monotonic decreasing stack\ndef daily_temps(temps):\n    n = len(temps)\n    ans = [0] * n\n    stack = []                        # indices, temps decreasing (monotonic)\n    for i, t in enumerate(temps):\n        # Pop cooler prior days now resolved by warmer temperature t on day i\n        while stack and temps[stack[-1]] < t:\n            j = stack.pop()           # t is the answer for day j\n            ans[j] = i - j\n        stack.append(i)\n    return ans\n\nprint(daily_temps([73, 74, 75, 71, 69, 76]))   # [1,1,3,2,1,0]\n",
          "lang": "python",
          "label": "daily temperatures — one pass, O(n)"
        },
        {
          "p": "The insight: each index is pushed once and popped once → O(n) total, versus O(n²) scanning for each day. The stack <i>remembers unresolved questions</i> in decreasing order; a bigger value resolves all of them at once."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Design problems — the interview favourites"
        },
        {
          "code": "# Stack supporting O(1) push, pop, top, and minimum lookup\nclass MinStack:\n    def __init__(self):\n        self.st = []                  # (value, min_so_far) pairs\n\n    # Store each value paired with the running minimum at that stack depth\n    def push(self, v):\n        m = v if not self.st else min(v, self.st[-1][1])\n        self.st.append((v, m))\n\n    # Expose O(1) pop, top value, and cached prefix minimum\n    def pop(self):    self.st.pop()\n    def top(self):    return self.st[-1][0]\n    def get_min(self): return self.st[-1][1]\n\n# Push sequence (5, 3, 7, 1) and verify min reverts from 1 to 3 after pop\nms = MinStack()\nfor x in (5, 3, 7, 1): ms.push(x)\nprint(ms.get_min())     # 1\nms.pop()\nprint(ms.get_min())     # 3   — still O(1): we cached mins as we pushed\n",
          "lang": "python",
          "label": "MinStack — get min in O(1)"
        },
        {
          "code": "# Implement a FIFO queue using separate inbox and reversed outbox stacks\nclass QueueViaStacks:\n    def __init__(self):\n        self.inb, self.out = [], []\n\n    # Push new arrivals onto the inbox stack in O(1)\n    def push(self, x):\n        self.inb.append(x)                       # O(1)\n\n    # Pour inbox into outbox only when outbox empties so each element moves at most once\n    def pop(self):\n        if not self.out:                         # refill only when empty\n            while self.inb:\n                self.out.append(self.inb.pop())  # reverses order → FIFO\n        return self.out.pop()                    # amortized O(1)\n",
          "lang": "python",
          "label": "Queue via two stacks — the classic brain teaser"
        },
        {
          "iq": [
            {
              "q": "Stack vs queue — where does each show up in real systems?",
              "a": "Stacks: function call stacks, undo history, parser/parsing, DFS. Queues: task scheduling, message brokers, BFS, rate limiting. The names describe access discipline, not storage."
            },
            {
              "q": "Why deque over list for queues?",
              "a": "list.pop(0)/insert(0) shift all elements (O(n)); deque maintains O(1) at both ends with linked blocks. Same API style, correct complexity."
            },
            {
              "q": "How does the monotonic stack achieve O(n)?",
              "a": "Each index enters and leaves the stack exactly once, so total work is O(2n) despite the nested while — amortized reasoning, the same argument as list.append."
            }
          ]
        },
        {
          "hw": [
            "Implement balanced() for 6 bracket types, MinStack, QueueViaStacks, and daily_temps — then time daily_temps vs brute force at n=10k to see O(n) vs O(n²) in real seconds."
          ]
        }
      ],
      "check": [
        "Which structure finds the fewest edges from a source in an unweighted graph using BFS?",
        "FIFO queue",
        "LIFO stack",
        "First-in first-out expands a complete distance layer before the next one. A stack can follow a long branch first.",
        1
      ],
      "quiz": [
        "Stacks & Queues",
        [
          "A stack removes the newest item first. A queue serves the oldest first.",
          "A graph connects vertices by edges. Breadth-first traversal explores layers while depth-first follows a branch.",
          "Sorting orders items. Binary search repeatedly halves a sorted search interval."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 12,
        "guide": {
          "1": "Evaluate [] before assigning stack. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Call stack.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "3": "Call stack.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Call stack.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate {')': '(', ']': '[', '}': '{'} before assigning pairs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Evaluate [] before assigning stack. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Bind ch to each item of s. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Return not stack to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Enter this branch only if ch in '([{' is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "17": "Call stack.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "18": "Enter this branch only if ch in pairs is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "19": "Enter this branch only if not stack or stack.pop() != pairs[ch] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "20": "Return False to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Hashing & Maps",
      "definition": "A hash table uses a key-derived location to find entries and compares keys to resolve collisions.",
      "mins": 20,
      "tags": [
        "hash table",
        "Counter",
        "two-sum",
        "collisions"
      ],
      "blocks": [
        {
          "p": "Hash maps (dict/set) turn <i>searching</i> from O(n) into O(1) by remembering where things live. Most interview 'aha' moments are one sentence: <b>store what you've seen in a dict, so lookup replaces a second loop</b>. Two-sum is the gateway; frequency maps are the workhorse."
        },
        {
          "fig": {
            "t": "How a hash table finds things in O(1)",
            "cap": "key → hash → bucket → direct compare. Collisions are normal and handled by chaining/probing.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"95\" width=\"130\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"105.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">\"name\"</text><text x=\"105.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">key</text><line x1=\"175\" y1=\"123\" x2=\"235\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"205.0\" y=\"116.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">hash()</text><rect x=\"240\" y=\"95\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"315.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">index = 3</text><text x=\"315.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">hash % size</text><line x1=\"395\" y1=\"123\" x2=\"455\" y2=\"123\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"460\" y=\"40\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"520.0\" y=\"66.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">bucket 0</text><rect x=\"460\" y=\"95\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"520.0\" y=\"114.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">bucket 3</text><text x=\"520.0\" y=\"132.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">→ value</text><rect x=\"460\" y=\"150\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"520.0\" y=\"176.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">bucket 7</text><rect x=\"460\" y=\"205\" width=\"120\" height=\"34\" rx=\"10\" fill=\"#101010\" stroke=\"#9a9a9a\" stroke-width=\"1.4\"/><text x=\"520.0\" y=\"226.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\" font-weight=\"700\">… buckets</text><line x1=\"615\" y1=\"117\" x2=\"665\" y2=\"117\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"670\" y=\"95\" width=\"150\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"745.0\" y=\"120.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">value</text><text x=\"745.0\" y=\"138.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">O(1) — one hop</text><text x=\"430\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">collision: two keys → same bucket → chain them; dict still averages O(1)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The frequency-map pattern"
        },
        {
          "code": "# Count character frequencies manually with dict.get(ch, 0)\ndef char_count(s):\n    freq = {}\n    for ch in s:\n        freq[ch] = freq.get(ch, 0) + 1     # get with default — no KeyError\n    return freq\n\n# Use Counter for concise frequency tallying and top-k extraction\nfrom collections import Counter, defaultdict\nprint(Counter(\"mississippi\").most_common(2))   # [('i',4), ('s',4)]\n\n# Group anagrams under their sorted-character signature using defaultdict(list)\ngroups = defaultdict(list)                     # auto-create missing keys\nfor word in [\"eat\", \"tea\", \"tan\", \"ate\"]:\n    groups[\"\".join(sorted(word))].append(word)  # anagram key!\nprint(list(groups.values()))                    # [['eat','tea','ate'], ['tan']]\n",
          "lang": "python",
          "label": "count things — the most-used template in DSA"
        },
        {
          "h": "Two-sum — the O(n²) → O(n) moment"
        },
        {
          "code": "# Return indices of two numbers summing to target in a single O(n) pass\ndef two_sum(nums, target):\n    seen = {}                        # value → index\n    for i, x in enumerate(nums):\n        # Check if the needed complement was already indexed before storing x\n        if target - x in seen:       # O(1) — replaces the second loop\n            return [seen[target - x], i]\n        seen[x] = i\n    return []\n# brute force nested loop = O(n²); hash map = O(n) time, O(n) space.\n",
          "lang": "python",
          "label": "the pattern every interviewer expects"
        },
        {
          "note": {
            "t": "tip",
            "title": "The meta-pattern",
            "text": "Nested loops asking 'have I seen X before?' → replace the inner loop with a dict/set built as you go. Same trick solves duplicates, pairs, cycles, subarray sums. Space for time is the standard DSA trade."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "dict vs set — which when"
        },
        {
          "table": {
            "head": [
              "Need",
              "Use",
              "Cost"
            ],
            "rows": [
              [
                "Have I seen this value?",
                "<code>set</code>",
                "O(1)"
              ],
              [
                "Where did I see it / count it?",
                "<code>dict</code>",
                "O(1)"
              ],
              [
                "Top-k frequent",
                "<code>Counter</code> + heap",
                "O(n log k)"
              ],
              [
                "Ordered by insertion",
                "<code>dict</code> (3.7+)",
                "O(1)"
              ],
              [
                "Key must be immutable",
                "tuple/frozendict keys",
                "hashable required"
              ]
            ]
          }
        },
        {
          "code": "# Deduplicate rows by (user, date) composite key while preserving first-seen order\nseen = set()\nunique_rows = []\nfor row in rows:\n    key = (row[\"user\"], row[\"date\"])    # tuple = hashable composite key\n    # Insert unseen composite keys into the set and append row once\n    if key not in seen:\n        seen.add(key)\n        unique_rows.append(row)          # dedupe preserving order\n",
          "lang": "python",
          "label": "grouping & dedup in real pipelines"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What hash() really is — and why keys must be immutable"
        },
        {
          "code": "# Demonstrate hash consistency across strings, equal numeric types, and immutable tuples\nprint(hash(\"hello\"))          # deterministic within one process\nprint(hash(3.0) == hash(3))   # True — equal values hash equal (numeric rule!)\nprint(hash((1, 2)))           # tuples hash fine — immutable\n# hash([1, 2])                # TypeError: unhashable — mutability would break\n                              # the key→bucket invariant if contents changed\n",
          "lang": "python",
          "label": "hash behaviour"
        },
        {
          "p": "The invariant: <code>a == b</code> must imply <code>hash(a) == hash(b)</code>, and a key's hash must never change while it sits in the table. Mutable keys could move buckets silently — the lookup would never find them. That's the whole reason lists/dicts/sets are unhashable and tuples/frozendict are."
        },
        {
          "iq": [
            {
              "q": "How are hash collisions handled in CPython's dict?",
              "a": "Chaining inside buckets plus open addressing (perturbed probing) on collision: the table probes alternative slots. Load factor triggers resize/rehash before degradation; average lookup stays O(1), worst case O(n)."
            },
            {
              "q": "Why can a list not be a dict key but a tuple can?",
              "a": "Keys must keep a stable hash. A mutable list could change after insertion, breaking hash→bucket mapping. Tuples are immutable, so their hash is stable — the same reason frozendict exists."
            },
            {
              "q": "Two-sum in one sentence of insight?",
              "a": "As you scan, remember what you've seen in a dict; the complement (target − x) lookup replaces the entire inner loop — O(n²) becomes O(n)."
            }
          ]
        },
        {
          "hw": [
            "Solve: group anagrams (sorted-tuple key), first non-repeating char (Counter), longest consecutive sequence (set + boundary walk) — all with the seen-structure pattern, none with nested loops."
          ]
        }
      ],
      "check": [
        "Can a list be a Python dictionary key?",
        "No",
        "Yes if all entries are integers",
        "A list can mutate and is unhashable. A tuple works when each member is hashable.",
        0
      ],
      "quiz": [
        "Hashing & Maps",
        [
          "A hash table uses a key-derived location to find entries and compares keys to resolve collisions.",
          "Sorting orders items. Binary search repeatedly halves a sorted search interval.",
          "A tree branches from a root. A search tree orders values so comparisons can eliminate subtrees."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to defaultdict and call it before binding groups. Check the returned type. A function that mutates in place may return None.",
          "13": "Bind word to each item of ['eat', 'tea', 'tan', 'ate']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Evaluate {} before assigning freq. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Bind ch to each item of s. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Return freq to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Call groups[''.join(sorted(word))].append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Compute freq.get(ch, 0) and 1 before applying Add. Track units or tensor dimensions, then write the result beside freq[ch]."
        }
      }
    },
    {
      "title": "Recursion",
      "definition": "Recursion solves a problem through smaller calls. A base case gives a direct answer and ends the chain.",
      "mins": 20,
      "tags": [
        "base case",
        "call stack",
        "memoization",
        "lru_cache"
      ],
      "blocks": [
        {
          "p": "Recursion is a function calling itself on a smaller problem until a base case stops the descent. It feels magical until you see the <b>call stack</b> — then it's just bookkeeping. Trees, graphs and all backtracking are recursive by nature; DP starts as recursion plus a memory."
        },
        {
          "fig": {
            "t": "The call stack during factorial(3)",
            "cap": "Each call frames its own n; answers return bottom-up.",
            "svg": "<svg viewBox=\"0 0 860 280\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"330\" y=\"25\" width=\"200\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"42.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">factorial(3)</text><text x=\"430.0\" y=\"60.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">3 × factorial(2)</text><line x1=\"430\" y1=\"65\" x2=\"430\" y2=\"90\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430.0\" y=\"70.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">push</text><rect x=\"330\" y=\"95\" width=\"200\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"112.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">factorial(2)</text><text x=\"430.0\" y=\"130.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">2 × factorial(1)</text><line x1=\"430\" y1=\"135\" x2=\"430\" y2=\"160\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"430.0\" y=\"140.5\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">push</text><rect x=\"330\" y=\"165\" width=\"200\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"182.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">factorial(1)</text><text x=\"430.0\" y=\"200.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">base case → 1</text><line x1=\"545\" y1=\"185\" x2=\"600\" y2=\"185\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"572.5\" y=\"178.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">returns 1</text><line x1=\"545\" y1=\"115\" x2=\"610\" y2=\"115\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"577.5\" y=\"108.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">2 × 1</text><line x1=\"545\" y1=\"45\" x2=\"620\" y2=\"45\" stroke=\"#fb7185\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"582.5\" y=\"38.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">3 × 2 = 6</text><rect x=\"625\" y=\"30\" width=\"100\" height=\"40\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"675.0\" y=\"54.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">= 6</text><text x=\"430\" y=\"245\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">each call waits on the one below — depth = recursion depth (Python default limit: 1000)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two-part skeleton"
        },
        {
          "code": "# Compute n! recursively with n <= 1 base case and n * factorial(n - 1) step\ndef factorial(n):\n    if n <= 1:                 # 1. BASE CASE — stops the descent\n        return 1\n    return n * factorial(n - 1)  # 2. RECURSIVE STEP — smaller problem\n\n# Naive binary-tree recursion recomputes overlapping Fibonacci subproblems\ndef fib(n):\n    if n <= 1: return n\n    return fib(n - 1) + fib(n - 2)\n\n# Evaluate factorial(5) and fib(10)\nprint(factorial(5))    # 120\nprint(fib(10))         # 55 — but fib(35) takes ~3s… why? (below)\n",
          "lang": "python",
          "label": "every recursion = base case + smaller self-call"
        },
        {
          "note": {
            "t": "danger",
            "title": "Missing base case = RecursionError",
            "text": "Python caps stack depth (~1000). <code>factorial(-1)</code> recurses forever → <code>RecursionError: maximum recursion depth exceeded</code>. In real code, deep recursion should usually become iteration or an explicit stack."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Memoization — recursion with memory"
        },
        {
          "code": "# Import lru_cache to memoize recursive calls by argument\nfrom functools import lru_cache\n\n# Cache fib(n) results so each integer 0..n is computed only once\n@lru_cache(maxsize=None)          # the one-line fix\ndef fib(n):\n    if n <= 1: return n\n    return fib(n - 1) + fib(n - 2)\n\n# Compute fib(200) in linear time without exponential blowup\nprint(fib(200))                   # instant — each n computed once\n# fib(35) naive:    ~2.7 billion calls  → seconds\n# fib(35) memoized: 35 unique calls    → microseconds\n",
          "lang": "python",
          "label": "fib: exponential → linear"
        },
        {
          "fig": {
            "t": "Why memoization works",
            "cap": "The call tree collapses: overlapping subproblems are computed once and reused.",
            "svg": "<svg viewBox=\"0 0 860 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"90\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><text x=\"120.0\" y=\"116.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">fib(5) naive</text><line x1=\"180\" y1=\"112\" x2=\"215\" y2=\"112\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"220\" y=\"40\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"280.0\" y=\"59.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">fib(4)</text><text x=\"280.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">×1… ×15 subcalls</text><rect x=\"220\" y=\"140\" width=\"120\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"280.0\" y=\"159.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">fib(3)</text><text x=\"280.0\" y=\"177.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">computed AGAIN</text><rect x=\"420\" y=\"90\" width=\"150\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"495.0\" y=\"116.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">fib(5) memoized</text><rect x=\"610\" y=\"40\" width=\"210\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"715.0\" y=\"59.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">each fib(k) computed ONCE</text><text x=\"715.0\" y=\"77.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">cache: k → value</text><text x=\"430\" y=\"215\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">naive: O(2ⁿ) · memoized: O(n) time, O(n) space</text></svg>"
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Converting recursion → iteration (explicit stack)"
        },
        {
          "code": "# Sum all binary tree node values iteratively using an explicit stack\ndef sum_tree_iterative(root):          # vs recursive sum\n    total, stack = 0, [root]\n    while stack:\n        # Pop next node; skip None leaves and push non-null/null children\n        node = stack.pop()             # explicit stack = your own call frames\n        if node:\n            total += node.val\n            stack.append(node.left)\n            stack.append(node.right)\n    return total\n# recursion depth 10⁶ in Python? Convert. The OS stack is not yours to grow.\n",
          "lang": "python",
          "label": "same traversal, no recursion depth limit"
        },
        {
          "iq": [
            {
              "q": "How do you design a recursive solution?",
              "a": "Define the function's contract on a smaller input, trust it (the recursion lemma), handle the smallest input as base case, and combine. If inputs don't shrink, you don't have recursion — you have a loop or a bug."
            },
            {
              "q": "Why is naive fib exponential and memoized fib linear?",
              "a": "fib(n) branches into two calls that recompute the same subproblems repeatedly — a binary tree of depth n (O(2ⁿ)). Memoization caches each unique call, so work is O(n) with O(n) cache space."
            },
            {
              "q": "When must recursion become iteration in Python?",
              "a": "Depth beyond ~1000 frames (RecursionError) — long lists/linked lists, deep graphs. Convert to an explicit stack/queue loop, or rewrite tail-recursive forms as loops (Python has no TCO)."
            }
          ]
        },
        {
          "hw": [
            "Implement: recursive reverse of a linked list, memoized climb-stairs (count ways to climb 1/2 steps), and a directory-walk recursive file counter — then convert the directory walk to an explicit-stack version and compare depths."
          ]
        }
      ],
      "check": [
        "A recursive routine halves n but uses only n == 1 as its base. What happens at integer n = 0?",
        "It repeats zero until an error",
        "It reaches one",
        "Floor division keeps zero at zero. Reject invalid inputs or define termination for zero explicitly.",
        0
      ],
      "quiz": [
        "Recursion",
        [
          "A stack removes the newest item first. A queue serves the oldest first.",
          "A linked list connects nodes by references. Reaching a distant item requires following links.",
          "Recursion solves a problem through smaller calls. A base case gives a direct answer and ends the chain."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "2": "Enter this branch only if n <= 1 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "4": "Return n * factorial(n - 1) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "8": "Return n to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "9": "Return fib(n - 1) + fib(n - 2) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "3": "Return 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Trees & BST",
      "definition": "A tree branches from a root. A search tree orders values so comparisons can eliminate subtrees.",
      "mins": 22,
      "tags": [
        "traversals",
        "BST property",
        "recursion on trees"
      ],
      "blocks": [
        {
          "p": "A tree is recursion made visible: every subtree is itself a tree. Almost every tree problem is solved by asking three questions — what do I do at a node, what do I recurse with, what do I return? Binary Search Trees add ordering that turns search into O(log n)."
        },
        {
          "fig": {
            "t": "Binary tree + the three DFS traversals",
            "cap": "Same tree, three orders. Inorder on a BST returns values SORTED.",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"390\" y=\"25\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"44.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">4</text><text x=\"430.0\" y=\"62.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">root</text><line x1=\"400\" y1=\"69\" x2=\"300\" y2=\"110\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"460\" y1=\"69\" x2=\"560\" y2=\"110\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"255\" y=\"115\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"295.0\" y=\"141.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">2</text><rect x=\"525\" y=\"115\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"565.0\" y=\"141.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">6</text><line x1=\"280\" y1=\"159\" x2=\"250\" y2=\"195\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"315\" y1=\"159\" x2=\"345\" y2=\"195\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"205\" y=\"200\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"245.0\" y=\"226.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">1</text><rect x=\"310\" y=\"200\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"350.0\" y=\"226.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">3</text><rect x=\"575\" y=\"200\" width=\"80\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"615.0\" y=\"226.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">7</text><rect x=\"690\" y=\"115\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"765.0\" y=\"142.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">inorder: 1 2 3 4 6 7</text><text x=\"765.0\" y=\"160.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">sorted! (BST)</text><text x=\"430\" y=\"282\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">preorder: 4 2 1 3 6 7 (copy tree) · postorder: 1 3 2 7 6 4 (delete tree)</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The node and the traversals"
        },
        {
          "code": "# Binary tree node storing value plus left and right child references\nclass TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val, self.left, self.right = val, left, right\n\n# Inorder DFS visits left subtree, current node, then right subtree\ndef inorder(node):                    # left → node → right\n    if node:\n        inorder(node.left)\n        print(node.val, end=\" \")\n        inorder(node.right)\n\n# Preorder DFS processes the node before descending into its children\ndef preorder(node):                   # node → left → right  (copy/serialize)\n    if node:\n        print(node.val, end=\" \")\n        preorder(node.left)\n        preorder(node.right)\n\n# Postorder DFS visits both subtrees before processing the parent node\ndef postorder(node):                  # left → right → node  (delete/measure)\n    if node:\n        postorder(node.left)\n        postorder(node.right)\n        print(node.val, end=\" \")\n",
          "lang": "python",
          "label": "TreeNode + DFS traversals"
        },
        {
          "h": "Level-order (BFS) with a queue"
        },
        {
          "code": "# Import deque for O(1) FIFO queue operations in breadth-first traversal\nfrom collections import deque\n\n# Group binary tree node values by depth level using BFS\ndef level_order(root):\n    if not root: return []\n    out, q = [], deque([root])\n    while q:\n        # Snapshot len(q) so inner loop drains exactly one depth level\n        level = []\n        for _ in range(len(q)):        # exactly this level's nodes\n            n = q.popleft()\n            level.append(n.val)\n            # Enqueue existing left and right children for the next level\n            if n.left:  q.append(n.left)\n            if n.right: q.append(n.right)\n        out.append(level)\n    return out\n",
          "lang": "python",
          "label": "collections.deque again"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "BST — ordered tree, O(log n) search"
        },
        {
          "code": "# Insert val into a BST preserving left < node <= right ordering\ndef insert(root, val):\n    if not root: return TreeNode(val)\n    if val < root.val: root.left  = insert(root.left, val)\n    else:              root.right = insert(root.right, val)\n    return root\n\n# Iteratively descend left or right until val is found or a None leaf is hit\ndef search(root, val):\n    while root and root.val != val:\n        root = root.left if val < root.val else root.right\n    return root                        # O(h) — h = height\n\n# Validate global BST property by tightening (lo, hi) bounds along every path\ndef is_bst(node, lo=float(\"-inf\"), hi=float(\"inf\")):\n    if not node: return True\n    if not (lo < node.val < hi): return False      # the ONLY real check\n    return is_bst(node.left, lo, node.val) and is_bst(node.right, node.val, hi)\n",
          "lang": "python",
          "label": "insert + search + validate"
        },
        {
          "note": {
            "t": "tip",
            "title": "The BST contract",
            "text": "For EVERY node: left subtree < node < right subtree — not just immediate children (that's the classic wrong answer to 'validate BST'). The bounds (lo, hi) carry the constraint down the recursion."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Depth-first returns — the general pattern"
        },
        {
          "code": "# Compute tree height bottom-up as 1 + max child height\ndef height(node):                     # classic 'returns information upward'\n    if not node: return 0\n    return 1 + max(height(node.left), height(node.right))\n\n# Verify height-balance in a single O(n) postorder pass returning (height, is_balanced)\ndef is_balanced(node):                # O(n): compute + check together\n    def check(n):\n        if not n: return 0, True      # (height, balanced?)\n        # Recurse left and right once, then verify height gap <= 1\n        lh, lb = check(n.left)\n        rh, rb = check(n.right)\n        return (1 + max(lh, rh), lb and rb and abs(lh - rh) <= 1)\n    return check(node)[1]\n",
          "lang": "python",
          "label": "height & balance in one pass"
        },
        {
          "table": {
            "head": [
              "Operation",
              "Balanced BST",
              "Degenerate (linked-list) tree"
            ],
            "rows": [
              [
                "search / insert / delete",
                "O(log n)",
                "O(n)"
              ],
              [
                "traversal (all nodes)",
                "O(n)",
                "O(n)"
              ],
              [
                "height",
                "O(log n)",
                "O(n)"
              ]
            ],
            "cap": "Balance is why O(log n) is conditional: a BST built from sorted input degenerates into a list. Self-balancing trees (AVL/Red-Black) exist for exactly this — Python's sortedcontainers or b-tree-backed DB indexes use them."
          }
        },
        {
          "iq": [
            {
              "q": "Why does inorder traversal of a BST give sorted output?",
              "a": "Inorder visits left-subtree, node, right-subtree — exactly the BST ordering contract recursively applied, so values emerge in ascending order. Interview use: kth-smallest = inorder walk, stop at k."
            },
            {
              "q": "Common mistake when validating a BST?",
              "a": "Checking only each node against its immediate children. The real constraint spans whole subtrees, so you must thread min/max bounds down the recursion (or verify inorder is sorted)."
            },
            {
              "q": "What makes tree recursion different from list recursion?",
              "a": "Two (or more) recursive branches per node — so answers combine from children (max of left/right heights). The reusable template: handle None, recurse on children, merge results at the node."
            }
          ]
        },
        {
          "hw": [
            "Build a BST from a shuffled list, verify inorder is sorted, implement is_bst and level_order; then insert 1..1000 SORTED and measure height to see the degeneration live."
          ]
        }
      ],
      "check": [
        "A plain BST receives increasing keys. What can lookup cost become?",
        "O(n)",
        "Always O(log n)",
        "Insertion can build a chain with height n − 1. Logarithmic lookup needs a height bound.",
        0
      ],
      "quiz": [
        "Trees & BST",
        [
          "Recursion solves a problem through smaller calls. A base case gives a direct answer and ends the chain.",
          "A tree branches from a root. A search tree orders values so comparisons can eliminate subtrees.",
          "Big O describes an upper bound on how resource use grows with input size, ignoring constant factors."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "7": "Enter this branch only if node is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "14": "Enter this branch only if node is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Enter this branch only if node is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "3": "Evaluate (val, left, right) before assigning (self.val, self.left, self.right). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Call inorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "9": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Call inorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Call preorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "17": "Call preorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call postorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Call postorder and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Graphs — BFS & DFS",
      "definition": "A graph connects vertices by edges. Breadth-first traversal explores layers while depth-first follows a branch.",
      "mins": 22,
      "tags": [
        "adjacency list",
        "BFS queue",
        "DFS stack",
        "connected components"
      ],
      "blocks": [
        {
          "p": "Graphs model everything connected: networks, dependencies, road maps, knowledge bases. Two traversals do almost all the work — <b>BFS</b> (queue; shortest path in unweighted graphs) and <b>DFS</b> (stack/recursion; reachability, cycles, components). The representation of choice in Python: adjacency dict of lists."
        },
        {
          "fig": {
            "t": "BFS vs DFS on the same graph",
            "cap": "BFS spreads level by level (queue); DFS dives deep first (stack/recursion).",
            "svg": "<svg viewBox=\"0 0 860 300\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"380\" y=\"30\" width=\"100\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"49.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">A</text><text x=\"430.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">start</text><line x1=\"390\" y1=\"74\" x2=\"300\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"470\" y1=\"74\" x2=\"560\" y2=\"115\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"250\" y=\"120\" width=\"90\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"295.0\" y=\"146.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">B</text><rect x=\"520\" y=\"120\" width=\"90\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"565.0\" y=\"146.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">C</text><line x1=\"280\" y1=\"164\" x2=\"280\" y2=\"200\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><line x1=\"335\" y1=\"150\" x2=\"510\" y2=\"200\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"422.5\" y=\"168.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">cross edge</text><rect x=\"235\" y=\"205\" width=\"90\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"280.0\" y=\"231.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">D</text><rect x=\"465\" y=\"205\" width=\"90\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#22d3ee\" stroke-width=\"1.4\"/><text x=\"510.0\" y=\"231.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">E</text><rect x=\"650\" y=\"30\" width=\"170\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"735.0\" y=\"49.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">BFS order: A B C D E</text><text x=\"735.0\" y=\"67.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">shortest hops</text><rect x=\"650\" y=\"90\" width=\"170\" height=\"44\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"735.0\" y=\"109.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">DFS order: A B D C E</text><text x=\"735.0\" y=\"127.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">dive first</text><text x=\"430\" y=\"282\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">BFS = deque · DFS = recursion or explicit stack · visited set stops cycles</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Representation"
        },
        {
          "code": "# Represent an undirected graph directly as an adjacency dictionary\ngraph = {\n    \"A\": [\"B\", \"C\"],\n    \"B\": [\"A\", \"D\"],\n    \"C\": [\"A\", \"E\"],\n    \"D\": [\"B\"],\n    \"E\": [\"C\"],\n}\n# edge list → adjacency (the conversion you write constantly)\n# Convert an undirected edge list into an adjacency dict using defaultdict(list)\nfrom collections import defaultdict\ndef build(edges):\n    g = defaultdict(list)\n    for u, v in edges:\n        g[u].append(v)\n        g[v].append(u)          # undirected: both directions\n    return g\n",
          "lang": "python",
          "label": "adjacency dict — the default"
        },
        {
          "h": "BFS — shortest path in unweighted graphs"
        },
        {
          "code": "# Import deque for level-by-level breadth-first shortest-path search\nfrom collections import deque\n\n# Find shortest unweighted path from start to goal by storing path per queued node\ndef bfs_shortest(g, start, goal):\n    q = deque([(start, [start])])       # node + path so far\n    visited = {start}\n    while q:\n        # First time goal is popped in BFS guarantees minimum edge count\n        node, path = q.popleft()        # FIFO = level by level\n        if node == goal:\n            return path\n        # Mark neighbors visited upon enqueue so nodes are never queued twice\n        for nb in g[node]:\n            if nb not in visited:\n                visited.add(nb)         # mark when ENQUEUED (no duplicates)\n                q.append((nb, path + [nb]))\n    return None\n\nprint(bfs_shortest(graph, \"A\", \"E\"))   # ['A', 'C', 'E']\n",
          "lang": "python",
          "label": "queue + visited"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "DFS — recursion and iteration"
        },
        {
          "code": "# Explore graph depth-first recursively, tracking visited nodes across calls\ndef dfs_recursive(g, node, visited=None):\n    visited = visited if visited is not None else set()\n    visited.add(node)\n    # Visit current node, then recurse into any unvisited neighbors\n    print(node, end=\" \")                # enter-time processing\n    for nb in g[node]:\n        if nb not in visited:\n            dfs_recursive(g, nb, visited)\n\n# Emulate recursive DFS with an explicit stack to avoid Python recursion limits\ndef dfs_iterative(g, start):           # no recursion limit\n    visited, stack = set(), [start]\n    while stack:\n        # Skip already-visited nodes popped from the stack\n        node = stack.pop()             # LIFO = dive deep\n        if node in visited: continue\n        visited.add(node)\n        stack.extend(reversed(g[node]))  # reversed → visits in listed order\n    return visited\n",
          "lang": "python",
          "label": "both forms"
        },
        {
          "h": "Connected components — count the islands"
        },
        {
          "code": "# Count connected land ('1') components in a 2D grid using DFS flood-fill\ndef count_islands(grid):\n    rows, cols = len(grid), len(grid[0])\n    seen = set()\n\n    # Mark all 4-directionally connected land cells reachable from (r, c)\n    def sink(r, c):                    # DFS flood-fill one island\n        if (r, c) in seen or not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == \"0\":\n            return\n        seen.add((r, c))\n        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):\n            sink(r + dr, c + dc)\n\n    # Scan every cell and trigger flood-fill whenever an unvisited island is found\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == \"1\" and (r, c) not in seen:\n                count += 1\n                sink(r, c)             # claim the whole island\n    return count\n\n# Verify 2 distinct islands in the 3x3 sample grid\ngrid = [[\"1\",\"1\",\"0\"], [\"0\",\"1\",\"0\"], [\"0\",\"0\",\"1\"]]\nprint(count_islands(grid))             # 2\n",
          "lang": "python",
          "label": "the classic grid problem (Number of Islands)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Topological sort — dependency order"
        },
        {
          "code": "# Import deque for Kahn's in-degree topological sort\nfrom collections import deque\n\n# Order DAG nodes respecting u -> v dependencies, returning None if a cycle exists\ndef topo_sort(nodes, edges):           # edges: (before, after)\n    g = {n: [] for n in nodes}\n    indeg = {n: 0 for n in nodes}\n    # Build adjacency lists and count incoming prerequisites per node\n    for u, v in edges:\n        g[u].append(v); indeg[v] += 1\n\n    # Seed queue with all zero-prerequisite nodes\n    q = deque(n for n in nodes if indeg[n] == 0)\n    order = []\n    while q:\n        # Emit ready node and decrement in-degree of each dependent node\n        n = q.popleft()\n        order.append(n)\n        for m in g[n]:\n            indeg[m] -= 1\n            if indeg[m] == 0: q.append(m)\n    return order if len(order) == len(nodes) else None   # None = cycle!\n\n# Order a linear 4-stage ML pipeline DAG\nprint(topo_sort([\"data\",\"features\",\"model\",\"eval\"],\n                [(\"data\",\"features\"), (\"features\",\"model\"), (\"model\",\"eval\")]))\n# ['data', 'features', 'model', 'eval'] — an ML DAG, topologically ordered\n",
          "lang": "python",
          "label": "Kahn's algorithm (BFS on in-degrees)"
        },
        {
          "table": {
            "head": [
              "Question",
              "Algorithm",
              "Structure"
            ],
            "rows": [
              [
                "Shortest path, unweighted",
                "BFS",
                "queue"
              ],
              [
                "Reachability / cycle / components",
                "DFS",
                "recursion or stack"
              ],
              [
                "Level-by-level processing",
                "BFS",
                "queue + level batches"
              ],
              [
                "Dependency order (DAG)",
                "Topo sort (Kahn/DFS)",
                "in-degree counts"
              ],
              [
                "Weighted shortest path",
                "Dijkstra",
                "priority queue (heap)"
              ]
            ],
            "cap": "The decision table interviews actually test. BFS when 'fewest steps'; DFS when 'explore everything'."
          }
        },
        {
          "iq": [
            {
              "q": "BFS vs DFS — when does each win?",
              "a": "BFS explores nearest-first with a queue → shortest paths in unweighted graphs, level order. DFS dives with a stack/recursion → components, cycle detection, backtracking, memory-lean path checks. Choice = what property you need, not taste."
            },
            {
              "q": "Why must BFS mark nodes when ENQUEUED, not when popped?",
              "a": "The same node can sit in the queue multiple times otherwise (wasted work, wrong distances). Marking on enqueue makes membership exactly-once — the subtle bug in half of BFS implementations."
            },
            {
              "q": "What does topological sort detect beyond ordering?",
              "a": "Cycles: if the order covers fewer nodes than the graph, a cycle exists — that's how build systems and schedulers report circular dependencies."
            }
          ]
        },
        {
          "hw": [
            "Implement BFS shortest path, DFS components, and island counting; then topo-sort an 6-node DAG of your own ML pipeline and prove a fake cycle returns None."
          ]
        }
      ],
      "check": [
        "Two nodes in the same BFS layer discover the same neighbour. When should it be marked seen to avoid duplicate queue entries?",
        "When enqueued",
        "Only after processing all its children",
        "Claiming it at discovery prevents other parents from enqueueing it again.",
        1
      ],
      "quiz": [
        "Graphs — BFS & DFS",
        [
          "Dynamic programming saves solutions to overlapping subproblems so each state needs solving only once.",
          "A graph connects vertices by edges. Breadth-first traversal explores layers while depth-first follows a branch.",
          "Sorting orders items. Binary search repeatedly halves a sorted search interval."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 12,
        "guide": {
          "1": "Evaluate {'A': ['B', 'C'], 'B': ['A', 'D'], 'C': ['A', 'E'], 'D': ['B'],… before assigning graph. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to defaultdict and call it before binding g. Check the returned type. A function that mutates in place may return None.",
          "13": "Bind (u, v) to each item of edges. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Return g to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "14": "Call g[u].append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "15": "Call g[v].append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Sorting & Searching",
      "definition": "Sorting orders items. Binary search repeatedly halves a sorted search interval.",
      "mins": 30,
      "tags": [
        "Timsort",
        "key=",
        "binary search",
        "bisect"
      ],
      "blocks": [
        {
          "p": "You will never hand-write a production sort in Python — <code>sorted()</code> is a hyper-optimized Timsort. The interview skills are: knowing the algorithm landscape, writing <b>custom sort keys</b>, and hand-coding <b>binary search</b> — the single most bug-prone 10 lines in programming."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "sorted vs .sort and the key= superpower"
        },
        {
          "code": "# Contrast sorted(nums) returning a new list vs. list.sort() mutating in place\nnums = [5, 1, 4, 1, 5]\nnew = sorted(nums)              # returns a NEW list\nnums.sort()                     # sorts IN PLACE (returns None!)\n\n# Sort strings lexicographically by codepoint vs. case-insensitively with key=str.lower\nwords = [\"banana\", \"Cherry\", \"apple\"]\nprint(sorted(words))                        # ['Cherry', 'apple', 'banana'] (by codepoint)\nprint(sorted(words, key=str.lower))         # case-insensitive\n\n# Sort tuples by age ascending, or by age descending with name ascending tie-break\nusers = [(\"Aarav\", 24), (\"Diya\", 19), (\"Kabir\", 31)]\nprint(sorted(users, key=lambda u: u[1]))    # by age\nprint(sorted(users, key=lambda u: (-u[1], u[0])))   # age desc, then name asc\n",
          "lang": "python",
          "label": "sort anything, any way"
        },
        {
          "note": {
            "t": "tip",
            "title": "Multi-level sorting without lambda soup",
            "text": "Python sorts stably and left-to-right, so <code>key=lambda u: (-u[1], u[0])</code> does 'age descending, name ascending' in one pass — no double-sorting hacks needed (though they work because of stability)."
          }
        },
        {
          "h": "The algorithm landscape"
        },
        {
          "table": {
            "head": [
              "Algorithm",
              "Time",
              "Space",
              "Stable?",
              "Interview role"
            ],
            "rows": [
              [
                "<b>Timsort</b> (Python's)",
                "O(n log n)",
                "O(n)",
                "Yes",
                "know that it merges runs; hybrid of merge+insertion"
              ],
              [
                "Merge sort",
                "O(n log n)",
                "O(n)",
                "Yes",
                "divide & conquer template; great for linked lists"
              ],
              [
                "Quicksort",
                "O(n log n) avg / O(n²) worst",
                "O(log n)",
                "No",
                "partition insight; why worst case matters"
              ],
              [
                "Heap sort",
                "O(n log n)",
                "O(1)",
                "No",
                "heapq; top-k problems"
              ],
              [
                "Counting sort",
                "O(n + k)",
                "O(k)",
                "Yes",
                "small integer ranges; beats O(n log n)"
              ]
            ],
            "cap": "Python's sort is stable: equal keys keep their original order — which is what makes multi-key sorting composable."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Binary search — the 10 lines you must own"
        },
        {
          "code": "# Classic closed-interval [lo, hi] binary search returning target index or -1\ndef binary_search(xs, target):\n    lo, hi = 0, len(xs) - 1\n    while lo <= hi:\n        # Halve search interval around mid based on comparison with target\n        mid = (lo + hi) // 2\n        if xs[mid] == target: return mid\n        if xs[mid] < target: lo = mid + 1\n        else:                hi = mid - 1\n    return -1\n\n# Half-open [lo, hi) search returning the leftmost index where xs[i] >= target\ndef lower_bound(xs, target):        # first index with xs[i] >= target\n    lo, hi = 0, len(xs)\n    while lo < hi:\n        # Keep mid when xs[mid] >= target so hi converges on the first valid position\n        mid = (lo + hi) // 2\n        if xs[mid] < target: lo = mid + 1\n        else:                hi = mid\n    return lo                        # == insertion point\n\n# Test exact lookup and leftmost duplicate index lookup\nprint(binary_search([1, 3, 5, 7, 9], 7))   # 3\nprint(lower_bound([1, 3, 5, 5, 9], 5))     # 2 — leftmost of the run\n",
          "lang": "python",
          "label": "exact-match and boundary variants"
        },
        {
          "note": {
            "t": "danger",
            "title": "The three classic binary-search bugs",
            "text": "1) <code>hi = len(xs) - 1</code> vs <code>len(xs)</code> mixing conventions; 2) <code>lo &lt;= hi</code> vs <code>lo &lt; hi</code> mismatched with the same; 3) integer overflow — irrelevant in Python (big ints) but the reason C uses <code>lo + (hi-lo)//2</code>. Decide a convention, keep it consistent, test the empty list."
          }
        },
        {
          "h": "bisect — binary search from the stdlib"
        },
        {
          "code": "# Import stdlib bisect for O(log n) binary search on sorted lists\nimport bisect\n\n# Locate leftmost and rightmost insertion indices around duplicate 5s\nxs = [1, 3, 5, 5, 9]\nprint(bisect.bisect_left(xs, 5))    # 2 — leftmost insertion point\nprint(bisect.bisect_right(xs, 5))   # 4 — rightmost\n# Insert 4 in sorted position (O(n) list shift after O(log n) search)\nbisect.insort(xs, 4)                # insert keeping sorted — O(n) shift though\nprint(xs)                           # [1, 3, 4, 5, 5, 9]\n",
          "lang": "python",
          "label": "never hand-roll in production"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Search on the answer — the pro pattern"
        },
        {
          "code": "# Binary search over monotonic answer space [1, max(piles)] for minimum eating rate\ndef min_eating_speed(piles, hours):\n    # Feasibility check: ceiling-divide each pile by speed k and sum hours needed\n    def ok(k):                       # can Koko finish with speed k?\n        return sum((p + k - 1) // k for p in piles) <= hours\n\n    # Shrink [lo, hi) until lo equals the minimum feasible speed\n    lo, hi = 1, max(piles)\n    while lo < hi:                   # find smallest k where ok(k) is True\n        mid = (lo + hi) // 2\n        if ok(mid): hi = mid         # feasible — try smaller\n        else:       lo = mid + 1     # infeasible — must go bigger\n    return lo\n# O(n log max(p)) — the pattern behind 'min capacity to ship in D days' etc.\n",
          "lang": "python",
          "label": "binary search a VALUE SPACE, not an array"
        },
        {
          "iq": [
            {
              "q": "Why is Python's sort called Timsort and what makes it fast in practice?",
              "a": "Tim Peters' hybrid: it exploits real-world data's existing sorted runs, merging them with insertion-sort thresholds — O(n) on already-sorted data, O(n log n) worst case, stable."
            },
            {
              "q": "Binary search preconditions and the two classic bugs?",
              "a": "Requires a sorted (monotone) sequence and O(1) random access. Bugs: mismatching lo/hi bounds with the loop condition, and off-by-one at the returned insertion point. Fix: pick half-open [lo, hi) with lo < hi, or closed with lo <= hi — never mix."
            },
            {
              "q": "When do you binary search 'the answer' instead of an array?",
              "a": "When a monotone predicate exists over a value range (min speed, capacity, threshold). Binary search the range on the predicate — turns O(range·n) brute force into O(n·log range)."
            }
          ]
        },
        {
          "hw": [
            "Implement lower_bound by hand and property-test it against bisect.bisect_left on 1000 random cases; solve min_eating_speed; sort users by age-desc/name-asc with ONE key function."
          ]
        },
        {
          "h": "Two pointers on sorted scores"
        },
        {
          "p": "Given sorted numbers, decide whether two positions sum to a target. If the endpoints sum too low, pairing the left value with any smaller right value cannot help. This proves that discarding the left position is safe. Mirror the argument for a sum above target."
        },
        {
          "code": "# Test if any pair in sorted list a sums to target using inward two pointers\ndef pair(a,target):\n    left,right = 0,len(a)-1\n    while left < right:\n        # Compare current pair sum to target and advance left or right inward\n        s = a[left]+a[right]\n        if s == target:\n            return True\n        if s < target:\n            left += 1\n        else:\n            right -= 1\n    return False\n# Check duplicate-element, single-element (False), and negative-value inputs\nprint(pair([2,2],4),pair([2],4),pair([-3,0,6],3))",
          "label": "Two pointers on sorted scores",
          "lang": "python",
          "verify": "run",
          "out": "True False True"
        },
        {
          "task": "What if the input is unsorted and must remain unchanged?",
          "solution": "Sort a copy in O(n log n) time, or track complements in a set with expected linear time and linear extra space. In either approach check that one position cannot be reused."
        }
      ],
      "check": [
        "A sorted list has repeated scores. Which boundary gives the first position with score at least x?",
        "bisect_left",
        "bisect_right",
        "The left boundary precedes equal elements. The right boundary skips them.",
        0
      ],
      "quiz": [
        "On sorted input, the endpoint sum is below target. Which move is safe?",
        [
          "Advance the left index.",
          "Decrease the right index.",
          "Discard both endpoints."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate [5, 1, 4, 1, 5] before assigning nums. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate the arguments to sorted and call it before binding new. Check the returned type. A function that mutates in place may return None.",
          "3": "Call nums.sort and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "6": "Evaluate ['banana', 'Cherry', 'apple'] before assigning words. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Evaluate [('Aarav', 24), ('Diya', 19), ('Kabir', 31)] before assigning users. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Dynamic Programming",
      "definition": "Dynamic programming saves solutions to overlapping subproblems so each state needs solving only once.",
      "mins": 24,
      "tags": [
        "memoization",
        "tabulation",
        "1D/2D DP",
        "state design"
      ],
      "blocks": [
        {
          "p": "Dynamic programming = <b>recursion + remembering</b>, organised bottom-up. Two ingredients make a problem DP-shaped: <i>overlapping subproblems</i> (the same states recompute) and <i>optimal substructure</i> (the best answer builds from best sub-answers). The skill is not memorising solutions — it's designing the <b>state</b>."
        },
        {
          "fig": {
            "t": "From recursion to DP",
            "cap": "fib(5): the call tree repeats states; the cache/table visits each state once.",
            "svg": "<svg viewBox=\"0 0 860 260\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"140.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Step 1 — define state</text><text x=\"140.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">dp[i] = answer for subproblem i</text><line x1=\"245\" y1=\"120\" x2=\"285\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"290\" y=\"90\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#fb923c\" stroke-width=\"1.4\"/><text x=\"390.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Step 2 — find transition</text><text x=\"390.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">dp[i] = dp[i-1] + dp[i-2]</text><line x1=\"495\" y1=\"120\" x2=\"535\" y2=\"120\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"540\" y=\"90\" width=\"200\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"640.0\" y=\"117.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">Step 3 — base cases</text><text x=\"640.0\" y=\"135.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">dp[0]=0 · dp[1]=1</text><rect x=\"270\" y=\"180\" width=\"320\" height=\"56\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"430.0\" y=\"205.0\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"13\" font-weight=\"700\">dp = [0, 1, 1, 2, 3, 5]</text><text x=\"430.0\" y=\"223.0\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">fill left→right — that's tabulation</text><text x=\"430\" y=\"248\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">memoization = top-down cache · tabulation = bottom-up table — same math</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Climbing stairs — the 'hello world' of DP"
        },
        {
          "code": "# 1. naive recursion — O(2^n), recomputes everything\n# Count ways to climb n stairs by 1 or 2 steps via uncached recursion\ndef climb(n):\n    if n <= 1: return 1\n    return climb(n - 1) + climb(n - 2)\n\n# 2. memoization (top-down) — O(n)\n# Cache subproblem counts in a hash table to eliminate duplicate branches\nfrom functools import lru_cache\n@lru_cache(maxsize=None)\ndef climb_memo(n):\n    if n <= 1: return 1\n    return climb_memo(n - 1) + climb_memo(n - 2)\n\n# 3. tabulation (bottom-up) — O(n) time, O(1) space\n# Roll only the previous two DP states forward in a loop\ndef climb_dp(n):\n    a, b = 1, 1                      # dp[0], dp[1]\n    for _ in range(n - 1):\n        a, b = b, a + b              # the transition, rolled forward\n    return b\n",
          "lang": "python",
          "label": "three stages of the same solution"
        },
        {
          "note": {
            "t": "tip",
            "title": "Why these three forms matter",
            "text": "Interviews often ask you to go naive → memoized → optimized. The story is always identical: define the state, write the transition, cache or roll it. Recognising that sameness is what 'learning DP' means."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Coin change — unbounded knapsack"
        },
        {
          "code": "# Compute minimum coins for amount using bottom-up 1D dynamic programming\ndef coin_change(coins, amount):\n    INF = float(\"inf\")\n    dp = [0] + [INF] * amount        # dp[a] = min coins for amount a\n    for a in range(1, amount + 1):\n        # Relax dp[a] across every coin c <= a\n        for c in coins:\n            if c <= a and dp[a - c] + 1 < dp[a]:\n                dp[a] = dp[a - c] + 1    # take coin c, solve the smaller amount\n    return dp[amount] if dp[amount] != INF else -1\n\n# Verify solvable (17 -> 3 coins) and unsolvable (3 with [2] -> -1) cases\nprint(coin_change([1, 5, 12], 17))   # 3  (5 + 12)\nprint(coin_change([2], 3))           # -1 (impossible)\n",
          "lang": "python",
          "label": "minimum coins to make amount"
        },
        {
          "h": "2D DP — longest common subsequence"
        },
        {
          "code": "# Compute Longest Common Subsequence length via a (m+1) x (n+1) DP table\ndef lcs(a, b):\n    m, n = len(a), len(b)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]   # dp[i][j] = LCS of a[:i], b[:j]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            # Extend diagonal LCS on character match; otherwise take max of skipping one char\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1          # match — extend diagonal\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  # skip one side\n    return dp[m][n]\n\nprint(lcs(\"AGGTAB\", \"GXTXAYB\"))      # 4 → \"GTAB\"\n",
          "lang": "python",
          "label": "dp over two sequences"
        },
        {
          "note": {
            "t": "tip",
            "title": "Reading a DP table",
            "text": "dp[i][j] answers 'best result using the first i of A and first j of B'. Fill row by row; the answer sits at dp[m][n]. Draw the table for 'abcde'/'ace' once by hand — 2D DP stops being scary."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "How to identify and design DP under pressure"
        },
        {
          "list": [
            "<b>Sentences that scream DP:</b> 'minimum/maximum number of…', 'count the ways…', 'longest/shortest … that satisfies…', 'can you make…'.",
            "<b>Design the state</b> first: what does <code>dp[i]</code> (or <code>dp[i][j]</code>) MEAN in one sentence? If you can't say it, you don't have a solution yet — you have vibes.",
            "<b>Write the transition as a sentence:</b> 'dp[a] = best over each last-choice'. Every DP is a for-loop over final decisions.",
            "<b>Order of computation</b>: states must be computable from earlier states (that's why coin change loops amounts ascending).",
            "<b>Optimize space last</b>: if dp[i] needs only dp[i-1], roll two variables — free O(n) → O(1)."
          ]
        },
        {
          "table": {
            "head": [
              "Problem",
              "State",
              "Transition"
            ],
            "rows": [
              [
                "Climb stairs",
                "<code>dp[i]</code> = ways to reach step i",
                "<code>dp[i] = dp[i-1] + dp[i-2]</code>"
              ],
              [
                "Coin change (min)",
                "<code>dp[a]</code> = fewest coins for a",
                "<code>dp[a] = min(dp[a-c]) + 1</code>"
              ],
              [
                "House robber",
                "<code>dp[i]</code> = best loot up to house i",
                "<code>max(dp[i-1], dp[i-2] + v[i])</code>"
              ],
              [
                "LCS",
                "<code>dp[i][j]</code> = LCS of prefixes",
                "<code>match ? diag+1 : max(up, left)</code>"
              ],
              [
                "Knapsack 0/1",
                "<code>dp[i][w]</code> = best value, first i items, capacity w",
                "<code>max(skip, take)</code>"
              ]
            ],
            "cap": "Five states, one habit: name the state, write the sentence, translate to code."
          }
        },
        {
          "iq": [
            {
              "q": "How do you recognise a DP problem?",
              "a": "Optimisation or counting over sequences/grids, where a brute-force recursion recomputes the same states — overlapping subproblems + optimal substructure. Then define the smallest state that fully describes progress."
            },
            {
              "q": "Memoization vs tabulation — which and why?",
              "a": "Same asymptotics. Memo (top-down) is faster to write from recursion and computes only reachable states; tabulation (bottom-up) enables space-rolling and avoids recursion limits. I prototype memoized, then convert for production."
            },
            {
              "q": "Walk through coin change's transition.",
              "a": "dp[a] = fewest coins for amount a. For each coin c ≤ a: one path uses c last, costing dp[a−c] + 1. Take the min over coins; INF means unreachable. Ascending amounts guarantee sub-answers exist first."
            }
          ]
        },
        {
          "hw": [
            "Solve climb-stairs, house robber and coin change all three ways (naive → memo → rolled tabulation); verify identical outputs; then hand-draw the LCS table for 'abcd'/'ace'."
          ]
        }
      ],
      "check": [
        "A memoized path solver uses only position as a key but moves consume a budget. What is missing?",
        "Remaining budget",
        "The number of function calls",
        "Two paths at the same position can have different legal futures. A DP state must determine the remaining subproblem.",
        1
      ],
      "quiz": [
        "Dynamic Programming",
        [
          "A graph connects vertices by edges. Breadth-first traversal explores layers while depth-first follows a branch.",
          "Dynamic programming saves solutions to overlapping subproblems so each state needs solving only once.",
          "Big O describes an upper bound on how resource use grows with input size, ignoring constant factors."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Return 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "4": "Return climb(n - 1) + climb(n - 2) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Return 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "12": "Return climb_memo(n - 1) + climb_memo(n - 2) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "17": "Evaluate (1, 1) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Bind _ to each item of range(n - 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "Return b to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Evaluate (b, a + b) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Keep the top k scores in a stream",
      "definition": "A bounded min-heap keeps the largest k values seen so far with the smallest survivor at the root.",
      "blocks": [
        {
          "p": "A retrieval job emits a million scores, and the UI needs only three. Sorting the entire stream stores work that will be discarded. Maintain a small heap whose root is the weakest retained item. Ties here favour the earliest arrival."
        },
        {
          "flow": [
            [
              "Read score",
              "Pair with −position"
            ],
            [
              "Fill heap",
              "Keep first k items"
            ],
            [
              "Compare root",
              "Replace only if better"
            ],
            [
              "Sort survivors",
              "Return best first"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "For k = 2 the first scores 4 and 1 fill the heap. A 7 displaces 1, a second 7 displaces 4, and a 3 is ignored. The negative position turns earlier rows into larger tie-break keys. Including it also avoids comparing payloads on exact ties."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "dsa"
        },
        {
          "code": "# Import heapq for an O(n log k) streaming top-k min-heap\nimport heapq\n\n# Return top k (score, name) pairs breaking score ties by earliest stream index\ndef top(rows, k):\n    if k <= 0:\n        return []\n    heap = []\n    for i, (score, name) in enumerate(rows):\n        # Negate index i so earlier items sort higher than later items on equal score\n        item = (score, -i, name)\n        if len(heap) < k:\n            heapq.heappush(heap, item)\n        elif item > heap[0]:\n            # Evict current smallest top-k element when a better item arrives\n            heapq.heapreplace(heap, item)\n    return [(s, name) for s, _, name in sorted(heap, reverse=True)]\n\n# Verify tie-breaking, k=0 edge case, and single-pass iterator consumption\nrows = [(4,\"a\"), (1,\"b\"), (7,\"c\"), (7,\"d\"), (3,\"e\")]\nassert top(rows, 2) == [(7,\"c\"), (7,\"d\")]\nassert top(rows, 0) == []\nprint(top(iter(rows), 2))",
          "lang": "python",
          "label": "lab_dsa.py",
          "out": "[(7, 'c'), (7, 'd')]"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "After each update the heap contains the best min(k, rows seen) candidates. Once full, a candidate weaker than its root cannot enter the top k. A stronger one must replace the weakest survivor. This invariant gives O(n log k) processing for k ≥ 2 and O(k) extra storage, plus sorting the final k. Validate finite scores upstream."
        },
        {
          "task": "What if the caller asks for more results than the stream contains? Check it against stable sorting.",
          "solution": "All items should return in descending score order. Compare top(rows, 10) with sorted(rows, key=lambda r: -r[0]). The stable reference keeps tied arrivals in order."
        },
        {
          "bridge": "recsys:6",
          "name": "Ranking & Metrics",
          "source": null
        },
        {
          "h": "Keep only the winners"
        },
        {
          "p": "A min-heap of k winners exposes the weakest accepted score at its root. Push until full, then replace the root only on improvement. A negative arrival index lets an earlier arrival win a tie. The extra tuple field also prevents comparison of arbitrary payload objects."
        },
        {
          "code": "# Import heapq to maintain a bounded min-heap of the k highest-scoring items\nimport heapq\ndef best(items,k):\n    heap = []\n    if k <= 0:\n        return []\n    for i,(name,score) in enumerate(items):\n        # Store -i as tie-breaker so earlier stream items beat later ones on equal scores\n        item = (score,-i,name)\n        if len(heap)<k:\n            heapq.heappush(heap,item)\n        elif item>heap[0]:\n            # Pop lowest-ranked heap root and push the new item in one operation\n            heapq.heapreplace(heap,item)\n    return [name for score,i,name in sorted(heap,reverse=True)]\n# Keep top 2 winners from the 3-item stream\nprint(best([(\"a\",4),(\"b\",8),(\"c\",4)],2))",
          "label": "Keep only the winners",
          "lang": "python",
          "verify": "run",
          "out": "['b', 'a']"
        },
        {
          "task": "Compare with a full sort on a million events when k is 20.",
          "solution": "Heap maintenance takes O(n log k) time and O(k) retained space. The final output costs O(k log k). Verify the selected IDs against a stable sort on smaller inputs."
        }
      ],
      "mins": 24,
      "tags": [
        "Chapter lab",
        "min-heap",
        "tie breaking",
        "streaming"
      ],
      "check": [
        "Can you return the heap array as a fully sorted ranking?",
        "No",
        "Yes",
        "Heap order constrains parents and children. Siblings can appear in either order.",
        0
      ],
      "quiz": [
        "A stream needs its ten largest scores. Which structure keeps the weakest winner accessible?",
        [
          "A FIFO buffer of the last ten.",
          "A ten-entry min-heap.",
          "A max-heap that always removes its largest."
        ],
        1
      ],
      "transfer": [
        "Binary search checks the middle element before discarding half. For 15 sorted distinct keys, how many probes in the worst successful lookup?",
        "Follow sizes 15 → 7 → 3 → 1.",
        4.0,
        "Each probe includes the final singleton. Verify by counting comparisons for the largest key, then test the empty input separately."
      ],
      "workshop": {
        "block": 6,
        "line": 5,
        "guide": {
          "19": "Evaluate [(4, 'a'), (1, 'b'), (7, 'c'), (7, 'd'), (3, 'e')] before assigning rows. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "The invariant is top(rows, 2) == [(7, 'c'), (7, 'd')]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "21": "The invariant is top(rows, 0) == []. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Enter this branch only if k <= 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "7": "Evaluate [] before assigning heap. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Bind (i, (score, name)) to each item of enumerate(rows). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "16": "Return [(s, name) for s, _, name in sorted(heap, reverse=True)] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Return [] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "10": "Evaluate (score, -i, name) before assigning item. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Enter this branch only if len(heap) < k is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "12": "Call heapq.heappush and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "13": "Enter this branch only if item > heap[0] is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Call heapq.heapreplace and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      },
      "appliedQuiz": true
    }
  ]
});
