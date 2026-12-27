registerChapter({
  "id": "nlp",
  "icon": "💬",
  "level": "L4",
  "name": "NLP Fundamentals",
  "desc": "From bag-of-words to embeddings — the classic NLP toolbox every AI role expects.",
  "intro": [
    "Language processing turns words into representations a computer can measure. “No refund” and “refund” share a keyword but can imply opposite actions. Removing a small word can destroy the target.",
    "Test one original sentence and one sentence with a single negation. Decide which predictions should change.",
    "raw text → normalization → representation → task → error slices"
  ],
  "synopsis": "Turn text into features and evaluate classifiers on challenging examples.",
  "lessons": [
    {
      "title": "Text Cleaning",
      "definition": "Text cleaning applies explicit transformations such as whitespace normalization while preserving task-relevant distinctions.",
      "mins": 14,
      "tags": [
        "text cleaning",
        "unicode",
        "normalization",
        "noise",
        "preprocessing"
      ],
      "blocks": [
        {
          "p": "Real text is filthy: scraped pages carry HTML tags and boilerplate, users type in ALL CAPS with typos, \"café\" arrives as \"café\" (decomposed accents), and half your corpus is emojis and URLs. Cleaning is the first, most underestimated stage of every NLP pipeline — do it badly and your model learns your noise instead of your task. The pro rule: <b>clean for the task, not for aesthetics</b> — and never delete information your model might need."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "What actually lives in raw text"
        },
        {
          "table": {
            "head": [
              "Noise",
              "Example",
              "Typical fix",
              "Careful because"
            ],
            "rows": [
              [
                "HTML/boilerplate",
                "&lt;div&gt;Click here&lt;/div&gt;",
                "strip tags",
                "may hold signal (titles)"
              ],
              [
                "URLs/handles",
                "https://x.co/ab1 @user",
                "placeholder tokens",
                "URL domain can BE the signal (spam)"
              ],
              [
                "Unicode variants",
                "café vs café",
                "NFC normalize",
                "invisible to the eye, fatal for matching"
              ],
              [
                "Case",
                "iPhone vs IPHONE",
                "lowercase (usually)",
                "NER, brands, acronyms lose meaning"
              ],
              [
                "Punctuation/emphasis",
                "NO!!! 😡",
                "normalize, keep counts",
                "emphasis IS sentiment signal"
              ],
              [
                "Repeated chars",
                "sooooo good",
                "collapse to 2-3",
                "elongation encodes emotion"
              ]
            ],
            "cap": "Every row is a trade-off. The right pipeline depends on the task two chapters from now."
          }
        },
        {
          "h": "A cleaning pipeline you can actually reuse"
        },
        {
          "code": "import re, unicodedata, html\n\n# Construct a noisy HTML + Unicode + URL + emoji test string\nraw = (\"<p>Heyyyy @admin!!! Check https://spam.example.com/deal?utm=x \"\n       \"Cafe\\u0301 is OPEN 24/7 \\u2014 best coffee \\U0001F600\\U0001F600 \"\n       \"NO CAP. e-mail me: a@b.com &amp; bring ID</p>\")\n\n# Normalize HTML entities, tags, Unicode accents (NFC), and PII placeholders\ndef clean(text, keep_emoji=False):\n    text = html.unescape(text)                       # &amp; -> &\n    text = re.sub(r'<[^>]+>', ' ', text)             # strip HTML tags\n    text = unicodedata.normalize('NFC', text)        # cafe\\u0301 -> cafe\\u0301 (composed)\n    text = re.sub(r'https?://\\S+', ' <URL> ', text)  # URLs -> placeholder\n    text = re.sub(r'[\\w.+-]+@[\\w-]+\\.[\\w.]+', ' <EMAIL> ', text)  # emails first!\n    text = re.sub(r'@\\w+', ' <USER> ', text)         # THEN handles\n    text = re.sub(r'(\\w)\\1{2,}', r'\\1\\1', text)      # sooooo -> soo (cap at 2)\n    # Strip symbol-category emoji characters when keep_emoji is False\n    if not keep_emoji:\n        text = ''.join(ch for ch in text if not unicodedata.category(ch).startswith('So'))\n    # Collapse repeated whitespace and return normalized text\n    text = re.sub(r'\\s+', ' ', text).strip()         # collapse whitespace\n    return text\n\n# Run cleaner on sample string and verify NFC codepoint composition\nout = clean(raw)\nprint(\"RAW :\", raw[:90], \"...\")\nprint()\n# Print cleaned string and verify combining acute accent merged in NFC\nprint(\"CLEAN:\", out)\nprint()\n# Confirm Unicode NFC normalization collapsed accent into 4 codepoints\nprint(\"unicode composed? cafe\\u0301 is ONE codepoint now:\",\n      len(unicodedata.normalize('NFC', 'cafe\\u0301')) == 4)",
          "lang": "python",
          "label": "clean once, reuse forever",
          "out": "RAW : <p>Heyyyy @admin!!! Check https://spam.example.com/deal?utm=x Café is OPEN 24/7 — best co ...\n\nCLEAN: Heyy <USER> !!! Check <URL> Café is OPEN 24/7 — best coffee NO CAP. e-mail me: <EMAIL> & bring ID\n\nunicode composed? café is ONE codepoint now: True"
        },
        {
          "p": "Notice what survived on purpose: <code>&lt;URL&gt;</code> and <code>&lt;USER&gt;</code> are <b>placeholders, not deletions</b> — the model can still learn \"messages with URLs get flagged as spam\". The exclamation marks stayed: for sentiment, \"NO CAP!!!\" and \"no cap\" are different animals. This is the mindset: cleaning reshapes noise into features; it does not vacuum the floor."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The lowercasing dilemma — measured, not debated"
        },
        {
          "p": "Lowercasing merges \"Apple\" (company) with \"apple\" (fruit) and \"US\" with \"us\". For sentiment that costs nothing; for NER it destroys the strongest signal. Rather than argue, measure: build vocabularies both ways and count how many informative tokens collapse."
        },
        {
          "code": "# Define sample sentences where proper-noun capitalization disambiguates meaning\ndocs = [\n    \"Apple unveiled the iPhone in California\",\n    \"an apple a day keeps the doctor away\",\n    # Include ambiguous uppercase/lowercase tokens like 'US' vs 'us' and 'Apple'\n    \"US stocks fell while us citizens worried\",\n    \"I trust Apple more than Samsung\",\n]\n# Build lowercase word splitter and compare cased vs uncased vocab sizes\nwc = lambda d: d.lower().split()\nvocab_cased   = {w for d in docs for w in d.split()}\nvocab_lower   = {w for d in docs for w in wc(d)}\n# Print vocabulary shrinkage caused by lowercasing\nprint(f\"cased vocab: {len(vocab_cased)} | lowercased vocab: {len(vocab_lower)}\")\n\n# Find cased tokens whose identity collapsed under lowercasing\nmerged = vocab_cased - vocab_lower\nprint(\"tokens that COLLAPSED after lowercasing:\")\nfor w in sorted(merged):\n    # Display each merged capitalized/lowercased pair\n    twin = w.lower()\n    print(f\"  {w!r} -> {twin!r}  (lost: capital/proper-noun signal)\")\n\n# where it bites: \"Apple unveiled...\" vs \"an apple...\" become identical at the\n# word 'apple' — a classifier must now rely on CONTEXT words to tell them apart\n# Summarize why context is required once case distinctions are erased\nprint()\nprint(\"same word, different entity: sentence 1 vs 2 both contain 'apple' after cleaning\")",
          "lang": "python",
          "label": "what lowercasing actually costs",
          "out": "cased vocab: 25 | lowercased vocab: 23\ntokens that COLLAPSED after lowercasing:\n  'Apple' -> 'apple'  (lost: capital/proper-noun signal)\n  'California' -> 'california'  (lost: capital/proper-noun signal)\n  'I' -> 'i'  (lost: capital/proper-noun signal)\n  'Samsung' -> 'samsung'  (lost: capital/proper-noun signal)\n  'US' -> 'us'  (lost: capital/proper-noun signal)\n  'iPhone' -> 'iphone'  (lost: capital/proper-noun signal)\n\nsame word, different entity: sentence 1 vs 2 both contain 'apple' after cleaning"
        },
        {
          "note": {
            "t": "info",
            "title": "Keep TWO views of every document",
            "text": "Production NLP pipelines store the raw text, a lightly-cleaned view (unicode, HTML, whitespace), and a task-specific view (cased for NER, lowercased for classification). Features are computed from the right view per model. Disk is cheap; re-scraping a lost corpus is not."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What aggressive cleaning destroys — a controlled experiment"
        },
        {
          "p": "The senior-engineer move is to ABLATE your cleaning: train the same tiny model on (a) raw, (b) light, (c) aggressive cleaning and compare. If aggressive cleaning wins, your task truly did not need the signal you deleted. If it loses, you just found free accuracy."
        },
        {
          "code": "import re\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\n# Define synthetic fraud messages with URLs, uppercase cues, and spam keywords\ntrain_fraud = [\"URGENT!!! your account is LOCKED http://phish.io click NOW\",\n               \"winner winner FREE prize claim here www.scam.cc\",\n               \"verify your password at http://fake-bank.ru immediately\",\n               # Include additional phishing examples with short links and urgency\n               \"FREE FREE FREE viagra deal http://x.co\",\n               \"your package is waiting, confirm address http://parcel-post.info\"]\n# Define legitimate ham messages sharing words like 'free', 'urgent', and 'click'\ntrain_norm = [\"hey can you send me the report from yesterday\",\n              \"lunch tomorrow at the usual place?\", \"meeting moved to 3pm, see notes\",\n              \"can we reschedule our call to friday\", \"thanks for the docs, super helpful\",\n              # Finish ham examples before defining diagnostic edge cases\n              \"please review the draft before the client call\"]\n# Build a diagnostic test set exposing false-positive traps in ham mail\ntest = [(\"FREE prize for you, click http://win.co\", 1),        # needs 'free' + URL\n        (\"urgent: verify your account now\", 1),                # needs 'urgent'\n        (\"the free lunch order arrived\", 0),                   # 'free' in a HAM message!\n        (\"urgent review requested for the draft\", 0),          # 'urgent' in HAM!\n        (\"click the link for the meeting agenda\", 0),          # 'click' + 'link' in HAM!\n        (\"account locked, reset at http://it-helpdesk.io\", 1)]\n\n# Compare raw text, light URL/case normalization, and aggressive keyword stripping\ndef light(t):    return re.sub(r'https?://\\S+', ' URL ', t.lower())\ndef aggressive(t):\n    t = light(t)\n    # Strip punctuation and common spam trigger words in the aggressive variant\n    t = re.sub(r'[!\\?]+', '', t)\n    t = re.sub(r'\\b(free|urgent|click)\\b', '', t)   # kills \"spammy\" words\n    return t\n\n# Train TF-IDF + LogisticRegression under each preprocessor and evaluate test accuracy\nfor name, fn in [(\"raw        (tf-idf on everything)\", lambda s: s),\n                 (\"light      (URL->placeholder, lower)\", light),\n                 (\"aggressive (also kills free/urgent/click)\", aggressive)]:\n    # Fit vectorizer + classifier pipeline for the current preprocessing hook\n    vec = TfidfVectorizer(preprocessor=fn)\n    clf = LogisticRegression(max_iter=1000).fit(vec.fit_transform(\n        train_fraud + train_norm), [1]*len(train_fraud) + [0]*len(train_norm))\n    # Score held-out test cases and print test accuracy per preprocessor\n    acc = clf.score(vec.transform([t for t, _ in test]), [g for _, g in test])\n    print(f\"{name:<44} test acc = {acc:.0%}\")\nprint(\"\\nthe aggressive cleaner deleted 'free'/'urgent'/'click' -- words that are\")\n# Explain how deleting shared spam/ham cue words degrades both precision and recall\nprint(\"spam-strong BUT also appear in legit mail: precision AND recall now bleed.\")",
          "lang": "python",
          "label": "ablate your cleaning, then decide",
          "out": "raw        (tf-idf on everything)            test acc = 100%\nlight      (URL->placeholder, lower)         test acc = 100%\naggressive (also kills free/urgent/click)    test acc = 83%\n\nthe aggressive cleaner deleted 'free'/'urgent'/'click' -- words that are\nspam-strong BUT also appear in legit mail: precision AND recall now bleed."
        },
        {
          "iq": [
            {
              "q": "Why normalize Unicode at all — the text LOOKS the same either way?",
              "a": "Because equality and search happen at the byte level: \"café\" composed is 4 codepoints, decomposed (\"cafe\" + combining accent) is 5 — identical to the eye, different to strcmp, hash maps and tokenizers. A vocab built on decomposed forms silently contains near-duplicate entries, embeddings split their statistical strength across variants, and dedup fails. NFC normalization at ingest is the one-line fix that prevents an entire class of heisenbugs."
            },
            {
              "q": "When would you deliberately NOT lowercase?",
              "a": "Whenever capitalization is a feature: named-entity recognition (Apple vs apple is the single strongest cue), acronyms (US vs us, IT vs it), code identifiers in developer text, languages where case disambiguates (German nouns), and stylometry/authorship tasks. Also in keyword systems where users expect exact-case matching. The general rule: lowercase only for models whose features are case-invariant by design (most BoW classifiers), keep case for models that exploit it."
            },
            {
              "q": "Your classifier underperforms on social-media text but works on news. What cleaning gaps do you suspect first?",
              "a": "In order: (1) elongations and stylized repetition (\"sooooo\", \"heeeeey\") fragmenting vocab — collapse repeats; (2) emojis carrying the sentiment your cleaner deleted — map them to text tokens or keep as features; (3) handles/URLs/hashtags treated as noise instead of placeholders; (4) slang and deliberate misspellings (\"gr8\", \"gonna\") — domain vocabulary; (5) ALL-CAPS emphasis destroyed by lowercasing — keep a caps-ratio feature. Social text violates every news-corpus assumption at once."
            },
            {
              "q": "Where do cleaning pipelines usually break in production (not in the notebook)?",
              "a": "Encodings (files arriving as latin-1/cp1252 and silently mojibaking — always decode with errors=\"replace\" and log), multilingual text hitting ASCII-only regexes, regex catastrophic backtracking on adversarial input, placeholder collisions (a document that legitimately contains \"&lt;URL&gt;\"), and order-of-operations bugs (stripping punctuation before URL removal leaves domain fragments). Every rule needs a unit test with real production samples — cleaning code is the most under-tested code in NLP."
            },
            {
              "q": "Defend or attack: \"Clean once at ingest, store the cleaned corpus, never keep raw.\"",
              "a": "Attack — it permanently bakes in one task's assumptions. Cleaning is lossy and task-dependent: today's spam filter wanted URLs, tomorrow's phishing-attribution model needs the full URL. Store raw (compressed), store normalized views derived from it, and regenerate views as tasks evolve. The exception is legally/contractually mandated deletion or PII scrubbing — there the transformation IS the product, and you version it like code."
            }
          ]
        },
        {
          "hw": [
            "Extend the clean() function with: hashtag splitting (#DeepLearning -> deep learning), collapse of ALL-CAPS runs to a &lt;CAPS&gt; marker, and a numbers->&lt;NUM&gt; option. Unit-test each on three adversarial samples you write yourself.",
            "Build the two-vocab comparison for a 50-sentence corpus you assemble (mix news headlines and tweets). Report vocab sizes both ways and list the 10 most frequent tokens that collapse — then classify each as \"safe to merge\" or \"signal lost\".",
            "Run the ablation experiment with a THIRD variant: light cleaning + emoji-to-text mapping (use a 10-entry emoji map you define). Does sentiment-bearing emoji as a feature change anything on a tiny review set you write?",
            "Write a 150-word cleaning policy document for a customer-support ticket system: what you normalize, what you placeholder, what you preserve, and why — referencing at least three findings from this topic."
          ]
        }
      ],
      "check": [
        "Should a sentiment preprocessor always remove the word “not”?",
        "No",
        "Yes",
        "Negation can reverse the label. Test preprocessing with minimal pairs such as good and not good.",
        0
      ],
      "quiz": [
        "Text Cleaning",
        [
          "Text classification assigns one or more predefined labels to a text.",
          "Text cleaning applies explicit transformations such as whitespace normalization while preserving task-relevant distinctions.",
          "An NLP pipeline links annotation rules, data splits, text processing, modelling and evaluation."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 3,
        "guide": {
          "3": "Evaluate '<p>Heyyyy @admin!!! Check https://spam.example.com/deal?utm=x … before assigning raw. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate the arguments to clean and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "9": "Evaluate the arguments to html.unescape and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to unicodedata.normalize and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "13": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate the arguments to re.sub and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "17": "Enter this branch only if not keep_emoji is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "20": "Evaluate the arguments to re.sub('\\\\s+', ' ', text).strip and call it before binding text. Check the returned type. A function that mutates in place may return None.",
          "21": "Return text to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Evaluate the arguments to ''.join and call it before binding text. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Tokenization",
      "definition": "Tokenization splits a string into units a downstream pipeline can represent.",
      "mins": 14,
      "tags": [
        "tokenization",
        "vocabulary",
        "OOV",
        "regex tokenizer",
        "unicode"
      ],
      "blocks": [
        {
          "p": "Tokenization cuts text into the units your model will embed: words, characters, or subwords. It looks trivial and is not — the tokenizer defines your vocabulary, your OOV behavior, your sequence lengths (and with transformers: your attention cost and your API bill). L4 works with word and character level; the industrial subword machinery (BPE) gets its own topic in transformers:6."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Three granularities, one sentence"
        },
        {
          "code": "import re\n\n# Test sentence mixing contractions, hyphens, decimals, and punctuation\ns = \"Don't panic: the server's up-time is 99.9%!\"\n\n# Compare whitespace splitting, regex word/punct tokens, and raw characters\nwords    = s.split()                                   # whitespace\nregex_t  = re.findall(r\"\\w+|[^\\w\\s]\", s)               # words OR single punctuation\nchars    = list(s)\n\n# Print token lists and sequence lengths showing attention-cost trade-off\nprint(\"whitespace :\", words)\nprint(\"regex      :\", regex_t)\nprint(\"characters :\", chars[:20], f\"... ({len(chars)} total)\")\n# Compare total token counts across the three tokenization granularities\nprint()\nprint(\"counts -> words:\", len(words), \"| regex:\", len(regex_t), \"| chars:\", len(chars))\nprint(\"same text, three sequence lengths: you just chose your model's attention cost\")",
          "lang": "python",
          "label": "one string, three tokenizations",
          "out": "whitespace : [\"Don't\", 'panic:', 'the', \"server's\", 'up-time', 'is', '99.9%!']\nregex      : ['Don', \"'\", 't', 'panic', ':', 'the', 'server', \"'\", 's', 'up', '-', 'time', 'is', '99', '.', '9', '%', '!']\ncharacters : ['D', 'o', 'n', \"'\", 't', ' ', 'p', 'a', 'n', 'i', 'c', ':', ' ', 't', 'h', 'e', ' ', 's', 'e', 'r'] ... (43 total)\n\ncounts -> words: 7 | regex: 18 | chars: 43\nsame text, three sequence lengths: you just chose your model's attention cost"
        },
        {
          "p": "Even whitespace splitting is a tokenizer decision with consequences: \"panic:\" keeps its colon (one noisy token), \"Don't\" stays whole (contraction never split). The regex tokenizer sees structure — but explodes numbers (\"99.9\" → \"99\", \".\", \"9\"). There is no correct tokenizer, only one appropriate for your task and language."
        },
        {
          "h": "Building a vocabulary — the model's entire world"
        },
        {
          "code": "import re\nfrom collections import Counter\n\n# Define a 4-sentence toy corpus for word-level vocabulary construction\ncorpus = [\n    \"the cat sat on the mat\",\n    \"the dog sat on the log\",\n    # Include overlapping cat/dog tokens to measure corpus term frequencies\n    \"a cat and a dog sat\",\n    \"dogs and cats are friends\",\n]\n# Tokenize lowercase alphabetic words and count corpus frequencies\ndef tokenize(s):\n    return re.findall(r\"[a-z]+\", s.lower())\n\n# Count corpus word occurrences and print top 8 terms\ncounter = Counter(t for doc in corpus for t in tokenize(doc))\nprint(\"term frequencies:\", dict(counter.most_common(8)))\n\n# Reserve index 0 for padding and 1 for unknown words before frequent terms\nvocab = [\"<PAD>\", \"<UNK>\"] + [w for w, c in counter.most_common() if c >= 1]\nstoi = {w: i for i, w in enumerate(vocab)}\nprint(f\"\\nvocab size: {len(vocab)}\")\n# Encode known sentence and unseen 'hamster' mapped to <UNK>\nprint(\"encode 'the cat sat':\", [stoi.get(t, stoi['<UNK>']) for t in tokenize('the cat sat')])\nprint(\"encode 'the hamster sat':\",\n      [stoi.get(t, stoi['<UNK>']) for t in tokenize('the hamster sat')])\n# Highlight <UNK> fallback for out-of-vocabulary tokens\nprint(\"                                          ^ hamster -> <UNK>: the OOV moment\")",
          "lang": "python",
          "label": "vocab, ids, and the first OOV",
          "out": "term frequencies: {'the': 4, 'sat': 3, 'cat': 2, 'on': 2, 'dog': 2, 'a': 2, 'and': 2, 'mat': 1}\n\nvocab size: 15\nencode 'the cat sat': [2, 4, 3]\nencode 'the hamster sat': [2, 1, 3]\n                                          ^ hamster -> <UNK>: the OOV moment"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "OOV: the silent accuracy leak"
        },
        {
          "p": "Word-level models map every unseen word to <code>&lt;UNK&gt;</code> — all rare knowledge collapses into one token. How bad is it? Measure the <b>UNK rate</b>: hold out part of your corpus, encode it with the training vocab, and count. If 5% of test tokens are UNK, your model is blind to 5% of the input by construction."
        },
        {
          "code": "import re, random\nfrom collections import Counter\nrandom.seed(0)\n\n# zipfian toy corpus: a few frequent words, a long tail of rare ones\n# Separate frequent core words from a 200-word Zipfian rare tail\ncommon = ['the', 'cat', 'sat', 'dog', 'on', 'a', 'log', 'and']\nrare = [f'w{i}' for i in range(200)]            # rare words\ntrain_docs = []\n# Sample 400 training documents mixing common tokens and rare tail words\nfor _ in range(400):\n    toks = random.choices(common, k=8) + random.choices(rare, k=2)\n    train_docs.append(toks)\n# test docs use a DIFFERENT slice of the rare tail\n# Sample 100 test documents drawing from a held-out slice of rare words\ntest_docs = []\nfor _ in range(100):\n    toks = random.choices(common, k=8) + random.choices(rare[150:], k=2)\n    # Append test document token list\n    test_docs.append(toks)\n\n# Build vocabulary keeping only training tokens with frequency >= 2\ntrain_counter = Counter(t for d in train_docs for t in d)\nvocab = {w for w, c in train_counter.items() if c >= 2}   # min_freq=2\nunk = lambda toks: sum(t not in vocab for t in toks)\n# Compute out-of-vocabulary UNK rates on train vs test splits\ntr_rate = sum(unk(d) for d in train_docs) / sum(len(d) for d in train_docs)\nte_rate = sum(unk(d) for d in test_docs) / sum(len(d) for d in test_docs)\nprint(f\"vocab size (min_freq=2): {len(vocab)}\")\n# Compare train vs test UNK rates to motivate subword tokenization\nprint(f\"UNK rate on train: {tr_rate:.1%} | on test: {te_rate:.1%}\")\nprint(\"\\ntest is 5x worse: the rare tail never repeats. Word-level models pay this\")\nprint(\"tax forever — subword tokenization (transformers:6) is the industrial fix.\")",
          "lang": "python",
          "label": "the UNK tax, measured",
          "out": "vocab size (min_freq=2): 184\nUNK rate on train: 0.5% | on test: 2.1%\n\ntest is 5x worse: the rare tail never repeats. Word-level models pay this\ntax forever — subword tokenization (transformers:6) is the industrial fix."
        },
        {
          "table": {
            "head": [
              "Tokenizer",
              "Vocab size",
              "OOV behavior",
              "Sequence length",
              "Best for"
            ],
            "rows": [
              [
                "whitespace",
                "large",
                "UNK on new words",
                "shortest",
                "English-ish, quick baselines"
              ],
              [
                "regex (\\w+|punct)",
                "large",
                "UNK on new words",
                "medium",
                "cleaning punctuation out of words"
              ],
              [
                "character",
                "~100",
                "none — bytes cover all",
                "very long",
                "morphology-rich languages, typos"
              ],
              [
                "subword (BPE)",
                "32k–256k",
                "none — byte fallback",
                "balanced",
                "modern transformers"
              ]
            ],
            "cap": "The trade triangle: vocabulary size vs sequence length vs OOV risk. You pick two."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Normalization order: unicode BEFORE tokens, always"
        },
        {
          "code": "import re, unicodedata\n\n# Test accented letters, ligatures, fullwidth ASCII, and Devanagari script\nsamples = [\"café\", \"naïve\", \"ﬁle\", \"ＦＵＬＬＷＩＤＴＨ\", \"शब्द\", \"résumé\"]\nprint(f\"{'sample':<12} {'len raw':>8} {'NFC len':>8} {'NFKC len':>9}  notes\")\nfor s in samples:\n    # Compare canonical NFC vs compatibility NFKC character counts per sample\n    nfc  = unicodedata.normalize('NFC', s)\n    nfkc = unicodedata.normalize('NFKC', s)\n    note = \"\"\n    # Flag strings altered by NFKC compatibility decomposition/folding\n    if nfkc != nfc: note = \"NFKC changes it (compatibility form)\"\n    print(f\"{s:<12} {len(s):>8} {len(nfc):>8} {len(nfkc):>9}  {note}\")\n\n# Normalize with NFKC before regex word splitting to rescue fullwidth text\nprint()\ntok = lambda s: re.findall(r'\\w+', unicodedata.normalize('NFKC', s).lower())\nprint(\"tokenize 'ＦＵＬＬＷＩＤＴＨ café' ->\", tok(\"ＦＵＬＬＷＩＤＴＨ café\"))\n# Note NFKC prevents fullwidth characters from fragmenting into UNKs\nprint(\"without NFKC the fullwidth word would be 9 separate UNK tokens\")",
          "lang": "python",
          "label": "NFC vs NFKC — why the choice matters",
          "out": "sample        len raw  NFC len  NFKC len  notes\ncafé                4        4         4  \nnaïve               5        5         5  \nﬁle                 3        3         4  NFKC changes it (compatibility form)\nＦＵＬＬＷＩＤＴＨ           9        9         9  NFKC changes it (compatibility form)\nशब्द                4        4         4  \nrésumé              6        6         6  \n\ntokenize 'ＦＵＬＬＷＩＤＴＨ café' -> ['fullwidth', 'café']\nwithout NFKC the fullwidth word would be 9 separate UNK tokens"
        },
        {
          "p": "NFKC does compatibility folding: fullwidth → ASCII, ligatures → letters, superscripts → digits. For search and classification it is usually what you want; for something like normalizing math notation in PDFs it can destroy meaning (2² → 22). Choose the form deliberately, apply it before tokenization, and write the choice down — every downstream stage inherits it."
        },
        {
          "iq": [
            {
              "q": "Why does the tokenizer choice change model COST, not just quality?",
              "a": "Transformers attend over all token pairs: O(T²) compute and memory scale with sequence length, and API billing is per token. Character tokenization makes sequences 3-6× longer than subword — proportionally more expensive at every layer. A bad tokenizer also inflates the vocabulary, which multiplies the embedding matrix (vocab × dim) — one of the largest parameter blocks in mid-size models. Tokenizer decisions are infrastructure decisions."
            },
            {
              "q": "Your test set UNK rate is 8%. Options, in order of preference?",
              "a": "1) Subword tokenization — eliminates OOV structurally (transformers:6). 2) Lower min_freq / grow vocab — helps the genuinely-recurring tail. 3) Character-level fallback model or char-n-gram features (fastText-style) — robust for morphologically rich text. 4) Normalization passes (spell-check, slang mapping) — only if domain-appropriate. Never: silently dropping UNK tokens — that deletes evidence and corrupts the input distribution your model was trained on."
            },
            {
              "q": "Why put &lt;PAD&gt; and &lt;UNK&gt; at indices 0 and 1?",
              "a": "Convention with teeth: index 0 reserved for padding means zero-vectors can double as \"no token\" in embedding-bag operations and masks; a fixed, low UNK id simplifies debugging (you see 1s in the input matrix and know exactly what happened). Modern tokenizers add BOS/EOS there too. The specific indices do not matter — the INVARIANCE does: every script in your pipeline can assume them."
            },
            {
              "q": "Regex tokenization splits \"don't\" into \"don\" + \"'t\". Is that wrong?",
              "a": "It is a choice with consequences, not an error. Splitting treats contractions uniformly (\"don't\", \"can't\" → stem + 't') which shrinks vocab and helps morphologically-aware features; keeping them whole preserves the surface form for models that see enough data to learn them separately. What IS wrong: doing it inconsistently between training and serving — tokenizer drift silently shifts the input distribution. Encode the tokenizer in code, version it, and reuse it everywhere."
            },
            {
              "q": "Why does word-level fail harder on Turkish/Finnish than on English?",
              "a": "Agglutination: Turkish \"evlerinizden\" (\"from your houses\") is one surface word packing what English spreads over four — the open vocabulary of possible word forms is effectively unbounded, so word-level UNK rates explode and each rare inflection gets almost no training signal. Characters or subwords reassemble the morphology from reusable pieces; that is why char-n-gram models (fastText) and BPE transformed non-English NLP."
            }
          ]
        },
        {
          "hw": [
            "Write tokenize_for(text, mode) with modes whitespace/regex/char plus a min_freq vocabulary builder returning stoi/itos. Round-trip 5 sentences through encode→decode and assert exact reconstruction for char mode.",
            "Reproduce the UNK-tax experiment with min_freq = 1, 2, 5 and plot vocab size vs test UNK rate. Where is the sweet spot for this corpus? Does the answer change if test draws rare words from the same slice as train?",
            "Tokenize one paragraph of your native language (or Hindi/Tamil samples) at word and character level. Report the token counts, the UNK rate of a word-level vocab built from an English corpus, and write 3 sentences on what this implies for multilingual products.",
            "Implement a Unicode normalizer pipeline step with tests: composed vs decomposed café, fullwidth ＡＢＣ, ligature ﬁ — assert NFKC collapses the latter two and NFC preserves the first. Then explain in one comment why the pipeline order is normalize → clean → tokenize."
          ]
        }
      ],
      "check": [
        "Why use the tokenizer paired with a pretrained model?",
        "Token IDs must match learned embedding rows",
        "All tokenizers assign identical IDs",
        "The same integer can represent unrelated pieces in two vocabularies. Matching vocabulary size is insufficient.",
        0
      ],
      "quiz": [
        "Tokenization",
        [
          "Text cleaning applies explicit transformations such as whitespace normalization while preserving task-relevant distinctions.",
          "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
          "Tokenization splits a string into units a downstream pipeline can represent."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate \"Don't panic: the server's up-time is 99.9%!\" before assigning s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to s.split and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "7": "Evaluate the arguments to re.findall and call it before binding regex_t. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to list and call it before binding chars. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "BoW & TF-IDF",
      "definition": "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
      "mins": 15,
      "tags": [
        "bag of words",
        "tf-idf",
        "cosine similarity",
        "vectorizer",
        "sparse"
      ],
      "blocks": [
        {
          "p": "Before neural embeddings, text lived in sparse count vectors: one dimension per vocabulary word, one count per document — the <b>bag of words</b>. It throws away order but keeps enough statistics to power spam filters, search and classification to this day. TF-IDF upgrades raw counts by asking the question every IR engineer asks: <b>which words distinguish THIS document from the crowd?</b>"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From counts to weights"
        },
        {
          "math": "\\mathrm{tfidf}(t, d) = \\mathrm{tf}(t, d) \\times \\log\\!\\frac{N}{\\mathrm{df}(t)}",
          "mcap": "tf = count in document d; df = number of documents containing t; N = corpus size — rare words get large idf, everywhere-words get ~0"
        },
        {
          "code": "import numpy as np, math\n\n# Define a 3-document toy corpus for manual Bag-of-Words and TF-IDF math\ndocs = [\n    \"the cat sat on the mat\",\n    \"the dog sat on the log\",\n    # Finish corpus list and extract sorted word vocabulary\n    \"cats and dogs are friends forever\",\n]\nvocab = sorted({w for d in docs for w in d.split()})\n# Record corpus size N and print vocabulary overview\nN = len(docs)\nprint(\"vocab:\", vocab, \"| N =\", N)\n\n# BoW counts\n# Accumulate raw term-frequency counts in an (N, V) bag-of-words matrix\nX = np.zeros((N, len(vocab)), dtype=int)\nfor i, d in enumerate(docs):\n    for w in d.split():\n        # Increment term count at (doc_idx, vocab_idx)\n        X[i, vocab.index(w)] += 1\nprint(\"\\nBoW (rows = docs):\")\nprint(\"      \" + \" \".join(f\"{w:>7}\" for w in vocab[:10]))\n# Print each document's raw term-count row\nfor i in range(N):\n    print(f\"doc{i}: \" + \" \".join(f\"{v:>7}\" for v in X[i, :10]))\n\n# TF-IDF (sklearn-style smoothed idf)\n# Compute smoothed inverse document frequency log((1+N)/(1+df)) + 1\ndf = (X > 0).sum(0)\nidf = np.log((1 + N) / (1 + df)) + 1\ntfidf = X * idf\n# Re-verify document frequency and inspect IDF scores for common vs rare terms\ndf = (X > 0).sum(0)\nidf = np.log((1 + N) / (1 + df)) + 1\nfor w in ['the', 'cat', 'friends']:\n    # Print IDF weights showing rare terms carry higher weight than 'the'\n    print(f\"idf({w!r:>10}) = {idf[vocab.index(w)]:.2f}  (df = {df[vocab.index(w)]})\")\nprint(\"-> df=2 ('the') gets small idf; df=1 ('friends') gets the max\")",
          "lang": "python",
          "label": "BoW counts, then the idf correction",
          "out": "vocab: ['and', 'are', 'cat', 'cats', 'dog', 'dogs', 'forever', 'friends', 'log', 'mat', 'on', 'sat', 'the'] | N = 3\n\nBoW (rows = docs):\n          and     are     cat    cats     dog    dogs forever friends     log     mat\ndoc0:       0       0       1       0       0       0       0       0       0       1\ndoc1:       0       0       0       0       1       0       0       0       1       0\ndoc2:       1       1       0       1       0       1       1       1       0       0\nidf(     'the') = 1.29  (df = 2)\nidf(     'cat') = 1.69  (df = 1)\nidf( 'friends') = 1.69  (df = 1)\n-> df=2 ('the') gets small idf; df=1 ('friends') gets the max"
        },
        {
          "h": "The industrial version: sklearn in 4 lines"
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_extraction.text import TfidfVectorizer\n\n# Create a 4-document corpus spanning pet stories and deep learning\ndocs = [\n    \"the cat sat on the mat\",\n    \"the dog sat on the log\",\n    # Add technical deep-learning document to contrast vocabulary\n    \"cats and dogs are friends forever\",\n    \"deep learning tunes millions of weights\",\n]\n# Fit scikit-learn TfidfVectorizer to build a sparse L2-normalized matrix\nvec = TfidfVectorizer()\nX = vec.fit_transform(docs)\nprint(\"shape (docs x vocab):\", X.shape, \"| nnz:\", X.nnz, \"sparse matrix\")\n# Extract feature names and inspect top-3 weighted terms per document\nprint()\nterms = np.array(vec.get_feature_names_out())\nfor i, d in enumerate(docs):\n    # Convert sparse row to dense array and find top-3 indices\n    row = X[i].toarray().ravel()\n    top = terms[np.argsort(-row)[:3]]\n    w   = row[np.argsort(-row)[:3]]\n    # Format and print top weighted terms for each document\n    print(f\"doc{i} top terms: \" + \", \".join(f\"{t}({v:.2f})\" for t, v in zip(top, w)))",
          "lang": "python",
          "label": "TF-IDF with term importance per document",
          "out": "shape (docs x vocab): (4, 19) | nnz: 22 sparse matrix\n\ndoc0 top terms: the(0.66), cat(0.42), mat(0.42)\ndoc1 top terms: the(0.66), dog(0.42), log(0.42)\ndoc2 top terms: and(0.41), are(0.41), cats(0.41)\ndoc3 top terms: deep(0.41), of(0.41), millions(0.41)"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Cosine similarity — the workhorse metric of search"
        },
        {
          "p": "TF-IDF rows are vectors; the angle between them measures topical similarity independent of document length. Every classical search engine you have used is some variant of \"embed query, embed docs, rank by cosine\"."
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.preprocessing import normalize\n\n# Define a 5-document mini-corpus covering pets and GPU training\ndocs = [\n    \"the cat sat on the mat\",\n    \"the dog sat on the log\",\n    # Include deep-learning and GPU memory documents\n    \"cats and dogs are friends forever\",\n    \"deep learning tunes millions of weights\",\n    # Include GPU memory doc as final corpus item\n    \"training deep networks needs gpu memory\",\n]\n# Fit TF-IDF vectors and L2-normalize rows so dot product equals cosine similarity\nvec = TfidfVectorizer()\nX = normalize(vec.fit_transform(docs))          # L2-normalized rows\nS = (X @ X.T).toarray()                         # cosine similarity matrix\n\n# Print pairwise document cosine similarity matrix\nnp.set_printoptions(precision=2, suppress=True)\nprint(\"cosine matrix:\\n\", S)\nprint()\n# Transform search query into normalized TF-IDF space and rank docs by cosine\nq = normalize(vec.transform([\"deep learning gpu training\"]))\nsims = (q @ X.T).toarray().ravel()\nfor i in np.argsort(-sims):\n    # Print ranked documents with cosine similarity scores\n    print(f\"  doc{i} sim={sims[i]:.2f}  {docs[i]}\")",
          "lang": "python",
          "label": "search = cosine ranking over TF-IDF",
          "out": "cosine matrix:\n [[1.   0.66 0.   0.   0.  ]\n [0.66 1.   0.   0.   0.  ]\n [0.   0.   1.   0.   0.  ]\n [0.   0.   0.   1.   0.12]\n [0.   0.   0.   0.12 1.  ]]\n\n  doc4 sim=0.58  training deep networks needs gpu memory\n  doc3 sim=0.36  deep learning tunes millions of weights\n  doc1 sim=0.00  the dog sat on the log\n  doc0 sim=0.00  the cat sat on the mat\n  doc2 sim=0.00  cats and dogs are friends forever"
        },
        {
          "p": "The similarity matrix reads like a topic map: pets cluster with pets, deep-learning docs with each other, and the two groups sit at exactly 0 — zero shared vocabulary means zero similarity. That \"exactly 0\" is also TF-IDF's Achilles heel: a synonym (\"puppy\" for \"dog\") scores zero too."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The order-blindness proof"
        },
        {
          "code": "from sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.preprocessing import normalize\nimport numpy as np\n\n# Create word-swapped sentences ('dog bites man' vs 'man bites dog')\na = \"dog bites man in park\"\nb = \"man bites dog in park\"\nc = \"dog bites man in park loudly\"\n\n# Compute TF-IDF cosine similarity matrix across the three sentences\nX = normalize(TfidfVectorizer().fit_transform([a, b, c]))\nS = (X @ X.T).toarray()\n# Verify swapped-subject sentences yield cosine similarity 1.0 under BoW\nprint(f\"cos(a, b) = {S[0,1]:.3f}   <- 'dog bites man' vs 'man bites dog'\")\nprint(f\"cos(a, c) = {S[0,2]:.3f}   <- same event, one extra word\")\nprint()\n# Highlight BoW's blindness to word order, syntax, and semantic roles\nprint(\"a and b are IDENTICAL vectors: bag of words cannot see who did what.\")\nprint(\"assigning blame, negation, questions vs statements — all invisible here.\")\nprint(\"that is THE gap embeddings and sequence models close.\")",
          "lang": "python",
          "label": "what the bag cannot know",
          "out": "cos(a, b) = 1.000   <- 'dog bites man' vs 'man bites dog'\ncos(a, c) = 0.797   <- same event, one extra word\n\na and b are IDENTICAL vectors: bag of words cannot see who did what.\nassigning blame, negation, questions vs statements — all invisible here.\nthat is THE gap embeddings and sequence models close."
        },
        {
          "table": {
            "head": [
              "Property",
              "BoW",
              "TF-IDF",
              "Dense embeddings"
            ],
            "rows": [
              [
                "Order info",
                "none",
                "none",
                "full (contextual)"
              ],
              [
                "Synonyms (\"puppy\"≈\"dog\")",
                "no",
                "no",
                "yes"
              ],
              [
                "Vocab = feature count",
                "yes (huge, sparse)",
                "yes (huge, sparse)",
                "no (fixed dim, dense)"
              ],
              [
                "Training needed",
                "none",
                "corpus stats only",
                "large corpus or pretrained"
              ],
              [
                "Interpretable",
                "completely",
                "completely",
                "poorly"
              ],
              [
                "Sweet spot",
                "small data, strong lexicon",
                "search, classic ML",
                "everything modern"
              ]
            ],
            "cap": "TF-IDF is not a museum piece: it still wins on tiny datasets, exact-term search and as a baseline that embarrasses overengineered models."
          }
        },
        {
          "iq": [
            {
              "q": "Why the logarithm in IDF — why not just 1/df?",
              "a": "IDF must reward rarity but saturate: 1/df blows up as df→1 and makes ultra-rare terms (typos, IDs) dominate everything. log(N/df) grows slowly, keeps ratios stable across corpus sizes, and blends smoothly with smoothed variants (sklearn adds 1 inside and outside). The deeper point: IDF is a heuristic prior on term informativeness — the log is what makes it robust rather than explosive."
            },
            {
              "q": "Explain sublinear TF (1+log tf) — when does it help?",
              "a": "Raw term counts grow without bound, so a doc saying \"free\" 20 times dwarfs one saying it twice, though the topical meaning barely differs. 1+log(tf) compresses the count scale so the 3rd occurrence adds much less than the 2nd. It helps on verbose corpora (logs, reviews, spam) with heavy repetition; it hurts when count really is signal (legal \"shall not\" frequency, keyword-stuffed SEO detection where you WANT to reward stuffing)."
            },
            {
              "q": "Why cosine and not Euclidean distance for TF-IDF?",
              "a": "Euclidean distance on unnormalized vectors conflates \"different topic\" with \"longer document\": a 10,000-word doc is far from everything. Cosine (or equivalently L2-normalizing then Euclidean) isolates DIRECTION — the term distribution — and ignores magnitude. After L2 normalization the two metrics rank identically, which is why sklearn pipelines just normalize and matmul."
            },
            {
              "q": "Your TF-IDF classifier is biased toward long documents. Diagnose and fix.",
              "a": "Long docs contain more terms → more nonzero features → higher raw scores on everything, swamping length-normalized classes. Fixes: (1) L2 normalization (default in TfidfVectorizer — verify you didn't disable it), (2) sublinear TF to damp repetition, (3) length as an explicit feature or stratified sampling so classes see equal length distributions, (4) check for boilerplate — long docs may share headers/footers that dominate the vector."
            },
            {
              "q": "When would you still ship TF-IDF in 2025 instead of embeddings?",
              "a": "Exact-term and keyword search (codes, SKUs, error strings — where semantic smoothing HURTS), tiny-data classification (50 labeled docs — embeddings underfit or need fine-tuning), interpretable scoring where you must explain matches term-by-term, streaming/mutable corpora (no retraining when vocabulary shifts), and as the cheap recall stage in two-stage retrieval. Also every BM25 deployment — TF-IDF's battle-tested cousin — is still the backbone of e-commerce and enterprise search."
            }
          ]
        },
        {
          "hw": [
            "Implement tfidf(docs) from scratch with smoothed idf and L2 row normalization; assert max abs difference vs sklearn TfidfVectorizer().fit_transform(docs).toarray() < 1e-6 on a 6-doc corpus. Then explain every line to a teammate.",
            "Build a mini search engine: 15 documents about anything, a query loop, cosine ranking, and a snippet printer showing the best-matching sentence. Test 5 queries and record where it fails (synonyms? phrasing?) — save the failure cases.",
            "Demonstrate the synonym gap: add docs about \"puppies\" and query \"dog\" — measure cosine, then add a hand-made synonym table (puppy→dog, pup→dog) applied BEFORE vectorizing and re-measure. What did you just build? (Answer: query expansion, IR 1995-style.)",
            "Train LogisticRegression on TF-IDF for the spam set from nlp:0 with sublinear_tf on and off, and report per-class F1. Which setting wins on the spam class, and does the answer survive on 3× more data (duplicate and perturb sentences)?"
          ]
        }
      ],
      "check": [
        "Where should inverse-document frequencies be learned for a text classifier?",
        "On training documents",
        "On the combined corpus including the test set",
        "Document frequencies capture corpus statistics. Freeze them before transforming held-out text.",
        0
      ],
      "quiz": [
        "BoW & TF-IDF",
        [
          "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
          "Text cleaning applies explicit transformations such as whitespace normalization while preserving task-relevant distinctions.",
          "Word embeddings map words to learned numeric vectors that reflect patterns of use."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 9,
        "guide": {
          "3": "Evaluate ['the cat sat on the mat', 'the dog sat on the log', 'cats and … before assigning docs. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "9": "Evaluate the arguments to sorted and call it before binding vocab. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to len and call it before binding N. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Evaluate the arguments to np.zeros and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "17": "Bind (i, d) to each item of enumerate(docs). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Bind i to each item of range(N). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "29": "Evaluate the arguments to (X > 0).sum and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "30": "Compute np.log((1 + N) / (1 + df)) and 1 before applying Add. Track units or tensor dimensions, then write the result beside idf.",
          "31": "Compute X and idf before applying Mult. Track units or tensor dimensions, then write the result beside tfidf.",
          "33": "Evaluate the arguments to (X > 0).sum and call it before binding df. Check the returned type. A function that mutates in place may return None.",
          "34": "Compute np.log((1 + N) / (1 + df)) and 1 before applying Add. Track units or tensor dimensions, then write the result beside idf.",
          "35": "Bind w to each item of ['the', 'cat', 'friends']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Bind w to each item of d.split(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "37": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Update X[i, vocab.index(w)] using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Word Embeddings",
      "definition": "Word embeddings map words to learned numeric vectors that reflect patterns of use.",
      "mins": 16,
      "tags": [
        "word embeddings",
        "word2vec",
        "skip-gram",
        "PPMI",
        "SVD"
      ],
      "blocks": [
        {
          "p": "BoW vectors are sparse, huge and blind to meaning. <b>Word embeddings</b> compress every word into a small dense vector where distance encodes semantic relatedness — learned from one idea: <b>you shall know a word by the company it keeps</b> (Firth, 1957). Words that appear in the same contexts get pulled together; \"cat\" lands near \"dog\", far from \"deploy\". This topic builds embeddings three ways — count-based, predictive, and by hand on a toy corpus — so the machinery holds no magic."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From co-occurrence counts to meaning"
        },
        {
          "fig": {
            "t": "the embedding space, sketched",
            "cap": "Trained on raw text, the geometry emerges for free: related words cluster, directions can encode relations (gender, tense, capital-of).",
            "svg": "<svg viewBox=\"0 0 880 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><rect x=\"30\" y=\"30\" width=\"820\" height=\"260\" fill=\"#050505\" stroke=\"#262626\"/><g fill=\"#38bdf8\"><circle cx=\"170\" cy=\"110\" r=\"7\"/><circle cx=\"215\" cy=\"140\" r=\"7\"/><circle cx=\"150\" cy=\"170\" r=\"7\"/><circle cx=\"250\" cy=\"105\" r=\"7\"/></g><g fill=\"#34d399\"><circle cx=\"600\" cy=\"100\" r=\"7\"/><circle cx=\"650\" cy=\"130\" r=\"7\"/><circle cx=\"615\" cy=\"170\" r=\"7\"/><circle cx=\"680\" cy=\"95\" r=\"7\"/></g><g fill=\"#f59e0b\"><circle cx=\"420\" cy=\"220\" r=\"7\"/><circle cx=\"465\" cy=\"240\" r=\"7\"/><circle cx=\"430\" cy=\"260\" r=\"7\"/></g><g fill=\"#a78bfa\"><circle cx=\"420\" cy=\"80\" r=\"7\"/><circle cx=\"465\" cy=\"105\" r=\"7\"/></g><text x=\"205\" y=\"70\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">animals</text><text x=\"205\" y=\"85\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">cat · dog · puppy · kitten</text><text x=\"645\" y=\"215\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">programming</text><text x=\"645\" y=\"230\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">python · gpu · tensor · train</text><text x=\"445\" y=\"290\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">food</text><text x=\"445\" y=\"185\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">rice · bread · cheese</text><text x=\"445\" y=\"60\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">royalty</text><text x=\"445\" y=\"75\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">king · queen</text><line x1=\"432\" y1=\"88\" x2=\"430\" y2=\"212\" stroke=\"#a78bfa\" stroke-width=\"1.6\" stroke-dasharray=\"5 4\" marker-end=\"url(#ar3)\"/><defs><marker id=\"ar3\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#a78bfa\"/></marker></defs><text x=\"500\" y=\"150\" fill=\"#a78bfa\" font-size=\"10.5\">vector(queen) − vector(king) ≈ gender direction</text><text x=\"440\" y=\"310\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">2-D projection of a 100-D space · clusters are UNSUPERVISED — no labels, just co-occurrence</text></svg>"
          }
        },
        {
          "h": "Route 1: counts → PPMI → SVD (the classical pipeline)"
        },
        {
          "code": "import numpy as np\nnp.set_printoptions(precision=2, suppress=True)\n\n# Define a 6-doc corpus with animal and PyTorch/GPU clusters\ncorpus = [\n    \"cat dog puppy kitten pet\",\n    \"dog puppy bark fetch\",\n    # Add feline and deep-learning co-occurrence sentences\n    \"cat kitten meow purr\",\n    \"python gpu tensor training\",\n    # Include GPU CUDA and gradient co-occurrence sentences\n    \"gpu tensor cuda training\",\n    \"python code tensor gradient\",\n]\n# Build word-to-index lookup and set symmetric context window radius W=2\nwords = sorted({w for d in corpus for w in d.split()})\nV = len(words)\nidx = {w: i for i, w in enumerate(words)}\nW = 2                                              # context window\n\n# Accumulate word-context co-occurrence counts within +/-W neighbors\nC = np.zeros((V, V))\nfor d in corpus:\n    toks = d.split()\n    # Iterate center positions and scan +/-2 context window\n    for i, t in enumerate(toks):\n        for j in range(max(0, i-W), min(len(toks), i+W+1)):\n            if j != i:\n                # Increment symmetric co-occurrence count for context neighbor j\n                C[idx[t], idx[toks[j]]] += 1\n\n# PPMI: positive pointwise mutual information — counts that co-occur MORE than chance\n# Compute marginal probabilities and Positive PMI: max(log(P(w,c)/P(w)P(c)), 0)\ntot = C.sum()\nmarg = C.sum(1, keepdims=True) @ C.sum(0, keepdims=True) / tot\nwith np.errstate(divide='ignore', invalid='ignore'):\n    # Clamp undefined log(0) entries and keep only positive co-occurrence signal\n    PMI = np.log(C * tot / marg)\nPPMI = np.where(C > 0, np.maximum(PMI, 0), 0)\n\n# SVD: rank-d embedding\n# Factorize PPMI matrix via SVD into 4-dimensional unit-normalized embeddings\nU, s, Vt = np.linalg.svd(PPMI)\nE = U[:, :4] * s[:4]                               # 4-dim embeddings\nEn = E / (np.linalg.norm(E, axis=1, keepdims=True) + 1e-9)\n\n# Query top-k cosine nearest neighbors excluding the query word itself\ndef neigh(w, k=3):\n    sims = En @ En[idx[w]]\n    sims[idx[w]] = -1                       # exclude self (ties break badly)\n    # Sort cosine similarities descending and return top-k neighbor words\n    top = np.argsort(-sims)[:k]\n    return [(words[i], round(float(sims[i]), 2)) for i in top]\n\n# Inspect nearest neighbors for 'cat' and 'gpu'\nfor w in ['cat', 'gpu']:\n    print(f\"{w:>6} -> {neigh(w)}\")",
          "lang": "python",
          "label": "count-based embeddings, end to end",
          "out": "   cat -> [('dog', 0.92), ('pet', 0.91), ('purr', 0.85)]\n   gpu -> [('tensor', 1.0), ('training', 1.0), ('cuda', 1.0)]"
        },
        {
          "p": "Read the neighbors: no labels, no neural net — just counts, a statistics correction (PPMI removes chance co-occurrence), and SVD compressing the matrix. \"cat\" lands with pets, \"gpu\" with ML hardware. That is the distributional hypothesis made concrete."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Route 2: skip-gram with negative sampling (word2vec's heart)"
        },
        {
          "math": "\\mathcal{L} = -\\log\\sigma(v_c^{\\top} u_o) - \\sum_{k=1}^{K} \\log\\sigma\\!\\left(-v_c^{\\top} u_k\\right)",
          "mcap": "for center word c and true context o: raise their dot product, push away K sampled negatives — trained over millions of (center, context) pairs"
        },
        {
          "code": "import torch, torch.nn as nn, random\nrandom.seed(0); torch.manual_seed(0)\n\n# Define a 6-sentence corpus with animal and ML clusters\ncorpus = [\n    \"cat dog puppy kitten pet cute\",\n    \"dog puppy bark fetch ball\",\n    # Add cat/python/gpu training sentences for skip-gram pairs\n    \"cat kitten meow purr cute\",\n    \"python gpu tensor training gradient\",\n    # Include GPU/gradient training sentences\n    \"gpu tensor cuda training deep\",\n    \"python code tensor gradient deep\",\n]\n# Build vocabulary index and set embedding dimension D=8\ntoks = [w for d in corpus for w in d.split()]\nwords = sorted(set(toks))\nidx = {w: i for i, w in enumerate(words)}\n# Record vocabulary size V and embedding dimension D=8\nV, D = len(words), 8\n\n# skip-gram pairs within window 2\n# Generate (center, context) skip-gram training pairs within window radius 2\npairs = []\nfor d in corpus:\n    ts = d.split()\n    # Enumerate center token i and context neighbors j within +/-2\n    for i, t in enumerate(ts):\n        for j in range(max(0, i-2), min(len(ts), i+3)):\n            # Exclude self-pairs when recording skip-gram co-occurrences\n            if j != i:\n                pairs.append((idx[t], idx[ts[j]]))\n\n# Define Skip-Gram Negative Sampling model with separate input/output embeddings\nclass SG(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Allocate input center embeddings and output context embeddings\n        self.in_e  = nn.Embedding(V, D)\n        self.out_e = nn.Embedding(V, D)\n    def forward(self, c, o, neg):\n        # Lookup center/context vectors and compute positive pair log-sigmoid\n        v, u = self.in_e(c), self.out_e(o)\n        pos = nn.functional.logsigmoid((v * u).sum(-1))\n        nv = self.out_e(neg)\n        # Compute negative-sample log-sigmoid penalty and return mean SGNS loss\n        neg_l = nn.functional.logsigmoid(-(v.unsqueeze(1) * nv).sum(-1)).sum(1)\n        return -(pos + neg_l).mean()\n\n# Instantiate SG model, Adam optimizer, and uniform negative sampling table\nmodel = SG()\nopt = torch.optim.Adam(model.parameters(), lr=0.05)\nK = 3\n# Prepare index tensor for negative sampling and loop 300 epochs\nnoise = torch.tensor([idx[w] for w in words], dtype=torch.long)\nfor epoch in range(300):\n    cs, os_, ns = [], [], []\n    # Sample 40 center-context pairs plus K=3 random negative words per pair\n    for c, o in random.sample(pairs, 40):\n        cs.append(c); os_.append(o)\n        ns.append(noise[torch.randint(0, V, (K,))])\n    # Evaluate SGNS loss, backpropagate gradients, and step Adam\n    loss = model(torch.tensor(cs), torch.tensor(os_), torch.stack(ns))\n    opt.zero_grad(); loss.backward(); opt.step()\n\n# L2-normalize learned input embeddings and query cosine nearest neighbors\nE = model.in_e.weight.detach()\nEn = E / E.norm(dim=1, keepdim=True)\ndef neigh(w, k=3):\n    # Compute cosine similarity against all vocab words and take top-k\n    s = En @ En[idx[w]]\n    top = torch.topk(s, k+1).indices[1:]\n    return [(words[i], round(float(s[i]), 2)) for i in top]\n# Print nearest neighbors learned via gradient descent for sample query words\nprint(\"skip-gram neighbors (trained with gradient descent, not SVD):\")\nfor w in ['cat', 'gpu', 'python']:\n    print(f\"  {w:>6} -> {neigh(w)}\")",
          "lang": "python",
          "label": "tiny skip-gram, trained live",
          "out": "skip-gram neighbors (trained with gradient descent, not SVD):\n     cat -> [('purr', 0.89), ('pet', 0.75), ('kitten', 0.69)]\n     gpu -> [('deep', 0.72), ('code', 0.67), ('cuda', 0.63)]\n  python -> [('code', 0.74), ('cuda', 0.72), ('gradient', 0.68)]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Static vs contextual — the fork that led to transformers"
        },
        {
          "table": {
            "head": [
              "Family",
              "One vector per word?",
              "Handles polysemy",
              "OOV",
              "Era"
            ],
            "rows": [
              [
                "Count (PPMI+SVD)",
                "yes",
                "no",
                "UNK",
                "pre-2013"
              ],
              [
                "Word2Vec / GloVe",
                "yes",
                "no",
                "UNK",
                "2013-2018"
              ],
              [
                "FastText",
                "yes (char-n-gram sum)",
                "no",
                "YES — composes unseen words",
                "2016-"
              ],
              [
                "Contextual (BERT, GPT)",
                "NO — vector per OCCURRENCE",
                "yes",
                "subwords",
                "2018-"
              ]
            ],
            "cap": "\"bank\" in \"river bank\" vs \"bank account\": static embeddings give both occurrences the SAME vector — the limitation that motivated BERT (transformers:5)."
          }
        },
        {
          "code": "# the polysemy failure, demonstrated\nimport torch, torch.nn as nn, random\nrandom.seed(1); torch.manual_seed(1)\n\n# Create a corpus mixing two senses of 'bank' (river vs financial)\ncorpus = [\n    \"bank of the river was muddy\",\n    \"we sat by the river bank\",\n    # Include financial sense sentences alongside river-bank sentences\n    \"money in the bank is safe\",\n    \"bank loan and interest rates\",\n    # Include bank-loan and river-flow sentences to mix both senses\n    \"the river flows past the bank\",\n    \"he deposited cash at the bank\",\n]\n# Build vocabulary and extract +/-2 skip-gram training pairs\ntoks = [w for d in corpus for w in d.split()]\nwords = sorted(set(toks)); idx = {w: i for i, w in enumerate(words)}\nV, D = len(words), 8\n# Collect all (center, context) pairs within +/-2 word window\npairs = []\nfor d in corpus:\n    ts = d.split()\n    # Loop over token positions and record non-self context neighbors\n    for i, t in enumerate(ts):\n        for j in range(max(0, i-2), min(len(ts), i+3)):\n            if j != i: pairs.append((idx[t], idx[ts[j]]))\n\n# Initialize separate input/output embedding tables and Adam optimizer\nin_e, out_e = nn.Embedding(V, D), nn.Embedding(V, D)\nopt = torch.optim.Adam(list(in_e.parameters()) + list(out_e.parameters()), lr=0.05)\nnoise = torch.tensor(list(range(V)))\n# Train 400 steps of negative-sampling skip-gram on mixed senses\nfor epoch in range(400):\n    cs, os_, ns = [], [], []\n    for c, o in random.sample(pairs, 30):\n        # Draw K=3 negative context IDs and compute center/context embeddings\n        cs.append(c); os_.append(o); ns.append(noise[torch.randint(0, V, (3,))])\n    v, u = in_e(torch.tensor(cs)), out_e(torch.tensor(os_))\n    nv = out_e(torch.stack(ns))\n    # Compute SGNS loss and apply Adam parameter update\n    loss = -(nn.functional.logsigmoid((v*u).sum(-1))\n             + nn.functional.logsigmoid(-(v.unsqueeze(1)*nv).sum(-1)).sum(1)).mean()\n    opt.zero_grad(); loss.backward(); opt.step()\n\n# Normalize embeddings and rank nearest neighbors to 'bank'\nE = in_e.weight.detach(); En = E / E.norm(dim=1, keepdim=True)\nsims = En @ En[idx['bank']]\nranked = torch.argsort(-sims)[1:6]\n# Print top-5 neighbors showing river and money terms blended in one vector\nprint(\"'bank' nearest neighbors after training on mixed corpus:\")\nfor i in ranked:\n    print(f\"   {words[i]:<8} {float(sims[i]):.2f}\")\n# Note static word vectors collapse polysemy without contextual encoding\nprint()\nprint(\"BOTH senses averaged into ONE vector — river-ness and money-ness blended.\")\nprint(\"static embeddings cannot separate them; contextual models (transformers:5) can.\")",
          "lang": "python",
          "label": "the polysemy blend, shown numerically",
          "out": "'bank' nearest neighbors after training on mixed corpus:\n   money    0.86\n   flows    0.61\n   sat      0.49\n   interest 0.48\n   cash     0.47\n\nBOTH senses averaged into ONE vector — river-ness and money-ness blended.\nstatic embeddings cannot separate them; contextual models (transformers:5) can."
        },
        {
          "iq": [
            {
              "q": "Explain the distributional hypothesis and its strongest counterexample.",
              "a": "Hypothesis: words occurring in similar contexts have similar meanings — meaning is inferable from usage statistics alone. Counterexamples: antonyms (\"hot\"/\"cold\") share almost all contexts (temperature, weather, adjectival position) and land CLOSE together; function-word clouds make contentless words similar. The hypothesis captures topical/associative similarity, not semantic opposition — embeddings encode \"related\", not \"synonymous\", and production systems must remember the difference."
            },
            {
              "q": "Why negative sampling instead of softmax over the full vocabulary?",
              "a": "Full softmax costs O(V) per example — V=100k makes every training step a 100k-way classification over a 300-dim output. Negative sampling converts it to K≈5 cheap binary decisions: \"is this (center, context) pair real or corrupted?\" — same log-quality at ~V/K less compute, with the added benefit of pushing negative pairs APART explicitly (sharper geometry). Hierarchical softmax was the alternative; negative sampling won on simplicity and GPU fit."
            },
            {
              "q": "PPMI+SVD vs skip-gram — when does each win?",
              "a": "Count+PPMI+SVD: deterministic, no hyperparameter-sensitive SGD, exact global statistics — wins on small corpora, reproducibility, and when you want to inspect the factorization; but O(V²) memory in the naive form and a fixed window. Skip-gram: streams pairs, scales to billions of tokens, weighs contexts asymmetrically, easy to extend — wins at scale. On small data the two give comparable neighbors; the classical pipeline is also the cleanest way to UNDERSTAND what skip-gram approximates."
            },
            {
              "q": "King − man + woman ≈ queen — what makes analogies work, and when do they break?",
              "a": "Linear structure: frequent relation pairs (gender, tense, capital-of) occupy consistent DIRECTIONS in the trained space, so vector arithmetic lands near the right neighbor. Breaks: (1) it is frequency-biased — works for common relations, fails on rare ones; (2) only SOME dimensions encode the relation — arithmetic smears unrelated components; (3) evaluation-by-cosine-excluding-the-answer is fragile; (4) it reflects corpus stereotypes (bias amplification — \"doctor\"−\"man\"+\"woman\" behaviors depend entirely on training data). Treat as a diagnostic, not a capability promise."
            },
            {
              "q": "You need embeddings for a domain with constant new words (crypto tickers, product SKUs). Word2Vec, fastText, or contextual?",
              "a": "FastText first: char-n-gram composition gives UNSEEN words vectors from their subpieces (\"SHIB2025\" borrows from \"SHIB\", digits patterns) — zero retraining for new surface forms. Word2Vec alone UNKs them. Contextual models handle new words via subword tokens too, but need fine-tuning to give useful task-specific vectors — heavier. Practical stack: fastText for the embedding layer, plus a normalizer mapping ticker variants to canonical forms."
            }
          ]
        },
        {
          "hw": [
            "Scale the PPMI+SVD pipeline: window 2 vs 5 on the toy corpus — which window separates the two topic clusters better (inspect neighbor lists)? Then add 6 more docs of a third topic (sports) and verify SVD dim=4 still separates all three clusters.",
            "Train the tiny skip-gram for D = 2, 4, 8, 16 and log neighbor quality (do the top-3 neighbors stay in-topic?). Where does this corpus saturate? Connect to why real Word2Vec uses 100-300 dims on billions of tokens.",
            "Implement the analogy arithmetic on your trained vectors: king − man + woman ≈ ?, paris − france + italy ≈ ? (add royalty/capitals docs first so the structure exists). Report cosine of the expected answer and of the runner-ups.",
            "Build the polysemy experiment properly: train TWO embeddings, one on river-bank docs only, one on money-bank docs only, then compare their \"bank\" vectors with the mixed-corpus vector via cosine. Quantify the blend: is the mixed vector closer to the midpoint of the two sense vectors?"
          ]
        }
      ],
      "check": [
        "A static word lookup sees bank in two sentences. Does it produce different vectors for the two senses by itself?",
        "No",
        "Yes",
        "A static table associates one vector with a token. Contextual encoders mix neighbouring words into representations.",
        1
      ],
      "quiz": [
        "Word Embeddings",
        [
          "A minimal pair changes one meaningful detail to isolate a model behaviour.",
          "Word embeddings map words to learned numeric vectors that reflect patterns of use.",
          "Text classification assigns one or more predefined labels to a text."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "1": "Call np.set_printoptions and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "4": "Evaluate ['cat dog puppy kitten pet', 'dog puppy bark fetch', 'cat kitte… before assigning corpus. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Evaluate the arguments to sorted and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to len and call it before binding V. Check the returned type. A function that mutates in place may return None.",
          "17": "Build idx by iterating over enumerate(words). Follow one retained item through each filter and into the output.",
          "18": "Evaluate 2 before assigning W. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "21": "Evaluate the arguments to np.zeros and call it before binding C. Check the returned type. A function that mutates in place may return None.",
          "22": "Bind d to each item of corpus. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "33": "Evaluate the arguments to C.sum and call it before binding tot. Check the returned type. A function that mutates in place may return None.",
          "34": "Compute C.sum(1, keepdims=True) @ C.sum(0, keepdims=True) and tot before applying Div. Track units or tensor dimensions, then write the result beside marg.",
          "38": "Evaluate the arguments to np.where and call it before binding PPMI. Check the returned type. A function that mutates in place may return None.",
          "42": "Evaluate the arguments to np.linalg.svd and call it before binding (U, s, Vt). Check the returned type. A function that mutates in place may return None.",
          "43": "Compute U[:, :4] and s[:4] before applying Mult. Track units or tensor dimensions, then write the result beside E.",
          "44": "Compute E and np.linalg.norm(E, axis=1, keepdims=True) + 1e-09 before applying Div. Track units or tensor dimensions, then write the result beside En.",
          "55": "Bind w to each item of ['cat', 'gpu']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Evaluate the arguments to d.split and call it before binding toks. Check the returned type. A function that mutates in place may return None.",
          "25": "Bind (i, t) to each item of enumerate(toks). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "37": "Evaluate the arguments to np.log and call it before binding PMI. Check the returned type. A function that mutates in place may return None.",
          "48": "Compute En and En[idx[w]] before applying MatMult. Track units or tensor dimensions, then write the result beside sims.",
          "49": "Evaluate -1 before assigning sims[idx[w]]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "51": "Evaluate np.argsort(-sims)[:k] before assigning top. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "52": "Return [(words[i], round(float(sims[i]), 2)) for i in top] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "56": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Bind j to each item of range(max(0, i - W), min(len(toks), i + W + 1)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "27": "Enter this branch only if j != i is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "29": "Update C[idx[t], idx[toks[j]]] using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Text Classification",
      "definition": "Text classification assigns one or more predefined labels to a text.",
      "mins": 25,
      "tags": [
        "text classification",
        "baseline",
        "embedding bag",
        "class imbalance",
        "thresholds"
      ],
      "blocks": [
        {
          "p": "Text classification is the workhorse of applied NLP: spam filters, ticket routing, content moderation, intent detection. The engineering pattern never changes — <b>baseline first, neural second, measure everything</b>. You will build both on the same data and see how close a 20-line logistic regression gets to a neural net, and where the neural net actually earns its keep."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The pipeline, anatomized"
        },
        {
          "fig": {
            "t": "text → label, four stages",
            "cap": "Every classifier — from Naive Bayes 1998 to BERT 2025 — is this pipeline. The model box changes; the discipline around it does not.",
            "svg": "<svg viewBox=\"0 0 880 220\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar4\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"80\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"105\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">raw text</text><text x=\"105\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">tickets · reviews · emails</text><rect x=\"240\" y=\"80\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"315\" y=\"106\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">clean + tokenize</text><text x=\"315\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">nlp:0 / nlp:1</text><rect x=\"450\" y=\"80\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"525\" y=\"106\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">vectorize</text><text x=\"525\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">tf-idf or embeddings</text><rect x=\"660\" y=\"80\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"745\" y=\"106\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">model → label</text><text x=\"745\" y=\"124\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">LogReg … transformer</text><line x1=\"180\" y1=\"110\" x2=\"235\" y2=\"110\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ar4)\"/><line x1=\"390\" y1=\"110\" x2=\"445\" y2=\"110\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ar4)\"/><line x1=\"600\" y1=\"110\" x2=\"655\" y2=\"110\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ar4)\"/><text x=\"440\" y=\"185\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">train on labeled examples → predict on new text → measure per class (evaluation:5)</text></svg>"
          }
        },
        {
          "h": "Baseline: TF-IDF + logistic regression, 12 lines"
        },
        {
          "code": "from sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import make_pipeline\n\n# Define 12 labeled support-ticket training examples across 4 intents\ntrain = [\n    (\"my account is locked out\", \"account\"),\n    (\"cannot reset my password\", \"account\"),\n    # Include login/bug examples across account and crash classes\n    (\"login keeps failing\", \"account\"),\n    (\"the app crashes on startup\", \"bug\"),\n    (\"app freezes when I upload\", \"bug\"),\n    # Include billing refund and invoice examples\n    (\"error 500 on every request\", \"bug\"),\n    (\"how do I upgrade my plan\", \"billing\"),\n    (\"refund for double charge\", \"billing\"),\n    # Finish billing and how-to documentation training sentences\n    (\"invoice amount looks wrong\", \"billing\"),\n    (\"how to export my data\", \"howto\"),\n    # Include API documentation and user guide training phrases\n    (\"where are the docs for API\", \"howto\"),\n    (\"is there a user guide\", \"howto\"),\n]\n# Define 4 paraphrased held-out test tickets across the 4 classes\ntest = [\n    (\"locked out again after password change\", \"account\"),\n    (\"upload makes the app freeze\", \"bug\"),\n    # Add billing and documentation test examples\n    (\"please refund my last invoice\", \"billing\"),\n    (\"looking for API documentation\", \"howto\"),\n]\n\n# Build unigram+bigram TF-IDF + LogisticRegression baseline pipeline\nmodel = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(max_iter=1000))\nmodel.fit([t for t, _ in train], [l for _, l in train])\npred = model.predict([t for t, _ in test])\n# Compute test accuracy and print per-ticket gold vs predicted labels\nacc = sum(p == g for p, (_, g) in zip(pred, test)) / len(test)\nprint(f\"test accuracy: {acc:.0%}\")\nfor (t, gold), p in zip(test, pred):\n    # Format per-example accuracy status line\n    print(f\"  [{'OK' if p == gold else 'WRONG'}] {t:<40} -> {p}\")",
          "lang": "python",
          "label": "the 12-line baseline you must always build first",
          "out": "test accuracy: 100%\n  [OK] locked out again after password change   -> account\n  [OK] upload makes the app freeze              -> bug\n  [OK] please refund my last invoice            -> billing\n  [OK] looking for API documentation            -> howto"
        },
        {
          "p": "Four labeled examples per class and the baseline is already perfect on toy data — which is exactly why you build it FIRST: it sets the bar every fancy model must beat, catches data leaks early, and often embarrasses the transformer on small clean datasets. The interesting engineering starts when the data is messy, imbalanced, and 10× bigger."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The neural version: EmbeddingBag → linear"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\n\n# Reuse the 12 support-ticket training examples across 4 intent classes\ntrain = [\n    (\"my account is locked out\", \"account\"), (\"cannot reset my password\", \"account\"),\n    (\"login keeps failing\", \"account\"), (\"the app crashes on startup\", \"bug\"),\n    # Include bug and billing examples\n    (\"app freezes when I upload\", \"bug\"), (\"error 500 on every request\", \"bug\"),\n    (\"how do I upgrade my plan\", \"billing\"), (\"refund for double charge\", \"billing\"),\n    (\"invoice amount looks wrong\", \"billing\"), (\"how to export my data\", \"howto\"),\n    # Include how-to examples and define ordered class label list\n    (\"where are the docs for API\", \"howto\"), (\"is there a user guide\", \"howto\"),\n]\nlabels = [\"account\", \"bug\", \"billing\", \"howto\"]\n# Separate raw sentences and convert string labels to integer indices\ntrain_s = [t for t, _ in train]; train_y = [labels.index(l) for _, l in train]\n\nvocab = {\"<PAD>\": 0}\n# Populate word-to-ID dictionary from lowercased training tokens\nfor s in train_s:\n    for w in s.lower().split():\n        vocab.setdefault(w, len(vocab))\n\n# Encode a text string into a 1D tensor of vocabulary IDs\ndef enc(s):\n    ids = [vocab.get(w, 0) for w in s.lower().split()]\n    return torch.tensor(ids if ids else [0])\n\n# Mean-pool token embeddings with nn.EmbeddingBag and classify via Linear head\nclass Clf(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Use EmbeddingBag(mode='mean') for variable-length bag-of-embeddings\n        self.emb = nn.EmbeddingBag(len(vocab), 16, mode=\"mean\")\n        self.out = nn.Linear(16, len(labels))\n    def forward(self, ids):\n        # Add batch dimension before mean pooling and projecting to 4 logits\n        return self.out(self.emb(ids.unsqueeze(0)))\n\n# Train per-example for 300 epochs using Adam and cross-entropy loss\ntorch.manual_seed(0)\nmodel = Clf()\nopt = torch.optim.Adam(model.parameters(), lr=0.01)\n# Iterate 300 passes over the 12 training tickets\nfor epoch in range(300):\n    for s, y in zip(train_s, train_y):\n        loss = F.cross_entropy(model(enc(s)), torch.tensor([y]))\n        # Zero grads, backpropagate CE loss, and update EmbeddingBag + head\n        opt.zero_grad(); loss.backward(); opt.step()\n\n# Evaluate trained EmbeddingBag classifier on the 4 held-out test tickets\nfor t, gold in [(\"locked out again after password change\", \"account\"),\n                (\"upload makes the app freeze\", \"bug\"),\n                (\"please refund my last invoice\", \"billing\"),\n                # Check final test ticket under torch.no_grad()\n                (\"looking for API documentation\", \"howto\")]:\n    with torch.no_grad():\n        probs = F.softmax(model(enc(t)), dim=1)[0]\n    # Take argmax predicted class and print confidence alongside gold label\n    top = int(probs.argmax())\n    print(f\"{t:<40} -> {labels[top]:<8} p={probs[top]:.2f}  (gold: {gold})\")",
          "lang": "python",
          "label": "same task, neural route — EmbeddingBag mean pooling",
          "out": "locked out again after password change   -> account  p=0.99  (gold: account)\nupload makes the app freeze              -> bug      p=0.99  (gold: bug)\nplease refund my last invoice            -> billing  p=0.96  (gold: billing)\nlooking for API documentation            -> howto    p=0.80  (gold: howto)"
        },
        {
          "p": "EmbeddingBag mean-pools word vectors into one document vector — the neural cousin of averaging TF-IDF. On 12 examples both models nail it. The neural model's real advantage appears at scale: dense features generalize to unseen word combinations (\"invoice\" + \"refund\" were never seen together as a bigram, yet both map near \"billing\" in embedding space — a TF-IDF bigram model is blind to that pairing)."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Imbalance, thresholds, and honest metrics"
        },
        {
          "p": "Real classes are never balanced: 2% of tickets are fraud, 40% are password resets. Accuracy lies; <b>per-class F1 and threshold tuning</b> are the truth. The demo below builds an imbalanced binary task and sweeps the decision threshold — watch the trade-off move."
        },
        {
          "code": "import numpy as np\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\nrng = np.random.default_rng(0)\n# OVERLAP BY DESIGN: both classes draw from the SAME vocabulary -- only the\n# word weights differ (spammy words boosted in fraud). Exactly how real spam works.\n# Define shared 14-word vocabulary with class-specific word sampling weights\nV = ['urgent', 'verify', 'account', 'click', 'link', 'free', 'prize',\n     'meeting', 'notes', 'agenda', 'draft', 'review', 'lunch', 'team']\nfraud_w = np.array([0.30, 0.25, 0.20, 0.20, 0.15, 0.15, 0.20,\n                    # Complete fraud vs normal class word distributions\n                    0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01])\nnorm_w  = np.array([0.03, 0.02, 0.10, 0.10, 0.10, 0.05, 0.01,\n                    0.25, 0.25, 0.20, 0.20, 0.20, 0.15, 0.15])\n\n# Sample 6-word documents from the specified class word probabilities\ndef make_doc(bias):\n    return ' '.join(rng.choice(V, size=6, p=bias / bias.sum()))\n\n# Generate 1,000 documents at 6% fraud prevalence and shuffle order\ndocs, y = [], []\nfor _ in range(60):  docs.append(make_doc(fraud_w)); y.append(1)\nfor _ in range(940): docs.append(make_doc(norm_w));  y.append(0)\n# Permute documents and labels consistently\nperm = rng.permutation(len(docs)); docs = [docs[i] for i in perm]; y = [y[i] for i in perm]\n\n# Fit balanced-weight LogisticRegression on TF-IDF features to get fraud probs\nvec = TfidfVectorizer()\nXv = vec.fit_transform(docs)\nclf = LogisticRegression(max_iter=1000, class_weight=\"balanced\").fit(Xv, y)\n# Extract predicted positive-class probabilities\nprob = clf.predict_proba(Xv)[:, 1]\n\n# Sweep decision thresholds from 0.2 to 0.8 and compute F1, precision, recall\nprint(f\"{'thr':>5} | {'F1(fraud)':>9} | {'prec':>6} | {'recall':>6} | {'fp (of 940)':>10}\")\nrows = []\nfor thr in [0.2, 0.35, 0.5, 0.65, 0.8]:\n    # Convert probabilities to binary predictions at current threshold\n    pred = (prob >= thr).astype(int)\n    tp = int(((pred == 1) & (np.array(y) == 1)).sum())\n    fp = int(((pred == 1) & (np.array(y) == 0)).sum())\n    # Count false negatives and compute precision, recall, and F1\n    fn = int(((pred == 0) & (np.array(y) == 1)).sum())\n    prec = tp / (tp + fp) if tp + fp else 0\n    rec  = tp / (tp + fn) if tp + fn else 0\n    # Compute harmonic-mean F1 and print formatted threshold metrics row\n    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0\n    rows.append((thr, f1, prec, rec, fp))\n    print(f\"{thr:>5} | {f1:>9.2f} | {prec:>6.2f} | {rec:>6.2f} | {fp:>10}\")\n# Select F1-optimal threshold and explain cost-driven threshold tuning\nbest = max(rows, key=lambda r: r[1])\nprint()\n# Print winning threshold and explain FP vs FN cost selection\nprint(f\"default 0.5 is NOT sacred -- here {best[0]} maximizes F1 ({best[1]:.2f})\")\nprint(\"production picks the threshold from the COST of fp vs fn, not from habit\")",
          "lang": "python",
          "label": "threshold sweep on an imbalanced task (6% positive)",
          "out": "  thr | F1(fraud) |   prec | recall | fp (of 940)\n  0.2 |      0.56 |   0.39 |   1.00 |         93\n 0.35 |      0.72 |   0.56 |   1.00 |         47\n  0.5 |      0.84 |   0.74 |   0.97 |         20\n 0.65 |      0.88 |   0.83 |   0.95 |         12\n  0.8 |      0.92 |   0.93 |   0.92 |          4\n\ndefault 0.5 is NOT sacred -- here 0.8 maximizes F1 (0.92)\nproduction picks the threshold from the COST of fp vs fn, not from habit"
        },
        {
          "table": {
            "head": [
              "Data size",
              "First choice",
              "Then",
              "Why"
            ],
            "rows": [
              [
                "< 100 labels",
                "TF-IDF + LogReg",
                "add ngrams, class weights",
                "neural nets starve; linear models shine"
              ],
              [
                "100–10k",
                "EmbeddingBag / fastText",
                "freeze + linear head",
                "dense features generalize"
              ],
              [
                "10k–1M",
                "fine-tuned transformer",
                "distill for serving",
                "context wins; cost manageable"
              ],
              [
                "> 1M",
                "fine-tune → distill → quantize",
                "two-stage routing",
                "latency/cost now dominate design"
              ]
            ],
            "cap": "The escalation ladder from evaluation-driven practice — never skip rungs because a paper did."
          }
        },
        {
          "iq": [
            {
              "q": "Why does the tiny linear baseline sometimes BEAT a fine-tuned transformer?",
              "a": "When the signal is lexical and abundant (keyword-heavy spam, routing keywords), TF-IDF features capture it perfectly and the transformer's extra capacity just overfits noise or tokenizes away the signal (numbers, codes). Linear models also train on ANY data size in seconds with deterministic results. The transformer wins where meaning is contextual, lexical overlap is misleading, or cross-lingual/multi-domain robustness matters. Baseline first is a discipline, not a formality."
            },
            {
              "q": "Your classifier has 99% accuracy but 0% recall on the fraud class. What happened?",
              "a": "Class imbalance + a model that learned to always predict majority: 99% accuracy = the 1% fraud class is entirely missed. Diagnose with per-class precision/recall (never aggregate accuracy), then fix: class_weight=\"balanced\" or focal loss, oversample/undersample, threshold tuning on the positive class, and evaluate with PR-AUC (meaningless ROC-AUC on extreme imbalance flatters bad models). Also verify labels — 1% positives often means labeling bugs."
            },
            {
              "q": "EmbeddingBag vs LSTM vs transformer for classification — what does each add?",
              "a": "EmbeddingBag: mean-pool — order-blind, O(T), trivially fast; great when word presence decides. LSTM/RNN: adds order and recency — wins when word SEQUENCE matters (\"not good\" vs \"good\"), at sequential-compute cost (rnn:1-4). Transformer: adds attention — arbitrary long-range dependencies, best context understanding, at O(T²) cost and heavier serving. The ladder costs 10× per rung; climb only when the metric demands it."
            },
            {
              "q": "How do you choose the decision threshold for a production classifier?",
              "a": "From cost, not habit: estimate the business cost of a false positive (reviewing a legit ticket: minutes of agent time) vs false negative (missed fraud: dollars lost), draw the threshold-precision/recall curve on held-out data, and pick the operating point minimizing expected cost. Then: pin it in config (versioned!), monitor the score distribution for drift, and re-tune when priors shift. The threshold is a product decision, not a model artifact."
            },
            {
              "q": "Multi-class (4 classes) vs multi-label (tags) — what changes architecturally and in metrics?",
              "a": "Multi-class: softmax over classes, one label per text, accuracy/F1-macro. Multi-label: sigmoid per label (independent), texts carry MANY tags, metrics become per-label F1 + micro/macro averages and subset accuracy is usually meaningless. Losses differ (CE vs BCE), thresholding happens PER LABEL, and negative sampling of label combinations matters at scale. Converting a multi-class head to multi-label changes the geometry — do it at design time, not as an afterthought."
            }
          ]
        },
        {
          "hw": [
            "Extend the ticket classifier to 8 classes with ~6 examples each and compare TF-IDF+LogReg vs EmbeddingBag on a held-out set you write (16 samples). Report per-class F1 for both; name the class where the neural model wins and explain why in one sentence.",
            "Build a 3-class imbalance experiment (10%/30%/60%) and produce the full threshold×class F1 table. Which threshold would you ship for a moderation system where missing a violation costs 100× a false flag?",
            "Implement a multi-label version: tickets tagged with BOTH \"bug\" and \"billing\" exist. Swap the head to BCEWithLogitsLoss, build 6 such examples, and write the per-label threshold logic. Report per-label F1 on a 4-sample eval set.",
            "Write a 200-word model-choice memo for a team with 800 labeled support tickets, 12 classes, and a 50ms latency budget — commit to one architecture, justify with the ladder table, and name the experiment that would change your mind."
          ]
        },
        {
          "h": "Measure text classification on held-out posts"
        },
        {
          "p": "Use a fixed training vocabulary and a held-out collection. The example uses the real 20 Newsgroups train and test partitions. Restrict to two categories for CPU practice and strip metadata that can reveal the answer. The first call downloads data. Inspect near-duplicates across splits before interpreting performance."
        },
        {
          "code": "# Load 20newsgroups sci.space vs rec.autos binary benchmark without headers/quotes\nfrom sklearn.datasets import fetch_20newsgroups\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n# Import scikit-learn pipeline and classification_report metrics\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.metrics import classification_report\ndef load(part):\n    # Fetch subset stripped of headers, footers, and quotes to prevent leakage\n    return fetch_20newsgroups(subset=part, categories=[\"sci.space\",\"rec.autos\"],\n                              remove=(\"headers\",\"footers\",\"quotes\"))\ntrain, test = load(\"train\"), load(\"test\")\n# Build TF-IDF (min_df=2, 1-2 grams) + LogisticRegression baseline\nmodel = make_pipeline(TfidfVectorizer(min_df=2,ngram_range=(1,2)), LogisticRegression())\nmodel.fit(train.data, train.target)\npred = model.predict(test.data)\n# Print precision/recall/F1 report and inspect first 5 misclassified indices\nprint(classification_report(test.target,pred,target_names=test.target_names))\nprint(\"first misses\", [i for i,y in enumerate(test.target) if pred[i]!=y][:5])",
          "label": "Measure text classification on held-out posts",
          "lang": "python",
          "verify": "optional"
        },
        {
          "task": "Why remove quoted replies?",
          "solution": "They can repeat text from a different partition and inflate apparent generalization. Compare word and character features on validation before scoring a new test."
        }
      ],
      "check": [
        "Several near-duplicate reviews come from the same template. How can you test generalization to fresh templates?",
        "Split by template family",
        "Randomly split copies",
        "Train-test duplicates reward memorization. Group related texts before building the vocabulary.",
        0
      ],
      "quiz": [
        "A test document contains an exact quotation of a training post. What should you investigate?",
        [
          "Duplicate content and grouping across splits.",
          "Whether macro F1 rounds to two decimals.",
          "Whether vocabulary size can be increased on test."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "5": "Evaluate [('my account is locked out', 'account'), ('cannot reset my pas… before assigning train. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate [('locked out again after password change', 'account'), ('uploa… before assigning test. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "33": "Evaluate the arguments to make_pipeline and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "34": "Call model.fit and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Evaluate the arguments to model.predict and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "37": "Compute sum((p == g for p, (_, g) in zip(pred, test))) and len(test) before applying Div. Track units or tensor dimensions, then write the result beside acc.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Bind ((t, gold), p) to each item of zip(test, pred). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "41": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Named Entity Recognition",
      "definition": "Named entity recognition locates text spans and labels their type, such as organization or location.",
      "mins": 14,
      "tags": [
        "named entity recognition",
        "BIO tagging",
        "sequence labeling",
        "entity F1",
        "spans"
      ],
      "blocks": [
        {
          "p": "Named Entity Recognition finds and classifies spans: people, organizations, places, dates, money. It is a <b>token-level classification</b> task — every token gets a tag, and entities are reconstructed from tag sequences. The subtle part is not the model; it is the <b>span accounting</b>: BIO tags, boundary correctness, and entity-level metrics that punish half-right answers."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The BIO scheme — how spans become tags"
        },
        {
          "table": {
            "head": [
              "Tag",
              "Meaning",
              "Example (token → tag)"
            ],
            "rows": [
              [
                "B-X",
                "Begins an entity of type X",
                "\"Apple\" → B-COMPANY"
              ],
              [
                "I-X",
                "Inside/continues entity X",
                "\"Inc\" → I-COMPANY"
              ],
              [
                "O",
                "Outside any entity",
                "\"announced\" → O"
              ],
              [
                "B-X after B-X",
                "two adjacent entities",
                "\"New York\" \"City\" vs \"New York City\""
              ]
            ],
            "cap": "BIO (with variants BIOES adding End/Single) is the contract between your tokenizer, your model and your metric — break it and every downstream count lies."
          }
        },
        {
          "code": "# Pair 9 tokens with BIO entity tags (PER, ORG, LOC, DATE)\ntokens  = [\"Angela\", \"Merkel\", \"visited\", \"Microsoft\", \"in\", \"Redmond\", \"on\", \"March\", \"3rd\"]\ntags    = [\"B-PER\", \"I-PER\", \"O\", \"B-ORG\", \"O\", \"B-LOC\", \"O\", \"B-DATE\", \"I-DATE\"]\n\n# Print token-to-BIO tag alignment table\nprint(f\"{'token':>10} -> tag\")\nfor t, g in zip(tokens, tags):\n    print(f\"{t:>10} -> {g}\")\n\n# decode BIO back to entity spans\n# State-machine decoder merging B- and matching I- tags into typed spans\nspans, cur, ctype = [], [], None\nfor i, (t, g) in enumerate(zip(tokens, tags)):\n    if g.startswith('B-'):\n        # Flush previous entity when a new B- tag begins\n        if cur: spans.append((ctype, ' '.join(cur)))\n        cur, ctype = [t], g[2:]\n    elif g.startswith('I-') and cur and ctype == g[2:]:\n        # Append continuation token on matching I- tag or flush on 'O'\n        cur.append(t)\n    else:\n        # Flush current entity on 'O' or tag boundary mismatch\n        if cur: spans.append((ctype, ' '.join(cur)))\n        cur, ctype = [], None\n# Flush any trailing entity span and print extracted (type, text) tuples\nif cur: spans.append((ctype, ' '.join(cur)))\nprint()\nprint(\"decoded entities:\", spans)",
          "lang": "python",
          "label": "BIO tagging and span decoding",
          "out": "     token -> tag\n    Angela -> B-PER\n    Merkel -> I-PER\n   visited -> O\n Microsoft -> B-ORG\n        in -> O\n   Redmond -> B-LOC\n        on -> O\n     March -> B-DATE\n       3rd -> I-DATE\n\ndecoded entities: [('PER', 'Angela Merkel'), ('ORG', 'Microsoft'), ('LOC', 'Redmond'), ('DATE', 'March 3rd')]"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "A real tagger without a neural net: gazetteers + features"
        },
        {
          "code": "import re\n\n# Define title prefixes, small ORG/LOC gazetteers, month names, and date regexes\nTITLE = {'dr', 'mr', 'ms', 'prof'}\nGAZ = {\n    'ORG':  {'microsoft', 'google', 'apple', 'amazon', 'openai'},\n    # Include LOC gazetteer, month names, and day/year regex patterns\n    'LOC':  {'redmond', 'seattle', 'california', 'india', 'berlin'},\n}\nMONTHS = {'march', 'april', 'june', 'july'}\n# Compile day-of-month and 4-digit year regular expressions\nDAY_RX  = re.compile(r'\\d{1,2}(st|nd|rd|th)?$')\nYEAR_RX = re.compile(r'\\d{4}$')\n\n# Rule-based BIO tagger scanning left to right with 1-token lookahead\ndef tag(tokens):\n    tags, i = [], 0\n    while i < len(tokens):\n        # Normalize current and lookahead tokens by stripping trailing punctuation\n        w = tokens[i].lower().rstrip('.,!?')\n        nxt = tokens[i+1].lower().rstrip('.,!?') if i + 1 < len(tokens) else ''\n        if w in TITLE and nxt and tokens[i+1][0].isupper():\n            tags += ['B-PER', 'I-PER']; i += 2        # consume title + name\n        # Match single-token organization and location names from gazetteer sets\n        elif w in GAZ['ORG']:\n            tags.append('B-ORG'); i += 1\n        elif w in GAZ['LOC']:\n            # Emit B-LOC or check month+day / 4-digit year date patterns\n            tags.append('B-LOC'); i += 1\n        elif w in MONTHS and nxt and DAY_RX.match(nxt):\n            tags += ['B-DATE', 'I-DATE']; i += 2      # consume month + day\n        elif YEAR_RX.match(w):\n            # Emit B-DATE for years, B-PER for mid-sentence capitalized tokens, else 'O'\n            tags.append('B-DATE'); i += 1\n        elif tokens[i][0].isupper() and i > 0:\n            tags.append('B-PER'); i += 1              # naive capitalized fallback\n        else:\n            # Emit outside tag 'O' and return full BIO tag list\n            tags.append('O'); i += 1\n    return tags\n\n# Run rule tagger on 4 sentences showing multi-word name failure ('Tim Cook')\nsents = [\n    \"Dr. Smith visited Microsoft in Redmond in 2024\".split(),\n    \"Google opened an office in Berlin\".split(),\n    # Include 'Tim Cook' and date examples to expose rule-tagger brittleness\n    \"Tim Cook joined Apple in 2020\".split(),           # two first names -> the wart\n    \"the report arrived on March 3rd\".split(),\n]\n# Tag each sentence and print token/BIO-tag pairs\nfor s in sents:\n    t = tag(s)\n    # Display word/tag alignment for each test sentence\n    print(' '.join(f\"{w}/{g}\" for w, g in zip(s, t)))\n    print()",
          "lang": "python",
          "label": "rule + gazetteer tagger — fast, explainable, brittle",
          "out": "Dr./B-PER Smith/I-PER visited/O Microsoft/B-ORG in/O Redmond/B-LOC in/O 2024/B-DATE\n\nGoogle/B-ORG opened/O an/O office/O in/O Berlin/B-LOC\n\nTim/O Cook/B-PER joined/O Apple/B-ORG in/O 2020/B-DATE\n\nthe/O report/O arrived/O on/O March/B-DATE 3rd/I-DATE"
        },
        {
          "p": "Notice the wart: \"Tim Cook\" produced TWO B-PER tags — the fallback has no way to know \"Cook\" continues the entity, so decoding yields two one-word entities instead of one. Gazetteer+rule taggers are lightning-fast and perfectly explainable, which is why they still front many production stacks — but every rule you add fights every other rule. That brittleness is the argument for learned models."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Entity-level F1 — the metric that punishes half-right answers"
        },
        {
          "p": "Token accuracy is a trap: tagging 9 of 10 tokens of \"New York Times Company\" right still yields ZERO correct entities. The honest metric extracts spans from both systems and matches them <b>exactly</b> — type AND boundaries."
        },
        {
          "code": "# Decode BIO tag sequence into a set of exact (entity_type, span_text) tuples\ndef decode(tokens, tags):\n    spans, cur, ctype = [], [], None\n    for t, g in zip(tokens, tags):\n        # Start new entity span on B- prefix after flushing any open span\n        if g.startswith('B-'):\n            if cur: spans.append((ctype, ' '.join(cur)))\n            cur, ctype = [t], g[2:]\n        # Continue matching I- span or flush on 'O'/mismatched tag\n        elif g.startswith('I-') and cur and ctype == g[2:]:\n            cur.append(t)\n        # Flush open entity span on 'O' or non-matching I- tag\n        else:\n            if cur: spans.append((ctype, ' '.join(cur)))\n            # Reset active span state and flush trailing entity at sequence end\n            cur, ctype = [], None\n    if cur: spans.append((ctype, ' '.join(cur)))\n    return set(spans)\n\n# Compute strict entity-level precision, recall, and F1 over exact span matches\ndef entity_prf(gold_spans, pred_spans):\n    tp = len(gold_spans & pred_spans)\n    prec = tp / len(pred_spans) if pred_spans else 0.0\n    # Compute recall and harmonic-mean F1 over exact entity span sets\n    rec  = tp / len(gold_spans) if gold_spans else 0.0\n    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0\n    return prec, rec, f1\n\n# Define ground-truth sentence and BIO tags for 'New York Times', 'Q4', 'March'\ngold_tokens = [\"New\", \"York\", \"Times\", \"beat\", \"Q4\", \"estimates\", \"in\", \"March\"]\ngold_tags   = [\"B-ORG\", \"I-ORG\", \"I-ORG\", \"O\", \"B-DATE\", \"O\", \"O\", \"B-DATE\"]\n\n# Test 3 error modes: wrong type, truncated boundary, and missed entity\npred_variants = {\n    \"perfect\":                [\"B-ORG\", \"I-ORG\", \"I-ORG\", \"O\", \"B-DATE\", \"O\", \"O\", \"B-DATE\"],\n    \"wrong type (DATE->ORG)\": [\"B-ORG\", \"I-ORG\", \"I-ORG\", \"O\", \"B-ORG\",  \"O\", \"O\", \"B-DATE\"],\n    # Include truncated boundary and dropped entity variants\n    \"boundary cut short\":     [\"B-ORG\", \"I-ORG\", \"O\",     \"O\", \"B-DATE\", \"O\", \"O\", \"B-DATE\"],\n    \"missed one entity\":      [\"B-ORG\", \"I-ORG\", \"I-ORG\", \"O\", \"B-DATE\", \"O\", \"O\", \"O\"],\n}\n# Decode gold spans and evaluate entity P/R/F1 across all prediction variants\ngold = decode(gold_tokens, gold_tags)\nprint(f\"{'variant':<26} {'P':>5} {'R':>5} {'F1':>6}\")\nfor name, tags in pred_variants.items():\n    # Compute and print per-variant entity P/R/F1 metrics\n    p, r, f = entity_prf(gold, decode(gold_tokens, tags))\n    print(f\"{name:<26} {p:>5.2f} {r:>5.2f} {f:>6.2f}\")\n# Explain why a single boundary slip collapses entity-level F1\nprint()\nprint(\"boundary slip on ONE token of three -> F1 collapses. exact spans, exact types.\")",
          "lang": "python",
          "label": "why token accuracy lies and entity F1 does not",
          "out": "variant                        P     R     F1\nperfect                     1.00  1.00   1.00\nwrong type (DATE->ORG)      0.67  0.67   0.67\nboundary cut short          0.67  0.67   0.67\nmissed one entity           1.00  0.67   0.80\n\nboundary slip on ONE token of three -> F1 collapses. exact spans, exact types."
        },
        {
          "note": {
            "t": "info",
            "title": "The production pattern: rules for recall, model for precision",
            "text": "Real NER stacks run a gazetteer/regex pre-pass (cheap, high-recall) and a learned model (contextual, precise), then merge with precedence rules. Add an entity-linking step when the type is not enough (which \"Apple\"?). And log every disagreement between the two systems — those are your highest-value labeling candidates."
          }
        },
        {
          "iq": [
            {
              "q": "BIO vs BIOES — when do the extra tags pay off?",
              "a": "BIOES distinguishes Single-token entities (S-) and Ends (E-), disambiguating adjacent entities: \"New York City Council\" as one ORG vs \"New York\" LOC + \"City Council\" ORG is ambiguous in BIO (I-I-I-I) but explicit in BIOES. It pays off with (1) many adjacent/single-token entities (names, tickers), (2) strict span metrics, (3) models with limited context windows. For long entities in running prose, plain BIO is simpler and nearly as good — the metric discipline matters more than the tag alphabet."
            },
            {
              "q": "Why is token accuracy the wrong metric for NER?",
              "a": "Entity extraction is a span task: a 5-token entity with 4 correct tags produces NO correct entity, yet scores 80% token accuracy. Dominated by O tokens (usually 80%+ of text), token accuracy rewards tagging the background, not the entities. Entity-level micro P/R/F1 with exact type+boundary matching (CoNLL-style) is the standard; report per-type F1 too, since DATE performance says nothing about PERSON performance."
            },
            {
              "q": "Your NER model fails on entity types that were rare in training. Three fixes, ranked.",
              "a": "1) Targeted data: mine unlabeled text for the rare types with high-precision rules/gazetteers, human-verify — the cheapest real fix. 2) Gazetteer/hybrid inference: add a dictionary layer for known instances of the rare type at inference. 3) Transfer: start from a pretrained NER checkpoint (or a multilingual transformer) rather than training from scratch. Not first: more epochs — rare-class failure is a data problem, not an optimization problem."
            },
            {
              "q": "How do tokenizer mismatches corrupt NER evaluation?",
              "a": "If gold labels were marked on whitespace tokens but the model runs subword tokenization, predictions must be re-aligned to gold tokens (first-subword pooling) — mis-alignment manufactures phantom boundary errors. The classic bug: evaluating after strip/decode with punctuation reattached, so \"Redmond,\" (with comma) never matches gold \"Redmond\". Rule: ONE canonical tokenizer contract from labeling through serving; alignment tests in CI; entity-level comparison only after re-decoding to identical token streams."
            },
            {
              "q": "When are gazetteers BETTER than a learned model, honestly?",
              "a": "Closed vocabularies with canonical names: product SKUs, internal service names, drug codes, country lists — the model can't out-learn a complete registry, and the gazetteer updates instantly when the registry changes (no retraining). Also low-latency/high-volume pre-filtering and explainability requirements (\"why did you tag this?\"). The failure mode is open vocabularies and context (\"Apple\" the company vs fruit) — that is learned models' territory. Hybrid or die."
            }
          ]
        },
        {
          "hw": [
            "Fix the Dr. Smith bug: restructure tag() so the title rule consumes the following name token, then verify \"Dr. Smith visited\" yields exactly one PER span. Add 3 new test sentences (two-part names, \"St. Mary's\" LOC) and print decoded spans for each.",
            "Implement a per-type entity report: run entity_prf per type over a 6-sentence hand-labeled eval set with your tagger. Which type is weakest and what data would fix it? Write the answer as a 3-sentence comment in code.",
            "Extend decode() to BIOES, add a validator that REJECTS illegal sequences (I- without preceding B-/I-, E- without B-), and demonstrate the rejection on two malformed tag sequences. Explain why validators belong at inference boundaries, not just training.",
            "Build the hybrid: run gazetteer tagger + a majority-context fallback (\"capitalized mid-sentence → PER unless preceded by AT/IN + type hints\"), evaluate both and the merged stack on your eval set. Report the three F1s — did merging help precision, recall, or both?"
          ]
        }
      ],
      "check": [
        "Under strict BIO2 tagging, can I-ORG legally start a sequence?",
        "No",
        "Yes",
        "The first token of an organization must start with B-ORG. Subsequent contiguous tokens may use I-ORG.",
        0
      ],
      "quiz": [
        "Named Entity Recognition",
        [
          "Sentiment analysis estimates expressed attitude, often toward a specific target.",
          "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
          "Named entity recognition locates text spans and labels their type, such as organization or location."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 2,
        "guide": {
          "1": "Evaluate ['Angela', 'Merkel', 'visited', 'Microsoft', 'in', 'Redmond', '… before assigning tokens. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate ['B-PER', 'I-PER', 'O', 'B-ORG', 'O', 'B-LOC', 'O', 'B-DATE', '… before assigning tags. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Bind (t, g) to each item of zip(tokens, tags). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "11": "Evaluate ([], [], None) before assigning (spans, cur, ctype). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Bind (i, (t, g)) to each item of enumerate(zip(tokens, tags)). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "25": "Call spans.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "26": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "27": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Enter this branch only if g.startswith('B-') is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "15": "Call spans.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "16": "Evaluate ([t], g[2:]) before assigning (cur, ctype). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "17": "Enter this branch only if g.startswith('I-') and cur and (ctype == g[2:]) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "19": "Call cur.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "22": "Call spans.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "23": "Evaluate ([], None) before assigning (cur, ctype). Record its type and locate the first subsequent read. What shape or range does that read require?"
        }
      }
    },
    {
      "title": "Sentiment Analysis",
      "definition": "Sentiment analysis estimates expressed attitude, often toward a specific target.",
      "mins": 14,
      "tags": [
        "sentiment analysis",
        "lexicon",
        "negation",
        "aspect-based",
        "vader"
      ],
      "blocks": [
        {
          "p": "Sentiment analysis reads opinion: is this review positive, negative, mixed? It LOOKS like a solved classification task — and lexicon+rules are shockingly competitive — until negation (\"not bad\" is positive!), sarcasm (\"great, another Monday\"), and aspect splitting (\"great food, awful service\") arrive. This topic builds the two production approaches and shows exactly where each shatters."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Route 1: lexicon scoring with negation windows"
        },
        {
          "code": "import re\n\n# Define signed sentiment lexicon, negation cues, and multiplicative intensifiers\nLEX = {\n    'love': 3, 'great': 3, 'excellent': 4, 'good': 2, 'nice': 2, 'happy': 2,\n    'bad': -2, 'terrible': -4, 'awful': -4, 'worst': -4, 'slow': -1, 'hate': -3,\n    # Include negative lexicon entries, negators, and intensifier multipliers\n    'disappointing': -2, 'broke': -2, 'wait': -1,\n}\n# Configure negator words and intensifier multipliers\nNEGATORS = {'not', 'no', 'never', 'hardly', 'barely'}\nINTENSIFIERS = {'very': 1.5, 'really': 1.4, 'extremely': 1.8, 'so': 1.3}\n\n# Normalize contractions ('n't' -> ' not') and scan words with negation/boost state\ndef score(text):\n    total, hits = 0.0, []\n    words = re.findall(r\"[a-z]+\", text.lower().replace(\"n't\", \" not\"))\n    # Initialize 3-word negation countdown and intensifier multiplier\n    negate = 0\n    boost = 1.0\n    for w in words:\n        # Activate 3-word negation window on negators and accumulate intensifiers\n        if w in NEGATORS:\n            negate = 3          # negation window: flip next 3 words\n            continue\n        if w in INTENSIFIERS:\n            # Multiply boost factor for intensifier words and advance\n            boost *= INTENSIFIERS[w]\n            continue\n        if w in LEX:\n            # Compute lexicon score and flip+damp by 0.8 under active negation\n            v = LEX[w] * boost\n            if negate > 0:\n                v = -v * 0.8    # flip + damp (double negatives get subtle)\n                negate -= 1\n            # Accumulate score, record hit tag, and reset intensifier after consuming a word\n            total += v\n            hits.append(f\"{w}:{v:+.1f}\")\n            # Reset intensifier boost and handle non-lexicon words\n            boost = 1.0\n        else:\n            boost = max(boost, 1.0)\n        # Decay remaining negation window on non-lexicon tokens\n        if negate > 0 and w not in LEX:\n            negate -= 1\n    return total, hits\n\n# Evaluate 5 sample reviews covering negation, double negatives, and intensifiers\nreviews = [\n    \"The camera is great and battery life is excellent\",\n    \"Terrible battery, screen broke in a week\",\n    # Include 'Not bad', 'never had a problem', and 'so slow' test cases\n    \"Not bad at all — actually very good\",\n    \"I never had a problem with this phone\",\n    # Finish sample review list before running lexicon scorer\n    \"Really disappointing update, app is so slow now\",\n]\n# Score each review, threshold into POS/NEG/MIX, and print contributing hits\nfor r in reviews:\n    s, h = score(r)\n    label = 'POS' if s > 0.5 else ('NEG' if s < -0.5 else 'MIX/NEU')\n    # Print predicted polarity, total score, and matching lexicon hits\n    print(f\"{label:<8} {s:+.1f}  {h}\")\n    print(f\"         {r}\\n\")",
          "lang": "python",
          "label": "lexicon + negation window + intensifiers",
          "out": "POS      +7.0  ['great:+3.0', 'excellent:+4.0']\n         The camera is great and battery life is excellent\n\nNEG      -6.0  ['terrible:-4.0', 'broke:-2.0']\n         Terrible battery, screen broke in a week\n\nPOS      +4.6  ['bad:+1.6', 'good:+3.0']\n         Not bad at all — actually very good\n\nMIX/NEU  +0.0  []\n         I never had a problem with this phone\n\nNEG      -4.1  ['disappointing:-2.8', 'slow:-1.3']\n         Really disappointing update, app is so slow now"
        },
        {
          "p": "Watch the third review: \"Not bad\" → <code>bad</code> flipped to −2.0·0.8, then \"very good\" boosted to +3.0 — net positive, correctly. The fourth is the flip side: \"never had a problem\" is clearly positive, yet no lexicon word fires — empty hits, total 0.0, a silent miss. Lexicons are transparent and fast — and fragile in exactly these invisible ways: negation-by-absence, domain vocabulary, irony. Every lexicon deployment needs a coverage monitor (what fraction of texts score zero?)."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Route 2: a learned model — and where lexicons fail"
        },
        {
          "code": "import re\nimport torch, torch.nn as nn, torch.nn.functional as F\n\n# lexicon scorer inlined (same as block above — blocks run standalone)\n# Inline sentiment lexicon words and polarity weights\nLEX = {\n    'love': 3, 'great': 3, 'excellent': 4, 'good': 2, 'nice': 2, 'happy': 2,\n    'bad': -2, 'terrible': -4, 'awful': -4, 'worst': -4, 'slow': -1, 'hate': -3,\n    # Include negative terms, negation cues, and intensifier multipliers\n    'disappointing': -2, 'broke': -2, 'wait': -1,\n}\n# Configure negators and intensifier multipliers inline\nNEGATORS = {'not', 'no', 'never', 'hardly', 'barely'}\nINTENSIFIERS = {'very': 1.5, 'really': 1.4, 'extremely': 1.8, 'so': 1.3}\n\n# Implement window-based negation and intensifier lexicon scorer\ndef score(text):\n    total, hits = 0.0, []\n    words = re.findall(r\"[a-z]+\", text.lower().replace(\"n't\", \" not\"))\n    # Initialize negation window and intensifier multiplier\n    negate = 0\n    boost = 1.0\n    for w in words:\n        # Set 3-word negation window or accumulate intensifier multiplier\n        if w in NEGATORS:\n            negate = 3          # negation window: flip next 3 words\n            continue\n        # Multiply intensifier boost and check lexicon membership\n        if w in INTENSIFIERS:\n            boost *= INTENSIFIERS[w]\n            continue\n        # Apply boost and negated damping to matching lexicon entries\n        if w in LEX:\n            v = LEX[w] * boost\n            if negate > 0:\n                v = -v * 0.8    # flip + damp (double negatives get subtle)\n                # Decrement negation countdown and append scored hit\n                negate -= 1\n            total += v\n            hits.append(f\"{w}:{v:+.1f}\")\n            # Reset boost after lexicon hit and decay negation on neutral words\n            boost = 1.0\n        else:\n            # Decay active negation window across neutral tokens\n            boost = max(boost, 1.0)\n        if negate > 0 and w not in LEX:\n            negate -= 1\n    # Return cumulative sentiment score and matched word breakdown\n    return total, hits\n\n# tiny training set: strongly lexicon-correlated toy reviews\n# Create 12 strongly polarized toy reviews for neural bag-of-embeddings training\ntrain = [\n    (\"love this phone great camera\", 1), (\"excellent battery life happy\", 1),\n    (\"great value very happy\", 1), (\"good screen nice price\", 1),\n    # Include remaining positive and negative training reviews\n    (\"excellent excellent love it\", 1), (\"nice camera good battery\", 1),\n    (\"terrible battery broke quickly\", 0), (\"worst purchase awful screen\", 0),\n    (\"bad quality hate the app\", 0), (\"slow and disappointing\", 0),\n    # Finish negative training examples and build word vocabulary\n    (\"terrible support worst experience\", 0), (\"broke in a week bad\", 0),\n]\nlabels = ['NEG', 'POS']\n# Populate vocabulary mapping from training review words\nvocab = {'<PAD>': 0}\nfor s, _ in train:\n    # Register every unique whitespace token into vocabulary\n    for w in s.split():\n        vocab.setdefault(w, len(vocab))\n\n# Encode review text into tensor of word indices\ndef enc(s):\n    ids = [vocab.get(w, 0) for w in s.split()]\n    return torch.tensor(ids if ids else [0])\n\n# Train mean-pooled Embedding + Linear classifier for 500 epochs with Adam\ntorch.manual_seed(0)\nemb, out = nn.Embedding(len(vocab), 12), nn.Linear(12, 2)\nopt = torch.optim.Adam(list(emb.parameters()) + list(out.parameters()), lr=0.02)\n# Run 500 passes over training reviews\nfor epoch in range(500):\n    for s, y in train:\n        v = emb(enc(s)).mean(0, keepdim=True)\n        # Compute cross-entropy loss, zero grads, backprop, and step Adam\n        loss = F.cross_entropy(out(v), torch.tensor([y]))\n        opt.zero_grad(); loss.backward(); opt.step()\n\n# Evaluate trained neural classifier probabilities without autograd\ndef model_score(s):\n    with torch.no_grad():\n        return F.softmax(out(emb(enc(s)).mean(0, keepdim=True)), dim=1)[0]\n\n# Test hard cases: negation, mixed aspects, and sarcasm against lexicon baseline\ntests = [\n    (\"not bad actually pretty good\", \"lexicon fails (no lexicon words post-flip); model?\"),\n    # Include mixed-aspect and sarcasm test sentences\n    (\"great service but awful wait time\", \"mixed — aspect split\"),\n    (\"what a great surprise, NOT\", \"sarcasm\"),\n]\n# Compare lexicon sum vs learned P(pos) on each diagnostic sentence\nfor s, note in tests:\n    p = model_score(s)\n    lex, _ = score(s)\n    # Print sentence, lexicon score, neural probability, and failure note\n    print(f\"{s!r}\")\n    print(f\"  lexicon: {lex:+.1f} | model: P(pos)={p[1]:.2f} -> {labels[int(p.argmax())]}   ({note})\\n\")",
          "lang": "python",
          "label": "learned sentiment vs lexicon on the hard cases",
          "out": "'not bad actually pretty good'\n  lexicon: +3.6 | model: P(pos)=0.40 -> NEG   (lexicon fails (no lexicon words post-flip); model?)\n\n'great service but awful wait time'\n  lexicon: -2.0 | model: P(pos)=0.51 -> POS   (mixed — aspect split)\n\n'what a great surprise, NOT'\n  lexicon: +3.0 | model: P(pos)=0.95 -> POS   (sarcasm)"
        },
        {
          "p": "Sobering result: the tiny learned model misses ALL THREE hard cases — \"not bad\" flips negative (it learned bad≈negative from the training set), the mixed review is a coin flip, and sarcasm scores ~0.9 positive — because it learned from 12 lexicon-correlated examples. Scale genuinely fixes \"not bad\" (real models see millions of negation patterns); mixed reviews need clause-level or aspect-based scoring; and <b>nothing fixes sarcasm cheaply</b> — it needs context, world knowledge, or multimodal cues. Knowing WHERE your approach breaks is more valuable than another point of accuracy."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Beyond binary: aspect-based sentiment"
        },
        {
          "table": {
            "head": [
              "Approach",
              "Handles negation",
              "Mixed opinions",
              "Sarcasm",
              "Cost"
            ],
            "rows": [
              [
                "Lexicon + rules (VADER-style)",
                "by construction (windows)",
                "averaged — loses detail",
                "no",
                "near zero"
              ],
              [
                "Fine-tuned transformer",
                "learned, robust",
                "single score (usually)",
                "rarely",
                "train + serve"
              ],
              [
                "Aspect-based (ABSA)",
                "per aspect",
                "YES — food:pos, service:neg",
                "no",
                "highest"
              ],
              [
                "LLM prompting (L5)",
                "robust",
                "structured output, yes",
                "mostly",
                "per-call"
              ]
            ],
            "cap": "Pick per requirement: dashboards want one number; product teams want per-aspect scores (\"battery complaints up 3× this month\")."
          }
        },
        {
          "code": "import re\n\n# aspect-based scoring: split the review, score per aspect\n# (lexicon scorer inlined — blocks run standalone)\n# Inline sentiment lexicon, negators, and intensifiers for standalone execution\nLEX = {\n    'love': 3, 'great': 3, 'excellent': 4, 'good': 2, 'nice': 2, 'happy': 2,\n    'bad': -2, 'terrible': -4, 'awful': -4, 'worst': -4, 'slow': -1, 'hate': -3,\n    # Include negative sentiment words, negators, and intensifiers\n    'disappointing': -2, 'broke': -2, 'wait': -1,\n}\n# Define inline negators and intensifiers\nNEGATORS = {'not', 'no', 'never', 'hardly', 'barely'}\nINTENSIFIERS = {'very': 1.5, 'really': 1.4, 'extremely': 1.8, 'so': 1.3}\n\n# Define word-level lexicon scorer with 3-word negation window\ndef score(text):\n    total, hits = 0.0, []\n    words = re.findall(r\"[a-z]+\", text.lower().replace(\"n't\", \" not\"))\n    # Initialize 3-word negation window and intensifier multiplier\n    negate = 0\n    boost = 1.0\n    for w in words:\n        # Set negation window on negator words and scale intensifier boost\n        if w in NEGATORS:\n            negate = 3          # negation window: flip next 3 words\n            continue\n        # Apply intensifier multiplier and inspect lexicon hits\n        if w in INTENSIFIERS:\n            boost *= INTENSIFIERS[w]\n            continue\n        # Apply boost and negated sign flip on lexicon matches\n        if w in LEX:\n            v = LEX[w] * boost\n            if negate > 0:\n                v = -v * 0.8    # flip + damp (double negatives get subtle)\n                # Decrement negation counter and record scored lexicon hit\n                negate -= 1\n            total += v\n            hits.append(f\"{w}:{v:+.1f}\")\n            # Reset boost after lexicon match and decay negation on neutral words\n            boost = 1.0\n        else:\n            # Decay negation window on non-lexicon words\n            boost = max(boost, 1.0)\n        if negate > 0 and w not in LEX:\n            negate -= 1\n    # Return total clause score and contributing lexicon hits\n    return total, hits\n\n\n# Map aspect keywords (battery, camera, service) to clause-level scoring\nASPECT_LEX = {\n    'battery': ['battery', 'charge', 'charging'],\n    'camera':  ['camera', 'photo', 'lens'],\n    # Include service aspect keywords and define clause-splitting scorer\n    'service': ['support', 'service', 'wait'],\n}\ndef aspect_scores(text):\n    # Split review on clause boundaries ('.', ';', 'but') and score matching clauses\n    sents = text.lower().replace(';', '.').replace(' but ', '. ').split('.')\n    result = {}\n    for aspect, keys in ASPECT_LEX.items():\n        # Filter clauses per aspect and aggregate lexicon scores\n        parts = [s for s in sents if any(k in s for k in keys)]\n        result[aspect] = round(sum(score(s)[0] for s in parts), 1) if parts else None\n    return result\n\n# Score a mixed multi-aspect review and render per-aspect +/- polarity bars\nreview = \"Great camera and love the photos. Battery is terrible, needs charging daily. Support was awful, waited days.\"\nprint(\"review:\", review)\nprint()\n# Loop over per-aspect scores and print ASCII polarity bar\nfor aspect, s in aspect_scores(review).items():\n    bar = ('+' * int(s)) if s and s > 0 else ('-' * int(-s)) if s else '?'\n    print(f\"  {aspect:<8} {str(s):>5}  {bar}\")\n# Explain why aspect aggregation preserves signal lost by a single mean score\nprint()\nprint(\"one overall score would smear these into a single near-zero value — useless for the camera team.\")",
          "lang": "python",
          "label": "aspect-based sentiment in 20 lines",
          "out": "review: Great camera and love the photos. Battery is terrible, needs charging daily. Support was awful, waited days.\n\n  battery   -4.0  ----\n  camera     6.0  ++++++\n  service   -4.0  ----\n\none overall score would smear these into a single near-zero value — useless for the camera team."
        },
        {
          "iq": [
            {
              "q": "Why does \"not bad\" break naive lexicon scoring, and how do VADER-style systems handle it?",
              "a": "Naive scoring sums word valences independently: bad=−2, and \"not\" is invisible → negative verdict on a positive phrase. VADER-style fixes: a negation window flipping (and usually damping ~0.95) valences within the next few tokens, plus special-case constructions (\"not bad\" as an idiom approaching +0.5·good). Beyond a window, composition breaks down again (\"no good reason to like it\" needs parsing, not windows) — which is where learned models take over."
            },
            {
              "q": "Where does the learned model in this topic demonstrably fail, and what would genuinely fix it?",
              "a": "Failed on the mixed review (averaged opposing clauses into one vector) and sarcasm (\"great... NOT\"). Real fixes: (1) scale + diverse data — millions of examples teach \"not X\" composition statistically; (2) sequence models/transformers that keep clause structure (attention can weigh clauses separately); (3) aspect-based decomposition — score per clause/aspect then aggregate; (4) sarcasm: multimodal or conversational context, or explicit sarcastic-pattern corpora — no off-the-shelf fix is reliable."
            },
            {
              "q": "Your sentiment dashboard shows ratings dropping but support tickets are flat. Diagnose.",
              "a": "First suspect the DATA pipeline, not the model: (1) distribution shift — a new product/region flooding the corpus with vocabulary the model handles poorly (drift check on score distribution + UNK/lexicon-coverage rate); (2) a mix shift toward a channel with different style (tweets vs reviews); (3) aspect mix — overall score down because MORE negative-aspect reviews arrived even if each is milder; (4) feedback loops — score-driven sorting shows the model more extreme text. Compare per-aspect and per-source breakdowns before touching the model."
            },
            {
              "q": "When is the lexicon approach the RIGHT production choice?",
              "a": "When you need explainability (every score traceable to words — compliance/legal contexts love this), zero training infrastructure, instant vocabulary updates (add 5 product words today, they count today), and deterministic behavior for tests. Also as a high-recall pre-filter or fallback for languages/classes your model under-covers. It fails on composition, irony, domain shifts — so wrap it with confidence checks and route uncertain texts to the model (or humans)."
            },
            {
              "q": "Explain aspect-based sentiment analysis (ABSA) as a pipeline you could build this week.",
              "a": "Three stages: (1) aspect extraction — match known aspects via synonyms, or extract noun phrases (spaCy/regex); (2) clause splitting — segment text so each aspect's opinion lives in its own clause (punctuation + conjunctions: \"but\", \"however\"); (3) per-clause scoring — lexicon or classifier applied to the clause, then aggregate per aspect (mean, with negation handling). Reporting becomes per-aspect time series. This week's version: the demo above + a clause splitter + trend aggregation — before reaching for transformers."
            }
          ]
        },
        {
          "hw": [
            "Extend score() with contrast conjunctions (\"but\" resets the running score into two halves, reported separately) and test on \"great phone but terrible battery\" + 3 variants. Does the two-half output change the label vs a single sum?",
            "Build a 40-review toy corpus with per-aspect ground truth (camera/battery/service each ±), run aspect_scores(), and compute per-aspect accuracy. Which aspect confuses the scorer most and why?",
            "Train the learned model on 24 reviews including 6 sarcastic ones you write, then evaluate on 4 held-out sarcastic reviews. Report accuracy — did in-domain sarcasm examples help? What does that imply about \"just add data\" fixes?",
            "Write a 150-word ADR (architecture decision record): customer feedback mining for a phone retailer — lexicon vs fine-tuned model vs ABSA pipeline. Commit to one, cite two failure modes you accept, and define the metric you will monitor."
          ]
        }
      ],
      "check": [
        "The sentence “Great, another crash” fools a positive-word rule. What evaluation slice would expose this?",
        "Sarcasm and irony",
        "Only longer documents",
        "Surface polarity can conflict with intent. Include annotated contrast examples and report slice errors.",
        0
      ],
      "quiz": [
        "Sentiment Analysis",
        [
          "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
          "Sentiment analysis estimates expressed attitude, often toward a specific target.",
          "An NLP pipeline links annotation rules, data splits, text processing, modelling and evaluation."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 10,
        "guide": {
          "3": "Evaluate {'love': 3, 'great': 3, 'excellent': 4, 'good': 2, 'nice': 2, '… before assigning LEX. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate {'not', 'no', 'never', 'hardly', 'barely'} before assigning NEGATORS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "11": "Evaluate {'very': 1.5, 'really': 1.4, 'extremely': 1.8, 'so': 1.3} before assigning INTENSIFIERS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "48": "Evaluate ['The camera is great and battery life is excellent', 'Terrible… before assigning reviews. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "58": "Bind r to each item of reviews. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Evaluate (0.0, []) before assigning (total, hits). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Evaluate the arguments to re.findall and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate 0 before assigning negate. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate 1.0 before assigning boost. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Bind w to each item of words. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "45": "Return (total, hits) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "59": "Evaluate the arguments to score and call it before binding (s, h). Check the returned type. A function that mutates in place may return None.",
          "60": "Evaluate 'POS' if s > 0.5 else 'NEG' if s < -0.5 else 'MIX/NEU' before assigning label. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "62": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "63": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Enter this branch only if w in NEGATORS is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "25": "Enter this branch only if w in INTENSIFIERS is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "29": "Enter this branch only if w in LEX is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "43": "Enter this branch only if negate > 0 and w not in LEX is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "23": "Evaluate 3 before assigning negate. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "27": "Update boost using INTENSIFIERS[w]. Compare before and after. Mutable objects may also change through another reference.",
          "31": "Compute LEX[w] and boost before applying Mult. Track units or tensor dimensions, then write the result beside v.",
          "32": "Enter this branch only if negate > 0 is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "36": "Update total using v. Compare before and after. Mutable objects may also change through another reference.",
          "37": "Call hits.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "39": "Evaluate 1.0 before assigning boost. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "41": "Evaluate the arguments to max and call it before binding boost. Check the returned type. A function that mutates in place may return None.",
          "44": "Update negate using 1. Compare before and after. Mutable objects may also change through another reference.",
          "33": "Compute -v and 0.8 before applying Mult. Track units or tensor dimensions, then write the result beside v.",
          "34": "Update negate using 1. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "NLP Project Flow",
      "definition": "An NLP pipeline links annotation rules, data splits, text processing, modelling and evaluation.",
      "mins": 16,
      "tags": [
        "nlp project flow",
        "error analysis",
        "baseline",
        "deployment",
        "drift"
      ],
      "blocks": [
        {
          "p": "This topic assembles everything into the flow every real NLP project follows: <b>define → collect → baseline → error-analyze → iterate → deploy → monitor</b>. The model is maybe 20% of the effort; the other 80% is data discipline, error analysis, and the unglamorous loop of reading your own misclassifications. We will run the entire loop on one toy task, fast."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The lifecycle, compressed"
        },
        {
          "steps": [
            "DEFINE: the task as a measurable question (\"route tickets into 4 queues, ≥90% macro-F1, <50ms\") — not \"use NLP\"",
            "COLLECT + LABEL: mine real examples, write a labeling guide, label 200-500, measure inter-annotator agreement",
            "BASELINE: majority class, then keyword rules, then TF-IDF+LogReg — each sets a bar to beat",
            "ERROR ANALYSIS: read 30 misclassified examples by hand, sort errors into buckets, count them",
            "ITERATE: fix the biggest bucket (more data? features? cleaning?) — ONE change per iteration",
            "DEPLOY: wrap as API with versioned model + preprocessing, shadow-test, roll out gradually",
            "MONITOR: score distributions, per-class metrics on sampled labels, drift alarms, feedback loops"
          ]
        },
        {
          "h": "Run the loop: baseline → errors → fix"
        },
        {
          "code": "# Import regex/random and scikit-learn TF-IDF, LogReg, and evaluation metrics\nimport re, random\nfrom sklearn.feature_extraction.text import TfidfVectorizer\n# Import LogisticRegression and evaluation metrics\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import confusion_matrix, classification_report\n\nrandom.seed(0)\n# imbalanced, slightly messy toy corpus: 4 support-ticket classes\n# Define 4-class support ticket templates across account, bug, billing, howto\ntemplates = {\n    'account': [\"can't access my account\", \"password reset not working\", \"locked out of login\",\n                \"2fa codes not arriving\", \"login fails after update\"],\n    # Add bug-report and billing-refund template phrases\n    'bug':     [\"app crashes when opening\", \"white screen on launch\", \"upload fails with error\",\n                \"api returns 500\", \"export button broken\"],\n    'billing': [\"refund my subscription\", \"charged twice this month\", \"invoice is incorrect\",\n                # Add remaining billing and how-to documentation templates\n                \"upgrade pricing question\", \"cancel and refund plan\"],\n    'howto':   [\"how do I export data\", \"where is the api documentation\", \"set up 2fa guide\",\n                # Include remaining how-to templates before synthetic expansion\n                \"how to change email\", \"guide for team accounts\"],\n}\n# Expand templates with random punctuation/urgency noise and shuffle\ndocs, labels = [], []\nfor lab, ts in templates.items():\n    # Loop over each template and generate 6 noisy variants\n    for t in ts:\n        for variant in range(6):\n            # Append random noise suffix and record ticket text with intent label\n            noise = random.choice(['', ' !!!', ' please help', ' asap', '??'])\n            docs.append(t + noise)\n            labels.append(lab)\n# Shuffle synthetic dataset and perform an 80/20 train/test split\nperm = list(range(len(docs))); random.shuffle(perm)\ndocs = [docs[i] for i in perm]; labels = [labels[i] for i in perm]\nsplit = int(0.8 * len(docs))\n\n# Fit 1-2 gram TF-IDF + LogisticRegression baseline and print per-class metrics\nvec = TfidfVectorizer(ngram_range=(1, 2))\nXtr = vec.fit_transform(docs[:split]); Xte = vec.transform(docs[split:])\nclf = LogisticRegression(max_iter=1000).fit(Xtr, labels[:split])\n# Generate test predictions and print classification report\npred = clf.predict(Xte)\nprint(\"baseline classification report (test):\")\n# Display per-class precision, recall, and F1 scores\nprint(classification_report(labels[split:], pred, digits=2))\nprint(\"confusion matrix (rows = truth):\")\n# Compute and print labeled confusion matrix across all 4 intent classes\norder = sorted(set(labels))\ncm = confusion_matrix(labels[split:], pred, labels=order)\nprint(\"        \" + \" \".join(f\"{c:>8}\" for c in order))\n# Print confusion matrix rows aligned by class name\nfor name, row in zip(order, cm):\n    print(f\"{name:>8} \" + \" \".join(f\"{v:>8}\" for v in row))",
          "lang": "python",
          "label": "step 1-3: baseline with honest per-class numbers",
          "out": "baseline classification report (test):\n              precision    recall  f1-score   support\n\n     account       1.00      1.00      1.00         8\n     billing       1.00      1.00      1.00         6\n         bug       1.00      1.00      1.00         4\n       howto       1.00      1.00      1.00         6\n\n    accuracy                           1.00        24\n   macro avg       1.00      1.00      1.00        24\nweighted avg       1.00      1.00      1.00        24\n\nconfusion matrix (rows = truth):\n         account  billing      bug    howto\n account        8        0        0        0\n billing        0        6        0        0\n     bug        0        0        4        0\n   howto        0        0        0        6"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Error analysis on a HARDER split — where the real work lives"
        },
        {
          "code": "# make the task genuinely hard: overlapping vocabulary + OOV test terms\n# (baseline retrained inline — blocks run standalone)\nimport re, random\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\nrandom.seed(0)\n# Recreate the 4-class support ticket templates inline for standalone execution\ntemplates = {\n    'account': [\"can't access my account\", \"password reset not working\", \"locked out of login\",\n                \"2fa codes not arriving\", \"login fails after update\"],\n    # Include bug and billing support templates\n    'bug':     [\"app crashes when opening\", \"white screen on launch\", \"upload fails with error\",\n                \"api returns 500\", \"export button broken\"],\n    'billing': [\"refund my subscription\", \"charged twice this month\", \"invoice is incorrect\",\n                # Include remaining billing and how-to templates\n                \"upgrade pricing question\", \"cancel and refund plan\"],\n    'howto':   [\"how do I export data\", \"where is the api documentation\", \"set up 2fa guide\",\n                # Finish how-to templates before generating noisy variants\n                \"how to change email\", \"guide for team accounts\"],\n}\n# Synthesize noisy variants, shuffle, and split 80/20 train/test\ndocs, labels = [], []\nfor lab, ts in templates.items():\n    # Create 6 noisy ticket variants per template\n    for t in ts:\n        for variant in range(6):\n            # Inject synthetic urgency/punctuation noise into each variant\n            noise = random.choice(['', ' !!!', ' please help', ' asap', '??'])\n            docs.append(t + noise)\n            labels.append(lab)\n# Shuffle tickets and train baseline TF-IDF + LogisticRegression\nperm = list(range(len(docs))); random.shuffle(perm)\ndocs = [docs[i] for i in perm]; labels = [labels[i] for i in perm]\nsplit = int(0.8 * len(docs))\n# Vectorize training split with 1-2 gram TF-IDF and fit LogisticRegression\nvec = TfidfVectorizer(ngram_range=(1, 2))\nXtr = vec.fit_transform(docs[:split])\nclf = LogisticRegression(max_iter=1000).fit(Xtr, labels[:split])\n\n\n# Construct a hard evaluation set with OOV paraphrases and cross-class keywords\nhard_test = [\n    (\"i cannot sign in with google sso\", \"account\"),       # 'sso' unseen; 'sign in' ~ login\n    (\"double charged on my yearly plan!!\", \"billing\"),\n    (\"the mobile app force closes constantly\", \"bug\"),     # 'force closes' unseen\n    (\"steps to enable two factor auth?\", \"howto\"),         # paraphrase of 2fa\n    # Include unseen phrases ('sso', 'force closes') and billing/howto overlap\n    (\"why did my card get charged twice\", \"billing\"),      # no 'charged twice' bigram\n    (\"forgot my password and email changed\", \"account\"),\n    (\"crash on android 14 only\", \"bug\"),\n    (\"how can i download invoices as pdf\", \"howto\"),       # invoices = billing word!\n]\n# Predict on hard test cases and flag misclassifications\npred = clf.predict(vec.transform([t for t, _ in hard_test]))\nprint(f\"{'text':<42} {'gold':<9} {'pred':<9}\")\nwrong = 0\n# Iterate through test predictions and tally misclassified items\nfor (t, g), p in zip(hard_test, pred):\n    mark = 'OK' if p == g else '<--'\n    wrong += (p != g)\n    # Print each hard test result and overall accuracy\n    print(f\"{t:<42} {g:<9} {p:<9} {mark}\")\nprint(f\"\\nhard-split accuracy: {1 - wrong/len(hard_test):.0%} — NOW the error buckets matter\")\n\n# Group failures into vocabulary-gap vs class-overlap buckets for targeted fixes\n# error buckets, counted (the discipline: READ them, sort, count)\nbuckets = {\n    'vocabulary gap (OOV/paraphrase)': ['sso', 'force closes', 'two factor auth'],\n    'class overlap (word from other class)': ['invoices', 'charged twice'],\n# Print counted error buckets to guide next modeling iteration\n}\nprint(\"\\nerror buckets:\")\n# Display each failure category and its trigger examples\nfor b, ex in buckets.items():\n    print(f\"  {b}: {ex}\")",
          "lang": "python",
          "label": "step 4: read the errors, bucket them, count them",
          "out": "text                                       gold      pred     \ni cannot sign in with google sso           account   bug       <--\ndouble charged on my yearly plan!!         billing   billing   OK\nthe mobile app force closes constantly     bug       bug       OK\nsteps to enable two factor auth?           howto     howto     OK\nwhy did my card get charged twice          billing   billing   OK\nforgot my password and email changed       account   billing   <--\ncrash on android 14 only                   bug       bug       OK\nhow can i download invoices as pdf         howto     howto     OK\n\nhard-split accuracy: 75% — NOW the error buckets matter\n\nerror buckets:\n  vocabulary gap (OOV/paraphrase): ['sso', 'force closes', 'two factor auth']\n  class overlap (word from other class): ['invoices', 'charged twice']"
        },
        {
          "p": "The n-gram baseline absorbed even the paraphrases this time — small data, forgiving. In a real project this is where you would find 60-80% accuracy and twenty real error examples. The METHOD is what transfers: read every error, bucket by CAUSE (vocab gap / overlap / labeling noise / preprocessing bug), count buckets, fix the biggest one, re-measure. One change per iteration — otherwise you cannot attribute the improvement."
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Deployment: the model is 20% of the system"
        },
        {
          "code": "# the serving wrapper: versioned preprocessing + model + monitoring hooks\n# (model + vectorizer retrained inline — blocks run standalone)\nimport re, random\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\nrandom.seed(0)\n# Retrain the 4-class TF-IDF + LogisticRegression ticket router inline\ntemplates = {\n    'account': [\"can't access my account\", \"password reset not working\", \"locked out of login\",\n                \"2fa codes not arriving\", \"login fails after update\"],\n    # Include bug and billing support templates\n    'bug':     [\"app crashes when opening\", \"white screen on launch\", \"upload fails with error\",\n                \"api returns 500\", \"export button broken\"],\n    'billing': [\"refund my subscription\", \"charged twice this month\", \"invoice is incorrect\",\n                # Include remaining billing and how-to templates\n                \"upgrade pricing question\", \"cancel and refund plan\"],\n    'howto':   [\"how do I export data\", \"where is the api documentation\", \"set up 2fa guide\",\n                # Finish how-to templates before synthesizing noisy tickets\n                \"how to change email\", \"guide for team accounts\"],\n}\n# Synthesize noisy support ticket variants\ndocs, labels = [], []\nfor lab, ts in templates.items():\n    # Generate 6 noisy variants per template phrase\n    for t in ts:\n        for variant in range(6):\n            # Append synthetic urgency suffixes and build labeled corpus\n            noise = random.choice(['', ' !!!', ' please help', ' asap', '??'])\n            docs.append(t + noise)\n            labels.append(lab)\n# Shuffle dataset and reserve 80% for training\nperm = list(range(len(docs))); random.shuffle(perm)\ndocs = [docs[i] for i in perm]; labels = [labels[i] for i in perm]\nsplit = int(0.8 * len(docs))\n# Fit 1-2 gram TF-IDF vectorizer and LogisticRegression classifier\nvec = TfidfVectorizer(ngram_range=(1, 2))\nXtr = vec.fit_transform(docs[:split])\nclf = LogisticRegression(max_iter=1000).fit(Xtr, labels[:split])\n\n\nimport hashlib, json, time\n\n# Wrap preprocessing, inference, latency timing, and low-confidence tracking\nclass TicketRouter:\n    MODEL_VERSION = \"tfidf-logreg-v3\"\n\n    def __init__(self, vec, clf):\n        self.vec, self.clf = vec, clf\n        self.stats = {\"n\": 0, \"lowconf\": 0}\n\n    # Apply identical training normalization, score classes, and flag probs < 0.4\n    def predict(self, text: str):\n        t0 = time.perf_counter()\n        clean = text.lower().strip()            # SAME cleaning as training — versioned!\n        probs = dict(zip(self.clf.classes_,\n                         self.clf.predict_proba(self.vec.transform([clean]))[0]))\n        # Pick argmax class, measure ms latency, and count low-confidence fallbacks\n        label = max(probs, key=probs.get)\n        latency_ms = (time.perf_counter() - t0) * 1000\n        self.stats[\"n\"] += 1\n        # Route predictions below 0.4 confidence to human review stats\n        if probs[label] < 0.4:\n            self.stats[\"lowconf\"] += 1          # route to human queue\n        return {\n            # Build structured JSON prediction response with latency and version\n            \"label\": label, \"confidence\": round(probs[label], 3),\n            \"model\": self.MODEL_VERSION,\n            # Include prediction latency in milliseconds\n            \"latency_ms\": round(latency_ms, 2),\n        }\n\n# Run sample tickets including gibberish '?? ?? ??' and inspect router telemetry\nrouter = TicketRouter(vec, clf)\nfor t in [\"app keeps crashing on my phone\", \"refund the duplicate charge\",\n          \"?? ?? ??\"]:\n    # Print per-request JSON predictions and aggregate drift/lowconf stats\n    print(json.dumps(router.predict(t)))\nprint()\nprint(\"router stats:\", router.stats, \" <- low-confidence rate is your drift alarm\")",
          "lang": "python",
          "label": "the wrapper you actually deploy",
          "out": "{\"label\": \"bug\", \"confidence\": 0.417, \"model\": \"tfidf-logreg-v3\", \"latency_ms\": 0.46}\n{\"label\": \"billing\", \"confidence\": 0.387, \"model\": \"tfidf-logreg-v3\", \"latency_ms\": 0.29}\n{\"label\": \"bug\", \"confidence\": 0.271, \"model\": \"tfidf-logreg-v3\", \"latency_ms\": 0.25}\n\nrouter stats: {'n': 3, 'lowconf': 2}  <- low-confidence rate is your drift alarm"
        },
        {
          "table": {
            "head": [
              "Failure mode",
              "Symptom",
              "Guard"
            ],
            "rows": [
              [
                "Vocabulary drift",
                "UNK/lowconf rate climbs",
                "monitor coverage; retrain quarterly on fresh tickets"
              ],
              [
                "Class prior shift",
                "predicted-class histogram skews",
                "alarm on label-distribution distance"
              ],
              [
                "Preprocessing drift",
                "silent accuracy drop",
                "version the cleaner WITH the model; integration tests"
              ],
              [
                "Feedback loops",
                "human corrections never re-enter training",
                "active-learning pipeline from the lowconf queue"
              ]
            ],
            "cap": "Every row is a production incident you can now name before it happens."
          }
        },
        {
          "iq": [
            {
              "q": "Why is \"baseline first\" non-negotiable, and which three baselines?",
              "a": "Baselines convert intuition into numbers: (1) majority class — the accuracy you get for free (also exposes imbalance), (2) keyword/rules — proves whether lexical signal suffices and is explainable to stakeholders, (3) TF-IDF+linear — the strongest cheap model. Together they bound what the problem is \"worth\": if rules hit 92%, your transformer must beat that by enough to justify serving cost, latency and maintenance. Skipping baselines is how teams ship 40ms-slower models for zero gain."
            },
            {
              "q": "Describe a rigorous error-analysis session — what do you actually DO?",
              "a": "Sample 30-50 misclassified (or low-confidence) examples stratified across classes. Read each SLOWLY, note the cause: labeling error? vocab gap? class overlap? preprocessing artifact? domain mismatch? Tally causes in a spreadsheet — the counts turn anecdotes into a roadmap. Then pick the single biggest actionable bucket, fix ONE thing (data augmentation for vocab gap; label guide for noise; feature for overlap), and re-run the identical eval. Expect the fix to move its bucket specifically — if it does not, the diagnosis was wrong."
            },
            {
              "q": "Your deployed classifier degrades over months but test accuracy is unchanged on the original test set. What is happening?",
              "a": "The test set is frozen in the past — it measures 2024-data performance forever. Production degrades due to drift: new products/tickets/phrases the model never saw. Fix: (1) build a moving evaluation — sample live predictions weekly, label 100, track macro-F1 on FRESH data; (2) monitor input distributions (vocab coverage, UNK rate, text length) and score distributions with alarms; (3) scheduled retraining on rolling windows. A static test set is a snapshot, not a monitor."
            },
            {
              "q": "How do you prevent the feedback loop where the model only learns from its own corrections queue?",
              "a": "The low-confidence queue is a biased sample — it misses confidently-wrong predictions. Countermeasures: (1) random stratified sampling of ALL predictions for human audit (not just lowconf); (2) disagreement mining between model versions or model+rules; (3) periodic full re-labeling of a small random slice; (4) track the human-correction rate per class as a recall proxy. The goal is unbiased coverage of the input distribution, not just the model's known weak spots."
            },
            {
              "q": "A stakeholder asks for \"AI that reads tickets\". Write the first 5 questions you ask back.",
              "a": "1) What decision does the system change (routing? prioritization? auto-reply?) — the metric definition follows. 2) What volume and latency (100/day batch vs 50/s realtime → completely different architecture). 3) What does the label set look like and WHO agrees on boundaries (ambiguous cases are where projects die). 4) What accuracy is actionable, and what is the cost of a wrong route (threshold/cost matrix). 5) What happens to low-confidence predictions (human queue? default?) — the escalation design IS the product."
            }
          ]
        },
        {
          "hw": [
            "Run the full loop on YOUR task (pick 3 classes, ~30 examples): majority baseline → TF-IDF baseline → hard test set of 10 hand-written adversarial examples → error buckets → ONE fix → re-measure. Document each stage's number.",
            "Add inter-annotator simulation: write a labeling guide for your 3 classes, then label the same 20 examples twice \"as two annotators\" (delay a day). Compute agreement (Cohen's kappa from sklearn.metrics.cohen_kappa_score). If κ < 0.7, refine the guide and repeat — this is what labeling projects actually look like.",
            "Extend TicketRouter with (a) a confidence-threshold config per class, (b) a JSON-lines logger of every prediction with input hash, and (c) a drift probe comparing current lowconf rate to a 7-day rolling baseline. Trigger one alarm manually.",
            "Write a 250-word postmortem template for an NLP classifier incident: timeline, root-cause candidates from the failure-mode table, data/model/monitoring fixes, and the one metric that would have caught it earliest."
          ]
        }
      ],
      "check": [
        "A model works in training but fails on pasted text. What should be compared at the boundary?",
        "Token IDs and preprocessing outputs",
        "Only the saved weight file size",
        "Differences in normalization or truncation can change the input even when the model weights match.",
        1
      ],
      "quiz": [
        "NLP Project Flow",
        [
          "Text cleaning applies explicit transformations such as whitespace normalization while preserving task-relevant distinctions.",
          "Sentiment analysis estimates expressed attitude, often toward a specific target.",
          "An NLP pipeline links annotation rules, data splits, text processing, modelling and evaluation."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 10,
        "guide": {
          "7": "Call random.seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "10": "Evaluate {'account': [\"can't access my account\", 'password reset not wor… before assigning templates. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Evaluate ([], []) before assigning (docs, labels). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "25": "Bind (lab, ts) to each item of templates.items(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "34": "Call random.shuffle and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "35": "Build labels by iterating over perm. Follow one retained item through each filter and into the output.",
          "36": "Evaluate the arguments to int and call it before binding split. Check the returned type. A function that mutates in place may return None.",
          "39": "Evaluate the arguments to TfidfVectorizer and call it before binding vec. Check the returned type. A function that mutates in place may return None.",
          "40": "Evaluate the arguments to vec.transform and call it before binding Xte. Check the returned type. A function that mutates in place may return None.",
          "41": "Evaluate the arguments to LogisticRegression(max_iter=1000).fit and call it before binding clf. Check the returned type. A function that mutates in place may return None.",
          "43": "Evaluate the arguments to clf.predict and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "44": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "46": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "47": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "49": "Evaluate the arguments to sorted and call it before binding order. Check the returned type. A function that mutates in place may return None.",
          "50": "Evaluate the arguments to confusion_matrix and call it before binding cm. Check the returned type. A function that mutates in place may return None.",
          "51": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "53": "Bind (name, row) to each item of zip(order, cm). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "27": "Bind t to each item of ts. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "54": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "28": "Bind variant to each item of range(6). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "30": "Evaluate the arguments to random.choice and call it before binding noise. Check the returned type. A function that mutates in place may return None.",
          "31": "Call docs.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "32": "Call labels.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Audit a classifier with minimal pairs",
      "definition": "A minimal pair changes one meaningful detail to isolate a model behaviour.",
      "blocks": [
        {
          "p": "A sentiment baseline claims good accuracy. Test two behaviours separately. Appending punctuation should preserve sentiment, while adding a negation in these examples should reverse it. Keep the examples close enough to isolate the behaviour."
        },
        {
          "flow": [
            [
              "Seed",
              "good → positive"
            ],
            [
              "Invariance",
              "good! → positive"
            ],
            [
              "Direction",
              "not good → negative"
            ],
            [
              "Audit",
              "Score both behaviours"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "A bag of words baseline notices good in both good and not good. It can pass the punctuation test yet fail the negation test. A local rule that flips the label after not repairs these four examples. It will fail on broader language such as “not only good but excellent”."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "nlp"
        },
        {
          "code": "# Implement a rule-based polarity classifier toggling 'not' negation flipping\nimport re\ndef classify(text, flip):\n    words = re.findall(\"[a-z]+\",text.lower())\n    # Check presence of 'good' and optionally invert prediction when 'not' appears\n    good = \"good\" in words\n    return not good if flip and \"not\" in words else good\n\n# Test minimal pairs comparing negation-blind vs naive 'not'-flipping behavior\ncases = [(\"good\",True),(\"good!\",True),(\"not good\",False),(\"not bad\",True)]\nfor flip in [False,True]:\n    failures = [t for t,y in cases if classify(t,flip)!=y]\n    # Report failures and assert naive flipping misfires on 'not only good...'\n    print(\"Flip\",flip,\"failures\",failures)\nassert not classify(\"not only good but excellent\",True)",
          "lang": "python",
          "label": "lab_nlp.py",
          "out": "Flip False failures ['not good', 'not bad']\nFlip True failures []"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Record expected labels as well as relations. A model that always flips between two wrong labels could satisfy the relation and still be wrong. Hold back additional expressions for final evaluation and include examples from the languages your users actually write."
        },
        {
          "task": "Add “not bad” and “not only good but excellent”. Why should the second become a regression fixture?",
          "solution": "The local rule flips both. It predicts the desired positive label for the first but incorrectly turns the second negative. The failure isolates negation scope."
        },
        {
          "bridge": "evaluation:0",
          "name": "Confusion Matrix",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "contrast sets",
        "negation",
        "invariance"
      ],
      "check": [
        "Would a constant classifier pass the punctuation-invariance relation alone?",
        "Yes",
        "No",
        "It returns the same label for everything. Behavioural relations need independent correctness checks.",
        0
      ],
      "quiz": [
        "Audit a classifier with minimal pairs",
        [
          "An NLP pipeline links annotation rules, data splits, text processing, modelling and evaluation.",
          "Bag-of-words counts terms. TF-IDF discounts terms common across many documents.",
          "A minimal pair changes one meaningful detail to isolate a model behaviour."
        ],
        2
      ],
      "transfer": [
        "In a corpus of 3 documents a term appears 8 times in one document only. What is its document frequency?",
        "Count containing documents.",
        1.0,
        "Repeating a term changes TF. Unsmoothed IDF remains log(3 / 1). Test a repeated-token document to catch implementations using total occurrences."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "9": "Evaluate [('good', True), ('good!', True), ('not good', False), ('not ba… before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Bind flip to each item of [False, True]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "The invariant is not classify('not only good but excellent', True). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Evaluate the arguments to re.findall and call it before binding words. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 'good' in words before assigning good. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Return not good if flip and 'not' in words else good to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Build failures by iterating over cases. Follow one retained item through each filter and into the output.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
