registerChapter({
  "id": "speech",
  "icon": "🎙️",
  "level": "L4",
  "name": "Speech & Audio",
  "desc": "Voice is AI's next interface — Whisper, TTS and audio understanding.",
  "intro": [
    "Sound is sampled as numbers over time. At 16,000 samples per second, 32,000 mono samples last two seconds. Feeding them to a system expecting a different sample rate distorts timing.",
    "Compare a transcript with a short reference. Mark every added, dropped and replaced word.",
    "word error rate = (substitutions + deletions + insertions) / reference words"
  ],
  "synopsis": "Represent audio, build speech workflows and measure transcription errors.",
  "project": {
    "title": "Debug a nonlinear routing model",
    "tags": "PyTorch · ablation · error analysis",
    "brief": "A ticket is misrouted when exactly one of two systems marks it urgent. This deliberately simple XOR rule makes a useful test of a training loop. Build a linear baseline, train a tiny hidden layer and inspect all four possible inputs. Use CPU tensors and a fixed seed.",
    "steps": [
      "Create the complete truth table. Train on all four rows to test whether the model can represent and learn the rule. Report each prediction as well as the loss.",
      "Use identical inputs and loss for the linear and nonlinear models. Remove the activation from the hidden model and explain why two affine layers reduce to one.",
      "Try a second seed and a corrupted label. Explain why perfect training accuracy would be insufficient for a claim about real support traffic."
    ],
    "give": "Submit a training log, the truth table, an ablation table and a short diagnosis of any failed run. State why an explicit XOR rule is the simplest production solution for this specified task.",
    "review": "This is a capacity and optimization experiment with no held-out sample. For a portfolio extension, generate noisy sensor readings for independent tickets, split by customer before tuning and test whether the hidden layer helps under changing measurement noise.",
    "code": "# Set single-thread CPU execution and define XOR inputs and binary targets\nimport torch\nfrom torch import nn\ntorch.set_num_threads(1)\n# Define the 4 binary XOR input pairs and target labels\nX = torch.tensor([[0.,0.],[0.,1.],[1.,0.],[1.,1.]])\ny = torch.tensor([[0.],[1.],[1.],[0.]])\n# Train linear, 2-layer identity, or 2-layer tanh MLP on XOR for 500 Adam steps\ndef run(mode,seed=7):\n    torch.manual_seed(seed)\n    model = nn.Linear(2,1) if mode==\"linear\" else nn.Sequential(\n        # Select tanh or Identity hidden layer and initialize Adam + BCEWithLogitsLoss\n        nn.Linear(2,8),nn.Tanh() if mode==\"tanh\" else nn.Identity(),nn.Linear(8,1))\n    opt = torch.optim.Adam(model.parameters(),lr=.04)\n    loss_fn = nn.BCEWithLogitsLoss()\n    # Enable train mode and run 500 full-batch optimization steps\n    model.train()\n    for _ in range(500):\n        opt.zero_grad()\n        # Compute binary cross-entropy loss, backpropagate, and update weights\n        loss = loss_fn(model(X),y)\n        loss.backward()\n        # Apply Adam step and switch model to eval mode\n        opt.step()\n    model.eval()\n    # Evaluate final logits, sigmoid probabilities, and exact XOR accuracy\n    with torch.no_grad():\n        logits = model(X)\n        probs = logits.sigmoid().flatten().tolist()\n        # Print mode summary and return whether all 4 XOR quadrants are right\n        print(mode,seed,round(loss_fn(logits,y).item(),4),[round(p,3) for p in probs])\n        return ((logits>0)==y.bool()).all().item()\n# Verify linear and identity-hidden nets fail XOR while nonlinear tanh succeeds\nrun(\"linear\")\nrun(\"identity\")\n# Assert nonlinear tanh network solves XOR and test seed 11\nassert run(\"tanh\")\nrun(\"tanh\",11)",
    "out": "linear 7 0.6931 [0.5, 0.5, 0.5, 0.5]\nidentity 7 0.6931 [0.5, 0.5, 0.5, 0.5]\ntanh 7 0.0002 [0.0, 1.0, 1.0, 0.0]\ntanh 11 0.0003 [0.0, 1.0, 1.0, 0.0]"
  },
  "lessons": [
    {
      "title": "Audio as Data",
      "definition": "A waveform stores amplitude samples indexed by time. Sample rate determines their spacing.",
      "mins": 14,
      "tags": [
        "audio as data",
        "sampling",
        "nyquist",
        "waveform",
        "sample rate"
      ],
      "blocks": [
        {
          "p": "Audio arrives as a 1-D signal: air pressure measured thousands of times per second. That is ALL a waveform is — no magic, just numbers at 16,000 Hz (speech) or 44,100 Hz (music). Everything downstream — spectrograms, MFCCs, Whisper — starts from this array. The first skill is reading the shapes: sample rate, duration, and why 30 seconds of audio is a tensor of ~480,000 floats."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From sound pressure to a tensor"
        },
        {
          "fig": {
            "t": "the audio pipeline, physically",
            "cap": "Air pressure → microphone voltage → ADC samples at fixed rate → float tensor. Sample rate is the ONLY metadata you must never get wrong.",
            "svg": "<svg viewBox=\"0 0 880 240\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ars0\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"90\" width=\"140\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"110\" y=\"116\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">sound wave</text><text x=\"110\" y=\"134\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">continuous pressure</text><rect x=\"250\" y=\"90\" width=\"140\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"320\" y=\"116\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">microphone</text><text x=\"320\" y=\"134\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">voltage</text><rect x=\"460\" y=\"90\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"535\" y=\"116\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">ADC @ 16 kHz</text><text x=\"535\" y=\"134\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">16,000 numbers/second</text><rect x=\"680\" y=\"90\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"760\" y=\"116\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">float tensor</text><text x=\"760\" y=\"134\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">shape (480000,) = 30 s</text><line x1=\"180\" y1=\"120\" x2=\"245\" y2=\"120\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars0)\"/><line x1=\"390\" y1=\"120\" x2=\"455\" y2=\"120\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars0)\"/><line x1=\"610\" y1=\"120\" x2=\"675\" y2=\"120\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars0)\"/><path d=\"M 50 60 q 20 -25 40 0 t 40 0 t 40 0\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\"/><path d=\"M 260 60 q 10 -22 20 0 t 20 0 t 20 0 t 20 0\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><g stroke=\"#f59e0b\" stroke-width=\"1.6\"><line x1=\"480\" y1=\"58\" x2=\"480\" y2=\"66\"/><line x1=\"500\" y1=\"58\" x2=\"500\" y2=\"66\"/><line x1=\"520\" y1=\"58\" x2=\"520\" y2=\"66\"/><line x1=\"540\" y1=\"58\" x2=\"540\" y2=\"66\"/><line x1=\"560\" y1=\"58\" x2=\"560\" y2=\"66\"/><line x1=\"580\" y1=\"58\" x2=\"580\" y2=\"66\"/></g><text x=\"530\" y=\"45\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"10\">discrete samples</text><text x=\"440\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">duration (s) = num_samples / sample_rate — the one formula to memorize</text></svg>"
          }
        },
        {
          "code": "import numpy as np, torch\n\n# Set 16 kHz sample rate and construct a 3-second time axis in seconds\nSR = 16000                                   # 16 kHz — the speech standard\nduration_s = 3.0\nt = np.arange(int(SR * duration_s)) / SR     # time of every sample\n\n# a 220 Hz \"voice-like\" tone + a 440 Hz overtone + noise\n# Synthesize 220 Hz fundamental + 440 Hz harmonic plus Gaussian noise\nwave = 0.5 * np.sin(2 * np.pi * 220 * t) + 0.2 * np.sin(2 * np.pi * 440 * t)\nwave += 0.02 * np.random.default_rng(0).standard_normal(len(t))\n\n# Wrap NumPy waveform as float32 tensor and log duration, peak, and size\nx = torch.from_numpy(wave).float()\nprint(\"shape :\", tuple(x.shape), \"dtype:\", x.dtype)\nprint(\"duration:\", x.shape[0] / SR, \"seconds\")\n# Inspect peak amplitude and uncompressed float32 memory footprint\nprint(\"peak amplitude:\", x.abs().max().item())\nprint(\"bytes in fp32 :\", x.numel() * 4 / 1024, \"KB for\", duration_s, \"s\")\n# Print uncompressed memory sizing table across common sample rates\nprint()\nprint(\"the memory math every audio engineer knows:\")\n# Compute sample counts and MB footprints across speech and CD sample rates\nfor dur, sr in [(1, 16000), (30, 16000), (1, 44100), (3600, 16000)]:\n    print(f\"  {dur:>5} s @ {sr:>5} Hz = {int(dur*sr):>9,} samples = {dur*sr*4/1024**2:7.1f} MB fp32\")",
          "lang": "python",
          "label": "a waveform IS a tensor — shapes and memory",
          "out": "shape : (48000,) dtype: torch.float32\nduration: 3.0 seconds\npeak amplitude: 0.6696085929870605\nbytes in fp32 : 187.5 KB for 3.0 s\n\nthe memory math every audio engineer knows:\n      1 s @ 16000 Hz =    16,000 samples =     0.1 MB fp32\n     30 s @ 16000 Hz =   480,000 samples =     1.8 MB fp32\n      1 s @ 44100 Hz =    44,100 samples =     0.2 MB fp32\n   3600 s @ 16000 Hz = 57,600,000 samples =   219.7 MB fp32"
        },
        {
          "p": "Two facts to carry forever. <b>Duration is shape</b>: a batch of variable-length audio cannot stack into one tensor without padding or resampling to equal length — the same problem as text sequences (rnn:0), just with bigger numbers. <b>Sample rate is a contract</b>: feed 44.1 kHz audio into a model trained at 16 kHz and every frequency shifts by 2.756× — the model hears chipmunks. Always resample FIRST, before any feature extraction."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Nyquist: why 16 kHz captures speech but not cymbals"
        },
        {
          "math": "f_{\\mathrm{Nyquist}} = \\frac{1}{2} f_{\\mathrm{sample}}",
          "mcap": "a sample rate of R Hz faithfully captures frequencies up to R/2 — above that, signals ALIAS: they fold back as fake low-frequency junk"
        },
        {
          "code": "import numpy as np\n\n# Use a low 100 Hz sample rate (50 Hz Nyquist) so aliasing is easy to observe\nSR = 100                                     # deliberately low, to SEE aliasing\nt = np.arange(int(2.5 * SR)) / SR\n\nf_true = 70                                  # 70 Hz tone — ABOVE Nyquist (50 Hz)\n# Compute aliased frequency |f_true - SR| = 30 Hz and sample the 70 Hz wave\nf_alias = abs(f_true - SR)                   # aliases to |70 - 100| = 30 Hz\nhi = np.sin(2 * np.pi * f_true * t)          # the TRUE continuous-ish signal\nsamples = np.sin(2 * np.pi * f_true * np.arange(0, 2.5, 1/SR))\n# Build a dense 1000 Hz reference grid to compare true vs aliased waveforms\nrecon_t = np.arange(0, 2.5, 1/1000)          # what the samples LOOK like\nalias = np.sin(2 * np.pi * f_alias * recon_t)\n\n# Print Nyquist ceiling and show 70 Hz folds down to look identical to 30 Hz\nprint(f\"sample rate {SR} Hz -> Nyquist limit {SR//2} Hz\")\nprint(f\"true tone: {f_true} Hz | recorded tone LOOKS like: {f_alias} Hz\")\n# Note 70 Hz and 30 Hz produce identical samples at 100 Hz SR\nprint(\"the 70 Hz wave sampled at 100 Hz is INDISTINGUISHABLE from a 30 Hz wave\")\nprint()\nprint(\"practical band map:\")\n# Summarize Nyquist bandwidth across 8 kHz telephony, 16 kHz ASR, and 44.1 kHz audio\nfor sr, use in [(8000, 'telephone speech (4 kHz ceiling) - muffled'),\n                (16000, 'ASR standard (Whisper, wav2vec) - full speech band'),\n                (44100, 'music/CD quality (22 kHz) - full hearing range')]:\n    # Display max recoverable frequency for each standard audio sample rate\n    print(f\"  {sr:>6} Hz -> captures up to {sr//2:>5} Hz  | {use}\")",
          "lang": "python",
          "label": "aliasing, computed",
          "out": "sample rate 100 Hz -> Nyquist limit 50 Hz\ntrue tone: 70 Hz | recorded tone LOOKS like: 30 Hz\nthe 70 Hz wave sampled at 100 Hz is INDISTINGUISHABLE from a 30 Hz wave\n\npractical band map:\n    8000 Hz -> captures up to  4000 Hz  | telephone speech (4 kHz ceiling) - muffled\n   16000 Hz -> captures up to  8000 Hz  | ASR standard (Whisper, wav2vec) - full speech band\n   44100 Hz -> captures up to 22050 Hz  | music/CD quality (22 kHz) - full hearing range"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Variable length in batches: pad, pack, or bucket"
        },
        {
          "code": "import torch\n\n# three utterances of different length — the daily reality of audio batches\n# Create three variable-length waveforms (3.0s, 2.0s, and 3.584s at 16 kHz)\nclips = [torch.randn(48000), torch.randn(32000), torch.randn(57344)]  # 3s, 2s, 3.58s\nSR = 16000\n\n# Zero-pad shorter clips to the longest clip in the batch\n# Option 1: pad to batch max (wasted compute on pads)\npadded = torch.nn.utils.rnn.pad_sequence(clips, batch_first=True)\nprint(\"padded  :\", tuple(padded.shape), f\"-> {padded.numel() - sum(c.numel() for c in clips):,} pad floats\")\n\n# Option 2: fixed crop/pad to a canonical length (Whisper uses 30 s)\n# Pad or truncate every clip to Whisper's canonical 30-second (480k-sample) window\nCANON = 30 * 16000\nfixed = torch.stack([\n    torch.nn.functional.pad(c, (0, CANON - c.shape[0]))[:CANON] for c in clips\n# Finish canonical 30s tensor stack and print resulting shape\n])\nprint(\"fixed30 :\", tuple(fixed.shape), \"- every clip exactly 30 s, model-ready\")\n\n# Option 3: bucket by length (sort, batch similar, shuffle batch order)\n# Sort clip lengths to minimize wasted padding within each mini-batch\nlengths = torch.tensor([c.shape[0] for c in clips])\norder = torch.argsort(lengths)\n# Display sorted utterance durations for length-bucketed batching\nprint(\"buckets :\", [f\"{clips[i].shape[0]/SR:.1f}s\" for i in order.tolist()],\n      \"- least padding waste\")\n# Compare when to use padding, fixed windows, or length bucketing\nprint()\nprint(\"rule: streaming/online -> pad; batch inference -> fixed window;\")\nprint(\"       training big corpora -> bucket (this is what ASR pipelines do)\")",
          "lang": "python",
          "label": "the three batching rituals, in code",
          "out": "padded  : (3, 57344) -> 34,688 pad floats\nfixed30 : (3, 480000) - every clip exactly 30 s, model-ready\nbuckets : ['2.0s', '3.0s', '3.6s'] - least padding waste\n\nrule: streaming/online -> pad; batch inference -> fixed window;\n       training big corpora -> bucket (this is what ASR pipelines do)"
        },
        {
          "iq": [
            {
              "q": "Why did speech settle on 16 kHz while music uses 44.1 kHz?",
              "a": "Speech content (formants, phonemes) lives below 8 kHz — 16 kHz sampling captures it all with the Nyquist ceiling at 8 kHz, halving compute and memory versus music rates. Music instruments and cymbals reach 20 kHz+, needing 44.1 kHz (a historical video-scanline number, kept for compatibility). Model consequences: Whisper/wav2vec are 16 kHz-native — feeding 44.1 kHz audio without resampling shifts ALL frequencies by 2.756× and destroys accuracy."
            },
            {
              "q": "A recording is 22050 Hz and your model wants 16000 Hz. What are the failure modes of naive downsampling (taking every Nth sample)?",
              "a": "Naive decimation aliases everything above 8 kHz — content between 8-11 kHz folds back as fake low-frequency artifacts corrupting the spectrogram. Correct path: low-pass filter at 8 kHz (anti-aliasing) THEN decimate, or use a proper resampler (sox/librosa/torchaudio.resample with sinc interpolation). Failure mode two: length mismatch — 22050 Hz clips are 1.378× longer in samples; pipelines that assume the sample count equals duration×16000 silently truncate or pad wrongly."
            },
            {
              "q": "Why does 30 s of audio cost 1.8 MB in fp32 but audio models do not choke on it the way transformers choke on 30k-token text?",
              "a": "Audio is handled in FRAMES, not samples: log-mel spectrograms reduce 480,000 samples to ~3,000 time frames × 80 mel bins (speech:0 topic next), and CNN/downsampling front-ends cut that further (Whisper's encoder runs at 50 frames/s). So the effective sequence length for attention is ~1,500 tokens-equivalent — a thousandth of raw samples. The raw tensor is memory-heavy (why you stream long files), but the MODEL sees a compressed time-frequency image."
            },
            {
              "q": "When is fixed 30 s padding the WRONG batching choice?",
              "a": "Streaming/online use cases — an assistant must respond while you speak; padding to 30 s adds artificial latency. Very short utterances at scale — keyword spotting on 1 s clips padded to 30 s wastes 97% of compute. Extreme length variance — 2 s vs 30 s in one batch: padding wastes compute AND batch statistics mix unlike lengths (bad for batch-norm-style layers). Those cases want bucketing (training) or true streaming with chunked state (inference). Fixed 30 s shines for batch offline transcription where Whisper was designed around it."
            },
            {
              "q": "You inherit a dataset with mixed sample rates (8k/16k/44.1k) and one shared model. Build the ingest pipeline.",
              "a": "1) Resample EVERYTHING to 16 kHz with a proper anti-aliased resampler (torchaudio.resample) — never raw decimation. 2) Normalize amplitude (peak or RMS) but keep a per-file gain log. 3) Convert to mono by averaging channels (keep the original for stereo-effect tasks). 4) Store fp16 or int16 to halve storage (with documented clipping checks). 5) Tag every file with its provenance (original rate, resampler version). The silent killer is files that CLAIM one rate but are actually another — verify with a duration sanity check (reported duration vs samples/rate)."
            }
          ]
        },
        {
          "hw": [
            "Build resample_check(): generate a 5 kHz sine at 44.1 kHz, naive-decimate to 16 kHz (take every 2nd sample then every... compute), and compare the apparent frequency via zero-crossing counting vs a proper sinc resample (scipy.signal.resample_poly). Report both apparent frequencies.",
            "Implement bucketed_batch(clips, batch_size) that sorts by length, forms batches, and shuffles BATCH order. Verify total padded samples are ~30% fewer than naive max-padding on a 50-clip synthetic corpus with lengths uniform in [1 s, 30 s].",
            "Compute the fp16 memory for ONE HOUR of podcast at 16 kHz mono, and for the same hour as an 80-bin log-mel spectrogram at 100 frames/s. Report both and the compression ratio — this number justifies every front-end in speech:1.",
            "Write a validation function ingest_ok(path_samples, claimed_sr) that detects rate lies: recompute duration from samples/claimed_sr and compare with metadata duration (pass it in). Test with two deliberately mismatched cases."
          ]
        }
      ],
      "check": [
        "One second of mono audio at 16 kHz contains how many time samples?",
        "16000",
        "1600",
        "Sample rate measures observations per second per channel. Bit depth governs the representation of each sample.",
        0
      ],
      "quiz": [
        "Audio as Data",
        [
          "A waveform stores amplitude samples indexed by time. Sample rate determines their spacing.",
          "Transcript alignment pairs words across two sequences to identify insertions, deletions and substitutions.",
          "A spectrogram tracks frequency energy over time. MFCCs summarize a transformed perceptual spectrum."
        ],
        0
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate 16000 before assigning SR. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Evaluate 3.0 before assigning duration_s. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Compute np.arange(int(SR * duration_s)) and SR before applying Div. Track units or tensor dimensions, then write the result beside t.",
          "9": "Compute 0.5 * np.sin(2 * np.pi * 220 * t) and 0.2 * np.sin(2 * np.pi * 440 * t) before applying Add. Track units or tensor dimensions, then write the result beside wave.",
          "10": "Update wave using 0.02 * np.random.default_rng(0).standard_normal(len(t)). Compare before and after. Mutable objects may also change through another reference.",
          "13": "Evaluate the arguments to torch.from_numpy(wave).float and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Bind (dur, sr) to each item of [(1, 16000), (30, 16000), (1, 44100), (3600, 16000)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Spectrograms & MFCC",
      "definition": "A spectrogram tracks frequency energy over time. MFCCs summarize a transformed perceptual spectrum.",
      "mins": 15,
      "tags": [
        "spectrogram",
        "STFT",
        "mel scale",
        "MFCC",
        "log-mel"
      ],
      "blocks": [
        {
          "p": "Raw waveforms are 16,000 numbers per second — too raw. The front-end every modern speech model shares is the <b>log-mel spectrogram</b>: chop the signal into short overlapping windows, FFT each into frequencies, warp the frequency axis to match human hearing (mel), and take the log. The result is an IMAGE: time × frequency × loudness — which is why speech models are CNNs and transformers, not waveform processors."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The STFT: sliding window + FFT"
        },
        {
          "math": "X(t, f) = \\left| \\sum_{n} x(t \\cdot H + n)\\, w(n)\\, e^{-2\\pi i f n / N} \\right|^2",
          "mcap": "window w (25 ms) hops H (10 ms) across the signal; each window FFTs into N frequency bins — magnitude squared = power"
        },
        {
          "code": "import numpy as np\n\n# Configure 16 kHz STFT with 512-sample (32 ms) Hann window and 160-sample (10 ms) hop\nSR, N_FFT, HOP = 16000, 512, 160            # 32 ms window, 10 ms hop\nt = np.arange(int(0.6 * SR)) / SR\nsig = np.concatenate([\n    # Concatenate a 300 Hz low tone followed by a 3000 Hz high tone\n    0.6 * np.sin(2 * np.pi * 300 * t[: len(t) // 2]),    # low tone first\n    0.6 * np.sin(2 * np.pi * 3000 * t[len(t) // 2 :]),   # high tone second\n])\n\n# Apply Hann window per overlapping frame and compute real-FFT power spectrum\ndef stft_power(x, n_fft, hop):\n    win = np.hanning(n_fft)\n    frames = 1 + (len(x) - n_fft) // hop\n    # Allocate STFT power matrix and populate squared rFFT magnitudes per frame\n    S = np.zeros((frames, n_fft // 2 + 1))\n    for f in range(frames):\n        seg = x[f * hop : f * hop + n_fft] * win\n        # Store squared real-FFT magnitude for frame f and return spectrogram\n        S[f] = np.abs(np.fft.rfft(seg)) ** 2\n    return S\n\n# Compute spectrogram and compare low- vs high-band energy during transition\nS = stft_power(sig, N_FFT, HOP)\nprint(\"spectrogram shape:\", S.shape, \"->\", S.shape[0], \"frames x\", S.shape[1], \"freq bins\")\nframe_lo, frame_hi = int(0.3 / (HOP / SR)), int(0.4 / (HOP / SR))\n# Average power below 500 Hz vs above 2500 Hz across the 0.30-0.40s window\nlow_band  = S[frame_lo:frame_hi, : int(500 / (SR / N_FFT))].mean()\nhigh_band = S[frame_lo:frame_hi, int(2500 / (SR / N_FFT)):].mean()\nprint(f\"frames 0.30-0.40 s: low-band energy {low_band:8.1f} | high-band {high_band:10.1f}\")\n# Highlight time-frequency energy shift between first and second halves\nprint(\"-> first half lives low, second half lives high: TIME x FREQUENCY structure\")",
          "lang": "python",
          "label": "STFT from scratch — 12 lines",
          "out": "spectrogram shape: (57, 257) -> 57 frames x 257 freq bins\nframes 0.30-0.40 s: low-band energy      0.0 | high-band       49.9\n-> first half lives low, second half lives high: TIME x FREQUENCY structure"
        },
        {
          "p": "The spectrogram answers \"which frequencies are present, when, and how loud\" — speech becomes visible structure: formants glide (vowels), fricatives spray high-frequency noise (\"s\", \"sh\"), pauses are dark. One more compression step and it becomes the model input: the <b>mel scale</b>."
        },
        {
          "h": "The mel scale: frequency the way ears hear it"
        },
        {
          "math": "m = 2595 \\log_{10}\\!\\left(1 + \\frac{f}{700}\\right)",
          "mcap": "linear below ~1 kHz, logarithmic above — 80 mel bins capture speech detail where ears are sharp"
        },
        {
          "code": "import numpy as np\n\n# Convert Hz to perceptual mel scale and invert back to linearly spaced mel centers\ndef hz_to_mel(f): return 2595 * np.log10(1 + f / 700)\ndef mel_points(n_mels=80, fmin=0, fmax=8000):\n    mels = np.linspace(hz_to_mel(fmin), hz_to_mel(fmax), n_mels + 2)\n    # Convert uniform mel points back to Hz filter centers\n    return 700 * (10 ** (mels / 2595) - 1)\n\n# Inspect low-frequency vs high-frequency mel filter center spacing in Hz\npts = mel_points()\nprint(\"first 8 mel filter centers (Hz):\", pts[1:9].round(0).astype(int).tolist())\n# Print upper mel filter center frequencies\nprint(\"last  4 mel filter centers (Hz):\", pts[-4:].round(0).astype(int).tolist())\nprint()\n# Contrast narrow spacing below 1 kHz against wide spacing above 5 kHz\nprint(\"mel bins 1-8 span ~\", int(pts[8] - pts[1]), \"Hz total (fine detail)\")\nprint(\"mel bins 77-80 span ~\", int(pts[-1] - pts[-4]), \"Hz total (coarse detail)\")\nprint(\"80 bins × ~50 frames/s = the log-mel front-end of Whisper, wav2vec, VITS...\")",
          "lang": "python",
          "label": "mel filterbank spacing",
          "out": "first 8 mel filter centers (Hz): [22, 45, 68, 93, 118, 144, 170, 198]\nlast  4 mel filter centers (Hz): [7225, 7475, 7734, 8000]\n\nmel bins 1-8 span ~ 175 Hz total (fine detail)\nmel bins 77-80 span ~ 775 Hz total (coarse detail)\n80 bins × ~50 frames/s = the log-mel front-end of Whisper, wav2vec, VITS..."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The full log-mel front-end, end to end"
        },
        {
          "code": "import numpy as np\n\nSR, N_FFT, HOP, N_MELS = 16000, 400, 160, 80\n\n# Compute STFT power spectrogram using 25 ms (400-sample) window and 10 ms hop\ndef logmel(x, sr=SR, n_fft=N_FFT, hop=HOP, n_mels=N_MELS):\n    win = np.hanning(n_fft)\n    frames = 1 + (len(x) - n_fft) // hop\n    # Loop over STFT frames and store squared rFFT magnitudes\n    S = np.zeros((frames, n_fft // 2 + 1))\n    for f in range(frames):\n        S[f] = np.abs(np.fft.rfft(x[f*hop : f*hop+n_fft] * win)) ** 2\n    # Construct 80 triangular mel filters spanning 0 to 4000 Hz\n    # mel filterbank: triangular filters on the mel-spaced centers\n    freqs = np.linspace(0, sr / 2, n_fft // 2 + 1)\n    mels = np.linspace(0, 2595 * np.log10(1 + 4000 / 700), n_mels + 2)\n    centers = 700 * (10 ** (mels / 2595) - 1)\n    # Compute rising and falling triangle slopes for each mel band\n    FB = np.zeros((n_mels, len(freqs)))\n    for m in range(n_mels):\n        lo, c, hi = centers[m], centers[m+1], centers[m+2]\n        # Clamp overlapping filter slopes to [0, 1] triangular response\n        up = (freqs - lo) / (c - lo); dn = (hi - freqs) / (hi - c)\n        FB[m] = np.clip(np.minimum(up, dn), 0, 1)\n    # Project linear power spectrum onto mel bank and apply log compression\n    mel = S @ FB.T\n    return np.log(mel + 1e-6)                       # log compress\n\n# Synthesize a harmonic voiced clip vs broadband white-noise hiss\nrng = np.random.default_rng(3)\nt = np.arange(int(1.2 * SR)) / SR\nvoiced  = 0.5 * np.sin(2*np.pi*180*t) + 0.3*np.sin(2*np.pi*360*t) + 0.02*rng.standard_normal(len(t))\nhiss    = 0.15 * rng.standard_normal(len(t))                       # broadband noise\n# Compute log-mel spectrograms and compare low vs high mel-bin energies\nM1, M2 = logmel(voiced), logmel(hiss)\nprint(\"log-mel shapes:\", M1.shape, M2.shape, \"-> (time frames, mel bins)\")\nprint(f\"voiced clip: mel-bin 5 mean {M1[:, 5].mean():.1f} | mel-bin 70 mean {M1[:, 70].mean():.1f}\")\n# Print bin-70 hiss vs voiced statistics and contrast spectral concentration\nprint(f\"hiss    clip: mel-bin 5 mean {M2[:, 5].mean():.1f} | mel-bin 70 mean {M2[:, 70].mean():.1f}\")\nprint()\n# Highlight concentration of voiced speech in lower mel bins\nprint(\"voiced energy CONCENTRATES low (harmonics); hiss spreads flat across bins —\")\nprint(\"the model reads this image like a CNN reads pixels (speech:4 builds one)\")",
          "lang": "python",
          "label": "waveform → log-mel, the complete front-end",
          "out": "log-mel shapes: (118, 80) (118, 80) -> (time frames, mel bins)\nvoiced clip: mel-bin 5 mean 3.0 | mel-bin 70 mean -2.3\nhiss    clip: mel-bin 5 mean -0.5 | mel-bin 70 mean 1.6\n\nvoiced energy CONCENTRATES low (harmonics); hiss spreads flat across bins —\nthe model reads this image like a CNN reads pixels (speech:4 builds one)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "MFCCs — the classic compact descriptor (and why Whisper skipped them)"
        },
        {
          "p": "MFCCs add one more step: DCT along the mel axis, keeping the first 13-40 coefficients — a decorrelated, compact summary that dominated speech recognition for 30 years (GMM-HMM era). Modern end-to-end models (Whisper, wav2vec 2.0) mostly consume <b>log-mel directly</b>: with enough data and capacity, letting the network learn its own compression beats baking in the 1980s-inspired DCT. MFCCs still win for tiny models and classical DSP pipelines."
        },
        {
          "code": "import numpy as np\n\n# Generate a 1.2s harmonic voiced test signal at 16 kHz\nSR, N_FFT, HOP, N_MELS = 16000, 400, 160, 80\nrng = np.random.default_rng(3)\nt = np.arange(int(1.2 * SR)) / SR\n# Add 360 Hz harmonic and light noise before extracting log-mel features\nvoiced = 0.5*np.sin(2*np.pi*180*t) + 0.3*np.sin(2*np.pi*360*t) + 0.02*rng.standard_normal(len(t))\n\n# Compute 80-band log-mel spectrogram inline for standalone execution\ndef logmel(x):\n    win = np.hanning(N_FFT)\n    frames = 1 + (len(x) - N_FFT) // HOP\n    # Allocate STFT power matrix and compute squared rFFT magnitudes per frame\n    S = np.zeros((frames, N_FFT // 2 + 1))\n    for f in range(frames):\n        # Store squared FFT magnitudes per overlapping frame\n        S[f] = np.abs(np.fft.rfft(x[f*HOP:f*HOP+N_FFT] * win)) ** 2\n    freqs = np.linspace(0, SR/2, N_FFT//2 + 1)\n    # Build 80 triangular mel filters over the 0-4 kHz speech band\n    mels = np.linspace(0, 2595*np.log10(1 + 4000/700), N_MELS + 2)\n    centers = 700 * (10 ** (mels/2595) - 1)\n    FB = np.zeros((N_MELS, len(freqs)))\n    # Compute triangular filterbank weights and return log-compressed mel matrix\n    for m in range(N_MELS):\n        lo, c, hi = centers[m], centers[m+1], centers[m+2]\n        # Apply rising/falling triangular mel slopes and log compression\n        FB[m] = np.clip(np.minimum((freqs-lo)/(c-lo), (hi-freqs)/(hi-c)), 0, 1)\n    return np.log(S @ FB.T + 1e-6)\n\n# Compute log-mel features and build orthonormal-style DCT-II basis matrix\nM = logmel(voiced)\n# DCT-II along mel axis (the MFCC step)\nN = M.shape[1]\nn = np.arange(N)\n# Decorrelate mel bins via DCT-II and inspect variance concentration in early coeffs\nDCT = np.cos(np.pi * (2*np.arange(N)[:, None] + 1) * n[None, :] / (2*N))\nmfcc = M @ DCT.T                       # (frames, N_MELS) — take first 13\nprint(\"log-mel:\", M.shape, \"-> MFCC (first 13 coeffs):\", (M.shape[0], 13))\n# Show variance drops rapidly after c0-c4, motivating classic 13-dim MFCCs\nprint(\"coefficient variance (first 8):\", mfcc[:, :8].var(0).round(2).tolist())\nprint(\"-> c0 carries loudness; c1-c4 carry spectral shape; tails carry little ->\")\nprint(\"   the classic 13-dim vector that ran a generation of ASR systems\")",
          "lang": "python",
          "label": "the DCT step — log-mel to MFCC",
          "out": "log-mel: (118, 80) -> MFCC (first 13 coeffs): (118, 13)\ncoefficient variance (first 8): [50.86, 39.11, 69.52, 63.43, 56.22, 49.81, 51.61, 62.33]\n-> c0 carries loudness; c1-c4 carry spectral shape; tails carry little ->\n   the classic 13-dim vector that ran a generation of ASR systems"
        },
        {
          "iq": [
            {
              "q": "Why log-compress the mel spectrogram instead of feeding raw power?",
              "a": "Acoustic energy spans 6+ orders of magnitude — raw power makes loud segments dominate gradients and quiet phonemes invisible. log compresses multiplicative variation into additive shifts (log(ax) = log(a)+log(x)), making features robust to recording gain and matching human loudness perception (roughly logarithmic). It also turns multiplicative channel effects (microphone response) into additive offsets that normalization can remove. Skip the log and both training stability and noise robustness collapse."
            },
            {
              "q": "Explain the window/hop trade-off: 25 ms window at 10 ms hop — what breaks if you halve or double them?",
              "a": "Window length sets the frequency/time resolution trade (Gabor limit): longer windows resolve fine pitch differences (good for music/tonal languages) but smear fast transitions (consonants); shorter windows sharpen timing but blur frequency. Hop sets frame RATE: 10 ms (100 fps) gives the temporal granularity ASR needs; 25 ms hops lose transition detail. Halving the window (12.5 ms) muddles low formants; doubling hop (20 ms) can skip 5 ms consonant bursts entirely. The 25/10 pairing is 40 years of empirical convergence."
            },
            {
              "q": "Why mel-warped bins rather than linear FFT bins?",
              "a": "Human frequency perception is roughly logarithmic above ~1 kHz — linear bins waste resolution where hearing is coarse and starve it where hearing is fine. Mel bins mirror that: ~50 Hz-wide filters at the bottom, ~1 kHz-wide at the top, concentrating 80 bins on the perceptually-informative band. For MODELS it matters less theoretically — but 80 mel bins vs 257 linear bins is a 3× input compression with no practical accuracy loss, and it matches the band structure of speech itself (formants packed low)."
            },
            {
              "q": "Your ASR model fails specifically on quiet recordings. Walk the diagnosis.",
              "a": "Chain: (1) check the front-end — log-mel of quiet audio has large negative logs dominated by the 1e-6 floor; if normalization (per-bin mean/var or cmvn) was fitted on normal-loudness audio, quiet inputs sit outside the training distribution. (2) Check VAD/segmentation — quiet speech may be trimmed wrongly. (3) Data fix: augment training with gain-perturbation (random ±10 dB) — Whisper trains exactly this way. (4) Inference fix: automatic gain control or peak normalization before feature extraction — cheap and usually decisive."
            },
            {
              "q": "Whisper uses log-mel, wav2vec 2.0 can use RAW waveform. What does going raw buy, and what does it cost?",
              "a": "Raw-waveform front-ends (learned conv layers replacing FFT) let the model discover task-optimal filters — useful when the informative band differs from speech assumptions (heart sounds, machine audio, underwater). They also skip DSP pipeline bugs. Costs: the first conv layers must learn what the FFT gives for free (data-hungry), fixed-stride convs lock the time resolution, and interpretability drops (you can READ a spectrogram; you cannot read learned filters). For speech ASR at scale, log-mel remains the better prior — wav2vec's raw input is a research trade, not a strict win."
            }
          ]
        },
        {
          "hw": [
            "Extend logmel() with per-bin mean/variance normalization (cmvn) fitted on a 10-clip corpus; verify a clip scaled by 0.1 gain produces near-identical normalized features (max abs diff < 0.1) vs the original. Where does gain-invariance break?",
            "Compute frame rates and feature dimensions for Whisper (16 kHz, 25 ms/10 ms, 80 mels) at 30 s input, and for a phone-keyword-spotter (16 kHz, 25 ms/10 ms, 40 mels) at 1 s. Report shapes — these two numbers define the whole model below.",
            "Implement delta features (first difference over ±2 frames) for your log-mel and show that a pure tone's deltas are ~0 while a frequency sweep's deltas are large. Explain in one comment why delta+log-mel doubled accuracy in the GMM-HMM era.",
            "Pitch-shift a synthetic vowel by multiplying all sinusoid frequencies by 1.5, and compare the log-mel images (mean abs difference per bin). At which mel bins does the image move most? Connect to why pitch augmentation helps speaker robustness."
          ]
        }
      ],
      "check": [
        "At 16 kHz, a hop of 160 samples places adjacent frames how far apart?",
        "10 ms",
        "100 ms",
        "Divide 160 by 16000 to get 0.01 seconds. Window length controls a different property.",
        1
      ],
      "quiz": [
        "Spectrograms & MFCC",
        [
          "Speech recognition converts an audio signal into a text sequence.",
          "A spectrogram tracks frequency energy over time. MFCCs summarize a transformed perceptual spectrum.",
          "Speech synthesis turns text and optional voice controls into audible waveforms."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate (16000, 512, 160) before assigning (SR, N_FFT, HOP). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute np.arange(int(0.6 * SR)) and SR before applying Div. Track units or tensor dimensions, then write the result beside t.",
          "5": "Evaluate the arguments to np.concatenate and call it before binding sig. Check the returned type. A function that mutates in place may return None.",
          "24": "Evaluate the arguments to stft_power and call it before binding S. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "26": "Evaluate (int(0.3 / (HOP / SR)), int(0.4 / (HOP / SR))) before assigning (frame_lo, frame_hi). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Evaluate the arguments to S[frame_lo:frame_hi, :int(500 / (SR / N_FFT))].mean and call it before binding low_band. Check the returned type. A function that mutates in place may return None.",
          "29": "Evaluate the arguments to S[frame_lo:frame_hi, int(2500 / (SR / N_FFT)):].mean and call it before binding high_band. Check the returned type. A function that mutates in place may return None.",
          "30": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Evaluate the arguments to np.hanning and call it before binding win. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute 1 and (len(x) - n_fft) // hop before applying Add. Track units or tensor dimensions, then write the result beside frames.",
          "16": "Evaluate the arguments to np.zeros and call it before binding S. Check the returned type. A function that mutates in place may return None.",
          "17": "Bind f to each item of range(frames). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "21": "Return S to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Compute x[f * hop:f * hop + n_fft] and win before applying Mult. Track units or tensor dimensions, then write the result beside seg.",
          "20": "Compute np.abs(np.fft.rfft(seg)) and 2 before applying Pow. Track units or tensor dimensions, then write the result beside S[f]."
        }
      }
    },
    {
      "title": "Speech-to-Text — Whisper",
      "definition": "Speech recognition converts an audio signal into a text sequence.",
      "mins": 15,
      "tags": [
        "whisper",
        "ASR",
        "WER",
        "seq2seq",
        "robustness"
      ],
      "blocks": [
        {
          "p": "Speech-to-text is seq2seq: audio in, text out. Whisper (OpenAI, 2022) is the architecture you already know wearing a new hat — a log-mel front-end feeding an encoder-decoder transformer (transformers:4), trained on 680,000 hours of WEAKLY-labeled internet audio. Its superpower is robustness: accents, noise, mumbling — because the training data was messy on purpose. The metric of the field is WER, and you can compute it in 10 lines."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The architecture, mapped to what you know"
        },
        {
          "table": {
            "head": [
              "Whisper component",
              "Your toolkit equivalent",
              "Purpose"
            ],
            "rows": [
              [
                "log-mel (80 bins, 50 fps)",
                "speech:1 front-end",
                "audio → image"
              ],
              [
                "2-conv downsampler",
                "CNN (cnn:1-3)",
                "2× time compression, local context"
              ],
              [
                "encoder (transformer blocks)",
                "transformers:4 encoder",
                "bidirectional understanding of the clip"
              ],
              [
                "decoder (causal + cross-attn)",
                "transformers:4 decoder",
                "generate text tokens autoregressively"
              ],
              [
                "special tokens (<|transcribe|>, <|en|>, timestamps)",
                "BPE vocab extras (transformers:6)",
                "task + language control in ONE model"
              ]
            ],
            "cap": "No new architecture — encoder-decoder transformer applied to audio with task tokens. That is the whole trick."
          }
        },
        {
          "h": "WER — the metric that keeps everyone honest"
        },
        {
          "code": "import re\n\n# Tokenize reference and hypothesis strings into lowercase word lists\ndef wer(ref, hyp):\n    ref_w = re.findall(r\"[a-z0-9']+\", ref.lower())\n    hyp_w = re.findall(r\"[a-z0-9']+\", hyp.lower())\n    # standard edit distance (sub/ins/del), DP\n    # Initialize Levenshtein DP grid for word substitutions, insertions, and deletions\n    D = [[0]*(len(hyp_w)+1) for _ in range(len(ref_w)+1)]\n    for i in range(len(ref_w)+1): D[i][0] = i\n    for j in range(len(hyp_w)+1): D[0][j] = j\n    # Fill DP recurrence taking min cost of deletion, insertion, or substitution\n    for i in range(1, len(ref_w)+1):\n        for j in range(1, len(hyp_w)+1):\n            D[i][j] = min(D[i-1][j] + 1,                 # deletion\n                          D[i][j-1] + 1,                 # insertion\n                          D[i-1][j-1] + (ref_w[i-1] != hyp_w[j-1]))\n    # Normalize total word edits by reference word count to compute WER\n    edits = D[-1][-1]\n    return edits / max(1, len(ref_w)), edits, len(ref_w)\n\n# Evaluate WER across clean, typo, deletion+substitution, and homophone cases\ncases = [\n    (\"the quick brown fox jumps\", \"the quick brown fox jumps\", \"perfect\"),\n    (\"the quick brown fox jumps\", \"the quick brown fox jums\", \"one substitution\"),\n    # Include deletion+substitution and homophone error test pairs\n    (\"the quick brown fox jumps\", \"quick brown fox jumped\", \"del + sub\"),\n    (\"the weather is nice today\", \"the whether is nice today\", \"homophone error\"),\n]\n# Compute and print WER percentage and edit counts per test pair\nfor ref, hyp, note in cases:\n    r, e, n = wer(ref, hyp)\n    print(f\"WER {r:5.0%}  (edits {e}/{n})  [{note}]\")\n    # Print reference and hypothesis strings beneath each WER line\n    print(f\"   ref: {ref}\\n   hyp: {hyp}\\n\")",
          "lang": "python",
          "label": "word error rate — the edit-distance contract",
          "out": "WER    0%  (edits 0/5)  [perfect]\n   ref: the quick brown fox jumps\n   hyp: the quick brown fox jumps\n\nWER   20%  (edits 1/5)  [one substitution]\n   ref: the quick brown fox jumps\n   hyp: the quick brown fox jums\n\nWER   40%  (edits 2/5)  [del + sub]\n   ref: the quick brown fox jumps\n   hyp: quick brown fox jumped\n\nWER   20%  (edits 1/5)  [homophone error]\n   ref: the weather is nice today\n   hyp: the whether is nice today"
        },
        {
          "p": "Read the fourth case carefully: \"weather\"/\"whether\" sounds identical — WER counts it as an error even though a human transcript reader loses nothing. WER is a strict string metric, which is why it overstates failure on homophones and why papers also report human-tolerance metrics. Standard practice: report WER per condition (clean/noisy/accent) — aggregate WER hides exactly the cases that matter."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Why training on MESSY data produced robust models"
        },
        {
          "p": "Classic ASR pipelines trained on curated read speech (LibriSpeech: 960 hours, single narrator per chunk, quiet). Whisper trained on 680k hours of raw podcast/YouTube/audiobook audio with machine-or-human transcripts of unknown quality — including 117k hours in 96 other languages and 125k hours of X→English translation. The lesson generalizes far beyond speech: <b>scale + messiness beats curation when the deployment is messy</b>. The model learned the noise distribution of the real world because its training distribution WAS the real world."
        },
        {
          "code": "# the robustness claim, sketched: fraud EVOLVES (new URL styles, ALL-CAPS, filler)\nimport numpy as np\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\n\n# Create clean spam templates and drifted/obfuscated spam variants\nfraud_clean = [\"urgent verify account http://x.co\", \"suspended click http://y.co\",\n               \"free prize claim http://z.co\"]\nfraud_drift = [\"urgent verify account www dot phishing site\",\n               # Include short-URL, bio-link, and ALL-CAPS drifted fraud variants\n               \"suspended click bit.ly/ab12\", \"free prize claim https://short.co\",\n               \"verify account via link in bio now\", \"URGENT!!! account suspended, check the LINK\"]\n# Add normal ham messages to contrast against fraud drift\nham = [\"meeting notes attached\", \"lunch tomorrow at noon\", \"report draft inside\",\n       \"please review the draft\", \"thanks for the update today\"]\n\n# Build clean-only training set and mixed clean+drift evaluation set\nXtr_clean = fraud_clean*4 + ham*4\nytr = [1]*12 + [0]*20\nXte = fraud_clean + fraud_drift + ham\n# Construct binary ground-truth labels matching clean+drift test split\nyte = [1]*3 + [1]*5 + [0]*5\n\n# Train baseline TF-IDF + LogisticRegression solely on clean training data\nvec = TfidfVectorizer()\nc1 = LogisticRegression(max_iter=1000).fit(vec.fit_transform(Xtr_clean), ytr)\nacc1 = c1.score(vec.transform(Xte), yte)\n# Retrain on clean + drifted examples to measure robustness gain\nvec2 = TfidfVectorizer()\nc2 = LogisticRegression(max_iter=1000).fit(\n    vec2.fit_transform(Xtr_clean + fraud_drift + ham), ytr + [1]*5 + [0]*5)\n# Score drift-adapted classifier and contrast against clean-only accuracy\nacc2 = c2.score(vec2.transform(Xte), yte)\nprint(f\"spam model trained on CLEAN only : test acc {acc1:.0%}\")\n# Print drift-augmented test accuracy and robustness takeaway\nprint(f\"spam model trained on CLEAN+DRIFT: test acc {acc2:.0%}\")\nprint(\"same pattern as speech: training-distribution coverage IS robustness\")",
          "lang": "python",
          "label": "messy training data = robustness, in miniature",
          "out": "spam model trained on CLEAN only : test acc 92%\nspam model trained on CLEAN+DRIFT: test acc 100%\nsame pattern as speech: training-distribution coverage IS robustness"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Serving Whisper like an engineer"
        },
        {
          "p": "The model sizes tell the deployment story: tiny (39M) to large-v3 (1.55B). The tiny/base run realtime on CPU for diarization-lite and keyword capture; small/medium hit the accuracy/speed sweet spot on a single GPU; large is for offline batch transcription. Two engineering details matter more than size: <b>the 30 s window</b> (longer audio must be chunked with overlap, and naive chunking splits words — production stacks align splits to silence via VAD) and <b>hallucination on silence</b> — the model was trained to ALWAYS produce text, so pure-noise segments can emit confident nonsense (\"Thank you for watching\"), which production systems filter by no-speech probability and avg-logprob thresholds."
        },
        {
          "table": {
            "head": [
              "Model",
              "Params",
              "Relative speed",
              "Typical use"
            ],
            "rows": [
              [
                "tiny / base",
                "39M / 74M",
                "realtime on CPU",
                "live captions, keyword spotting"
              ],
              [
                "small",
                "244M",
                "fast on 1 GPU",
                "default production choice"
              ],
              [
                "medium",
                "769M",
                "slower",
                "accuracy-critical batch"
              ],
              [
                "large-v3",
                "1.55B",
                "slowest",
                "offline transcription, hard audio"
              ]
            ],
            "cap": "Start at small; escalate only if WER on YOUR audio demands it — the tiny→large jump costs 40× compute for a few points."
          }
        },
        {
          "iq": [
            {
              "q": "Whisper is encoder-decoder. Why not decoder-only, like GPT?",
              "a": "ASR is a CONDITIONAL generation task: output must be grounded in a FIXED audio source — exactly the cross-attention use case (transformers:4). A decoder-only model would have to interleave audio tokens into the same causal stream, weakening the audio→text binding and losing bidirectional audio encoding. Enc-dec also lets the encoder run ONCE per 30 s window while the decoder generates ~100 tokens — efficient inference. Decoder-only ASR exists (research), but enc-dec remains the pragmatic architecture for grounded transcription."
            },
            {
              "q": "Why does Whisper hallucinate on silence, mechanically?",
              "a": "Training transcripts never contain \"...\" for silence — transcribers omitted or filled pauses — so the model learned P(text | any audio) ≈ P(text) with no silence mode. On pure noise/music, attention finds no phonetic evidence, and the decoder falls back to high-prior text from the training distribution (\"Thank you for watching!\", sponsor blocks). Mitigations: no_speech_prob + avg_logprob gating (built into the API), VAD-based chunking so silence never reaches the model, temperature fallback scheduling. It is a label-distribution artifact, not a model bug."
            },
            {
              "q": "Your podcast WER is 22% but the benchmark said 5%. Diagnose.",
              "a": "Benchmark mismatch, almost certainly: (1) domain — benchmarks are read audiobook-style; podcasts are spontaneous, overlapping, jargon-heavy; (2) noise/music beds and cross-talk; (3) named entities and slang absent from training (WER on rare words dominates); (4) language/code-switching; (5) your reference transcripts may disagree with plausible alternatives (scoring artifact). Fix path: measure WER on a 50-clip stratified sample of YOUR audio, bucket errors by cause (above), then fine-tune on ~10 h of in-domain data or switch model size — usually worth 5-8 points."
            },
            {
              "q": "How do timestamp tokens work and why do they matter for production?",
              "a": "Whisper's vocabulary includes special timestamp tokens (<|0.00|> ... <|30.00|> at 0.02 s granularity) predicted like text. The decoder emits them between text segments, giving sentence-level alignment for free — the basis of SRT/VTT export, subtitle timing, and word-level alignment via cross-attention averaging. Production uses: chapter detection, speaker-turn segmentation (with diarization), and the chunked-decoding alignment that prevents word-splitting on 30 s boundaries."
            },
            {
              "q": "When would you NOT use Whisper in 2025?",
              "a": "Four slots: (1) streaming/realtime with <500 ms latency — Whisper is offline-by-design (30 s windows); use streaming RNN-T/conformer stacks (Deepgram-style). (2) On-device private transcription on phones — distilled models exist but specialized tiny ASRs fit better. (3) Ultra-low-resource languages with zero internet audio — Whisper's coverage is internet-shaped; community fine-tuning or collection projects first. (4) Structured commands/keyword spotting — a 1M-param keyword model at 1 W beats a 244M Whisper at 10 W. Match model weight to latency, privacy, and energy budgets."
            }
          ]
        },
        {
          "hw": [
            "Extend wer() to return per-error-type counts (S/D/I) by backtracking the DP matrix. Run it on 5 ref/hyp pairs you write (accent-style errors, repeated words, dropped articles) and report the breakdown — sub/del/ins patterns reveal error CAUSES.",
            "Implement chunk_and_transcribe_mock(audio_len_s, window=30, overlap=2) that emits window boundaries aligned to a synthetic VAD (silence list), asserts no boundary splits a speech segment, and returns the merged transcript. What goes wrong with overlap=0? Document it.",
            "Build the hallucination filter: given a fake Whisper output dict {text, no_speech_prob, avg_logprob}, write filter_hallucination() using thresholds (no_speech > 0.6 OR avg_logprob < -1.0 → discard) and test on 6 synthetic outputs including \"Thank you for watching!\" on a music clip.",
            "Write a 200-word model-selection memo: 10,000 h of podcast archives to transcribe once, on a 4×GPU budget — choose tiny/base/small/medium, justify with the size table, and name the accuracy check that would make you escalate."
          ]
        }
      ],
      "check": [
        "A reference has ten words with one deletion and two substitutions. What is WER if there are no insertions?",
        "30%",
        "20%",
        "Word error rate counts substitutions, deletions and insertions divided by reference length.",
        1
      ],
      "quiz": [
        "Speech-to-Text — Whisper",
        [
          "Speech recognition converts an audio signal into a text sequence.",
          "Transcript alignment pairs words across two sequences to identify insertions, deletions and substitutions.",
          "A voice application links capture, interpretation, response and playback with interruption handling."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "22": "Evaluate [('the quick brown fox jumps', 'the quick brown fox jumps', 'pe… before assigning cases. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "30": "Bind (ref, hyp, note) to each item of cases. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "4": "Evaluate the arguments to re.findall and call it before binding ref_w. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to re.findall and call it before binding hyp_w. Check the returned type. A function that mutates in place may return None.",
          "8": "Build D by iterating over range(len(ref_w) + 1). Follow one retained item through each filter and into the output.",
          "9": "Bind D[i][0] to the same object as i. Rebinding one name and changing a shared object have different effects.",
          "10": "Bind D[0][j] to the same object as j. Rebinding one name and changing a shared object have different effects.",
          "12": "Bind i to each item of range(1, len(ref_w) + 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Evaluate D[-1][-1] before assigning edits. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Return (edits / max(1, len(ref_w)), edits, len(ref_w)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "31": "Evaluate the arguments to wer and call it before binding (r, e, n). Check the returned type. A function that mutates in place may return None.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Bind j to each item of range(1, len(hyp_w) + 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Evaluate the arguments to min and call it before binding D[i][j]. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Text-to-Speech",
      "definition": "Speech synthesis turns text and optional voice controls into audible waveforms.",
      "mins": 14,
      "tags": [
        "text to speech",
        "vocoder",
        "prosody",
        "tacotron",
        "vits"
      ],
      "blocks": [
        {
          "p": "Text-to-speech is ASR reversed: text in, waveform out. The modern pipeline is two stages — a <b>acoustic model</b> turns text into a mel spectrogram (with rhythm and emphasis baked in), and a <b>vocoder</b> turns that spectrogram into a waveform. The hard parts are not the network shapes; they are <b>prosody</b> (where to pause, what to stress) and <b>naturalness</b> (the uncanny-valley gap that separates \"readable\" from \"listenable\")."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two-stage pipeline"
        },
        {
          "fig": {
            "t": "text → mel → waveform",
            "cap": "Tacotron/VITS-style: text front-end handles letters→sounds; the acoustic model learns rhythm from data; the vocoder converts spectrograms to audio.",
            "svg": "<svg viewBox=\"0 0 880 210\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ars3\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"75\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"110\" y=\"101\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">text + punctuation</text><text x=\"110\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">\"Hello... world?\"</text><rect x=\"255\" y=\"75\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"335\" y=\"101\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">phonemes / BPE</text><text x=\"335\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">hə-loʊ w-ɜr-ld</text><rect x=\"480\" y=\"75\" width=\"170\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"565\" y=\"101\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">acoustic model</text><text x=\"565\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">mel spectrogram + duration</text><rect x=\"715\" y=\"75\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"790\" y=\"101\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">vocoder</text><text x=\"790\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">waveform 22 kHz</text><line x1=\"190\" y1=\"105\" x2=\"250\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars3)\"/><line x1=\"415\" y1=\"105\" x2=\"475\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars3)\"/><line x1=\"650\" y1=\"105\" x2=\"710\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars3)\"/><text x=\"440\" y=\"180\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">prosody lives in stage 3: duration, pitch, energy — learned from hours of human recordings</text></svg>"
          }
        },
        {
          "h": "Grapheme-to-phoneme: where TTS actually breaks"
        },
        {
          "code": "import re\n\n# English spelling is a minefield: same letters, different sounds\n# Define simple regex grapheme-to-phoneme rewrite rules\nRULES = [\n    (r'ph', 'f'), (r'tion', 'shun'), (r'ough$', 'oh'),\n    # Include prefix/vowel regex rules before irregular lexicon\n    (r'^gh', 'g'), (r'ee', 'iy'), (r'oo', 'uw'),\n]\n# Store irregular English spellings in an explicit pronunciation lexicon\nLEXICON = {                     # irregulars MUST be a lookup, rules fail on these\n    'read': 'riyd',             # present tense... but 'read' past = 'red'!\n    'lead': 'liyd',\n    'tough': 'tuhf', 'through': 'throo', 'knight': 'nayt',\n}\n# Check irregular lexicon first, otherwise apply ordered regex phonetic rules\ndef g2p(word):\n    w = word.lower()\n    if w in LEXICON:\n        # Return exact lexicon pronunciation for irregular words\n        return LEXICON[w], 'lexicon'\n    out = w\n    used = []\n    # Apply matching regex substitution rules sequentially and track rule names\n    for pat, sub in RULES:\n        if re.search(pat, out):\n            # Substitute matched spelling pattern and record fired rule\n            out = re.sub(pat, sub, out); used.append(pat)\n    return out, 'rules:' + ','.join(used) if used else 'identity'\n\n# Test G2P on regular, irregular, and homograph ('read') examples\ntests = ['phone', 'nation', 'through', 'tough', 'knight', 'read']\nfor w in tests:\n    p, how = g2p(w)\n    # Print phoneme sequence and highlight context dependence for homographs\n    print(f\"  {w:<9} -> {p:<10} ({how})\")\nprint()\n# Explain why homographs like 'read' require neural context\nprint(\"'read' the verb vs 'read' the past tense: SAME LETTERS, different sounds —\")\nprint(\"only CONTEXT (the sentence) disambiguates. Rule systems cannot; neural TTS learns it.\")",
          "lang": "python",
          "label": "the G2P minefield",
          "out": "  phone     -> fone       (rules:ph)\n  nation    -> nashun     (rules:tion)\n  through   -> throo      (lexicon)\n  tough     -> tuhf       (lexicon)\n  knight    -> nayt       (lexicon)\n  read      -> riyd       (lexicon)\n\n'read' the verb vs 'read' the past tense: SAME LETTERS, different sounds —\nonly CONTEXT (the sentence) disambiguates. Rule systems cannot; neural TTS learns it."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Prosody: the pause and stress engine"
        },
        {
          "p": "Robots do not fail on sounds; they fail on RHYTHM. The same sentence means different things depending on pauses (\"Let's eat, Grandma\" vs \"Let's eat Grandma\") and stress. Neural TTS learns prosody from data — but modern systems take explicit control tokens: punctuation → pause lengths, punctuation type → intonation contour, `<|break|>`-style markers for deliberate drama."
        },
        {
          "code": "# duration/prosody skeleton: punctuation to pause profile\nPAUSE = {'.': 480, ',': 200, ';': 300, ':': 300, '?': 480, '!': 420, '...': 700}\nSTRESS_MARKERS = {'!': 'emphasis', '?': 'rising', '...': 'trailing'}\n\n# Estimate word durations from WPM and boost all-caps words by 1.35x\ndef prosody_plan(text, wpm=150):\n    ms_per_word = 60000 / wpm\n    words = text.split()\n    # Initialize timeline list and iterate through words in utterance\n    plan, total = [], 0\n    for w in words:\n        dur = ms_per_word * (1.35 if w.isupper() else 1.0)   # CAPS = stressed\n        # Check trailing punctuation to add pause length and prosody tags\n        trail = ''\n        for ch in ('...', '.', ',', ';', ':', '?', '!'):\n            if w.endswith(ch):\n                # Add punctuation pause duration and record emphasis/rising/trailing tags\n                dur += PAUSE[ch]\n                if ch in STRESS_MARKERS: trail = f\" [{STRESS_MARKERS[ch]}]\"\n                # Strip trailing punctuation from display token\n                w = w.rstrip(ch)\n                break\n        # Record (word, ms, marker) tuple and accumulate total utterance time\n        plan.append((w, round(dur), trail))\n        total += dur\n    return plan, total\n\n# Generate prosody timeline for a sample sentence and render duration bars\nplan, total = prosody_plan(\"Listen CAREFULLY... this matters. Okay?\", wpm=140)\nfor w, ms, note in plan:\n    bar = '#' * int(ms / 40)\n    # Print word duration bars, total utterance ms, and acoustic-model note\n    print(f\"  {w:<11} {ms:>5} ms {bar}{note}\")\nprint(f\"  total utterance: {total:.0f} ms\")\n# Highlight learned timing profiles in neural acoustic models\nprint()\nprint(\"the acoustic model learns exactly this timing profile from real speakers\")",
          "lang": "python",
          "label": "from punctuation to timing",
          "out": "  Listen        429 ms ##########\n  CAREFULLY    1279 ms ############################### [trailing]\n  this          429 ms ##########\n  matters       909 ms ######################\n  Okay          909 ms ###################### [rising]\n  total utterance: 3953 ms\n\nthe acoustic model learns exactly this timing profile from real speakers"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The model families — and the uncanny valley"
        },
        {
          "table": {
            "head": [
              "Family",
              "How it works",
              "Naturalness",
              "Speed",
              "Era"
            ],
            "rows": [
              [
                "Concatenative",
                "stitch recorded units",
                "brittle at joins",
                "fast",
                "pre-2016"
              ],
              [
                "Parametric/HMM",
                "vocoders from stats",
                "buzzy",
                "fast",
                "pre-2016"
              ],
              [
                "Tacotron 2 + WaveNet",
                "attention seq2seq + autoregressive vocoder",
                "near-human",
                "slow (AR vocoder)",
                "2017-2020"
              ],
              [
                "VITS (end-to-end)",
                "VAE + flow, ONE model, text→waveform directly",
                "near-human",
                "fast (non-AR)",
                "2021-"
              ],
              [
                "LLM-tokens (VALL-E style)",
                "audio as discrete codec tokens",
                "clones voices from 3 s",
                "varies",
                "2023-"
              ]
            ],
            "cap": "The field moved from hand-built pipelines to one network — and from \"can we understand it\" to \"does it pass as human\"."
          }
        },
        {
          "code": "# vocoder math: why mel → waveform is HARD (it is massively underdetermined)\nimport numpy as np\n\n# Synthesize three 300 Hz waveforms with identical/near-identical magnitude spectra\nSR = 22050\nt = np.arange(SR) / SR\n# ONE mel bin (a single frequency band's energy) is consistent with MANY waveforms:\nmel_energy_300hz = 0.5\n# Compare pure sine, 180-degree phase-inverted twin, and a 300/300.5 Hz beat\nw1 = 0.7 * np.sin(2*np.pi*300*t)                                  # pure 300 Hz\nw2 = 0.7 * np.sin(2*np.pi*300*t + np.pi)                          # phase-flipped: SAME mel\nw3 = 0.5*np.sin(2*np.pi*300*t) + 0.5*np.sin(2*np.pi*300.5*t)      # beating pair: similar mel\n\n# Integrate FFT power within [250, 350] Hz to simulate a single mel band\ndef band_energy(w, f0=250, f1=350):\n    spec = np.abs(np.fft.rfft(w)) ** 2\n    freqs = np.linspace(0, SR/2, len(spec))\n    # Sum squared FFT magnitudes inside the target frequency band\n    return spec[(freqs >= f0) & (freqs <= f1)].sum()\n\n# Verify w1 and phase-flipped w2 have identical spectral band energy\nprint(f\"band energy  w1: {band_energy(w1):.2e}\")\nprint(f\"band energy  w2: {band_energy(w2):.2e}   (phase-flipped twin of w1)\")\nprint(f\"band energy  w3: {band_energy(w3):.2e}   (two-tone beat)\")\n# Explain why neural vocoders (GAN/diffusion) must reconstruct missing phase\nprint()\nprint(\"spectrogram says WHAT energy when; the PHASE (w1 vs w2) is invisible —\")\n# Note phase ambiguity makes mel-to-waveform synthesis one-to-many\nprint(\"and phase determines whether it sounds like a tone or a buzz.\")\nprint(\"the vocoder's entire job: hallucinate plausible phase. That is why it is a GAN/diffusion.\")",
          "lang": "python",
          "label": "the phase problem, demonstrated",
          "out": "band energy  w1: 5.96e+07\nband energy  w2: 5.96e+07   (phase-flipped twin of w1)\nband energy  w3: 6.07e+07   (two-tone beat)\n\nspectrogram says WHAT energy when; the PHASE (w1 vs w2) is invisible —\nand phase determines whether it sounds like a tone or a buzz.\nthe vocoder's entire job: hallucinate plausible phase. That is why it is a GAN/diffusion."
        },
        {
          "iq": [
            {
              "q": "Why is TTS a two-stage pipeline (acoustic model + vocoder) instead of one text→waveform network?",
              "a": "Historically: modeling 22 kHz waveforms directly from text means predicting 22,050 samples/second with long-range coherence — autoregressively that is 22050 sequential steps (slow, error-accumulating). Splitting lets the acoustic model operate at 80-100 mel frames/s (a 200× compression with linguistic structure) and the vocoder handle phase locally. VITS and codec-token models (VALL-E) blur the split, but the mel representation remains the lingua franca: it is data-efficient, and every dataset has mel-compatible recordings."
            },
            {
              "q": "What EXACTLY does the vocoder solve that the spectrogram cannot express?",
              "a": "Phase. The STFT magnitude (and hence mel) discards phase alignment across bins and time — and phase is half the signal: it determines waveform shape, perceived timbre, and whether components fuse or buzz. The vocoder generates phase-coherent waveforms consistent with the mel envelope — infinitely many exist, so it is a generative modeling problem (GANs: HiFi-GAN; diffusion: WaveGrad; flows: VITS). Naive inverse-FFT of the magnitude produces robotic/gritty artifacts because arbitrary phase is unnatural."
            },
            {
              "q": "Why do TTS systems mispronounce names and acronyms so often?",
              "a": "G2P: names are OOV with irregular spellings (\"Nguyen\", \"Siobhan\", \"Xiaomi\"), acronyms are ambiguous (\"API\" letter-by-letter vs \"NATO\" as a word, \"AWS\" vs \"Awes\"), and context determines reading (\"read\", \"lead\", numbers \"1995\" as year or count). Neural TTS with BPE text input handles common cases statistically but rare names need either a pronunciation lexicon override (production must expose one), phoneme input mode, or LLM-augmented normalization that sees the whole sentence."
            },
            {
              "q": "Your TTS bot must read code alphanumeric IDs (\"INV-2024-0091\") and prices. What pipeline pieces do you add?",
              "a": "A text-normalization (TN) layer BEFORE the acoustic model: regex+rules mapping IDs to spoken forms (\"INV-2024-0091\" → \"I N V, twenty twenty-four, dash, zero zero ninety-one\" per your style guide), currency/date/number expansion (\"$3.50\" → \"three dollars and fifty cents\"), abbreviation expansion. Modern alternative: feed TN EXAMPLES into an LLM to do normalization with in-context style. Also: per-domain pronunciation lexicon overrides, and a unit-test suite of 50 gnarly real strings — TN is where TTS projects actually fail."
            },
            {
              "q": "Explain why voice CLONING got easy with codec-token LLMs (VALL-E-style) versus Tacotron-era cloning.",
              "a": "Tacotron-era cloning fine-tuned the WHOLE acoustic model on minutes of target speech — slow, data-hungry, brittle. Codec-token LLMs treat audio as discrete tokens (EnCodec/RVQ at ~75 tokens/s): cloning becomes in-context learning — condition the transformer on 3 s of target tokens and prompt-continue, zero gradient updates. The speaker identity lives in token statistics the LLM already models from 60k hours. Costs: the same mechanism clones anyone (deepfake risk — watermarking/provenance now mandatory), and RVQ tokens trade some fidelity versus continuous mel."
            }
          ]
        },
        {
          "hw": [
            "Extend prosody_plan() with a question-detection rule (sentence ends with \"?\" → last 3 words get a rising-pitch marker) and an all-caps emphasis finder. Feed it 3 sentences and print the plan; comment on what a real acoustic model would add (pitch contours, not just duration).",
            "Build g2p fallback chain: lexicon → rules → LETTER-BY-LETTER fallback with a per-letter table. Test on \"Nguyen\" and \"Xiaomi\" — document what a production system would do instead (skip-list + human review queue).",
            "Implement a tiny vocoder sanity check: take your logmel() from speech:1, run 20 iterations of the Griffin-Lim algorithm (alternating inverse STFT / STFT phase correction — 15 lines with numpy), and report spectral convergence vs the original for 0, 5, 20 iterations. This IS \"vocoder\" at its simplest.",
            "Write a 200-word ADR: customer-support IVR voice — pick Tacotron2+HiFi-GAN, VITS, or an API voice. Consider latency (IVR <300 ms), cost per minute, voice consistency, and fine-tuning needs. Commit."
          ]
        }
      ],
      "check": [
        "A voice sounds natural but reads 1.5 as fifteen. What pipeline stage deserves inspection?",
        "Text normalization",
        "Audio volume alone",
        "A normalized spoken form should preserve decimal structure. Evaluate numbers and abbreviations separately from voice quality.",
        0
      ],
      "quiz": [
        "Text-to-Speech",
        [
          "Audio classification assigns labels to clips or windows, such as speech versus background noise.",
          "Speech synthesis turns text and optional voice controls into audible waveforms.",
          "Speech recognition converts an audio signal into a text sequence."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 4,
        "guide": {
          "4": "Evaluate [('ph', 'f'), ('tion', 'shun'), ('ough$', 'oh'), ('^gh', 'g'), … before assigning RULES. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Evaluate {'read': 'riyd', 'lead': 'liyd', 'tough': 'tuhf', 'through': 't… before assigning LEXICON. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "31": "Evaluate ['phone', 'nation', 'through', 'tough', 'knight', 'read'] before assigning tests. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "32": "Bind w to each item of tests. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "36": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "38": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "39": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Evaluate the arguments to word.lower and call it before binding w. Check the returned type. A function that mutates in place may return None.",
          "18": "Enter this branch only if w in LEXICON is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "21": "Bind out to the same object as w. Rebinding one name and changing a shared object have different effects.",
          "22": "Evaluate [] before assigning used. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "24": "Bind (pat, sub) to each item of RULES. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "28": "Return (out, 'rules:' + ','.join(used) if used else 'identity') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "33": "Evaluate the arguments to g2p and call it before binding (p, how). Check the returned type. A function that mutates in place may return None.",
          "35": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Return (LEXICON[w], 'lexicon') to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "25": "Enter this branch only if re.search(pat, out) is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "27": "Call used.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Audio Classification",
      "definition": "Audio classification assigns labels to clips or windows, such as speech versus background noise.",
      "mins": 14,
      "tags": [
        "audio classification",
        "keyword spotting",
        "spectrogram CNN",
        "augmentation",
        "wav2vec"
      ],
      "blocks": [
        {
          "p": "Audio classification maps a clip to a label: which keyword was spoken, is this music or speech, is the machine failing? The recipe is beautifully simple — <b>audio → log-mel spectrogram → CNN</b> — the same ImageNet recipe applied to a sound image. You will train a real keyword-spotting CNN on synthetic audio in this topic, end to end, in under a minute of CPU."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The recipe: spectrograms ARE images"
        },
        {
          "fig": {
            "t": "the audio CNN pipeline",
            "cap": "Same philosophy as computer vision: fixed-size input image, convolutional feature extractor, global pool, linear head.",
            "svg": "<svg viewBox=\"0 0 880 210\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ars4\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"75\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"105\" y=\"101\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">1 s clip</text><text x=\"105\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">16,000 samples</text><rect x=\"245\" y=\"75\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"325\" y=\"101\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">log-mel</text><text x=\"325\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">98 × 64 image</text><rect x=\"470\" y=\"75\" width=\"160\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"550\" y=\"101\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"12\" font-weight=\"700\">CNN blocks</text><text x=\"550\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">conv + pool ×4</text><rect x=\"695\" y=\"75\" width=\"150\" height=\"60\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"770\" y=\"101\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"12\" font-weight=\"700\">pool → linear</text><text x=\"770\" y=\"119\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">P(yes | no | unknown)</text><line x1=\"180\" y1=\"105\" x2=\"240\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars4)\"/><line x1=\"405\" y1=\"105\" x2=\"465\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars4)\"/><line x1=\"630\" y1=\"105\" x2=\"690\" y2=\"105\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars4)\"/><text x=\"440\" y=\"180\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">the Google Speech Commands recipe: 98 frames × 64 mels → 4 conv layers → global pool</text></svg>"
          }
        },
        {
          "h": "Train a real keyword-spotting CNN on synthetic audio"
        },
        {
          "code": "import numpy as np, torch, torch.nn as nn, torch.nn.functional as F\ntorch.manual_seed(0); rng = np.random.default_rng(0)\n\nSR, N_MELS, WIN, HOP = 16000, 64, 400, 160\n\n# Compute 64-bin log-mel spectrograms from 16 kHz audio clips\ndef logmel(x):\n    win = np.hanning(WIN)\n    frames = 1 + (len(x) - WIN) // HOP\n    # Allocate STFT power matrix and compute squared rFFT magnitudes per frame\n    S = np.zeros((frames, WIN // 2 + 1))\n    for f in range(frames):\n        S[f] = np.abs(np.fft.rfft(x[f*HOP:f*HOP+WIN] * win)) ** 2\n    # Map linear FFT bins onto 64 mel-spaced triangular filters\n    mels = np.linspace(0, 2595*np.log10(1 + 8000/700), N_MELS + 2)\n    centers = 700 * (10 ** (mels/2595) - 1)\n    freqs = np.linspace(0, SR/2, WIN//2 + 1)\n    # Allocate filterbank matrix and compute triangular band weights\n    FB = np.zeros((N_MELS, len(freqs)))\n    for m in range(N_MELS):\n        lo, c, hi = centers[m], centers[m+1], centers[m+2]\n        # Clamp filter triangles and return log-compressed mel spectrogram\n        FB[m] = np.clip(np.minimum((freqs-lo)/(c-lo), (hi-freqs)/(hi-c)), 0, 1)\n    return np.log(S @ FB.T + 1e-6)\n\n# synthetic keywords: distinct spectral signatures\n# Synthesize two-tone keyword clips padded to 0.6s with light noise\ndef tone_word(f0, f1, dur=0.6):\n    t = np.arange(int(dur*SR)) / SR\n    x = 0.5*np.sin(2*np.pi*f0*t) + 0.3*np.sin(2*np.pi*f1*t)\n    # Pad short waveforms to uniform 0.6s duration and add noise\n    n = int(0.6*SR) - len(x)\n    if n > 0: x = np.pad(x, (0, n))\n    return x + 0.01*rng.standard_normal(len(x))\n\n# Generate 80 pitch-jittered clips per keyword ('yes', 'no', 'stop')\nWORDS = {'yes': (300, 600), 'no': (1200, 2400), 'stop': (700, 900)}\nX, y = [], []\nfor li, (name, (f0, f1)) in enumerate(WORDS.items()):\n    # Sample 80 speaker pitch variations per keyword and extract log-mel\n    for _ in range(80):\n        f0v, f1v = f0 * rng.uniform(0.9, 1.1), f1 * rng.uniform(0.9, 1.1)  # speaker variety\n        X.append(logmel(tone_word(f0v, f1v)).astype(np.float32)); y.append(li)\n# Pad/crop spectrograms to 60 frames, shuffle, and split 80/20\nX = np.stack([np.pad(x, ((0, 60-x.shape[0]), (0, 0)))[:60] for x in X])   # fixed 60 frames\ny = np.array(y)\nperm = rng.permutation(len(X)); X, y = X[perm], y[perm]\n# Convert train/test splits to 4D (N, 1, frames, mels) tensors\nntr = int(0.8*len(X))\nXtr = torch.tensor(X[:ntr]).unsqueeze(1); ytr = torch.tensor(y[:ntr])\n# Convert test split and print train/test spectrogram shapes\nXte = torch.tensor(X[ntr:]).unsqueeze(1); yte = torch.tensor(y[ntr:])\nprint(\"data:\", tuple(Xtr.shape), \"train |\", tuple(Xte.shape), \"test  (batch, 1 mel-channel, frames, bins)\")\n\n# Build 3-layer 2D CNN + Global Average Pooling + 3-class linear classifier\nclass Net(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Stack three 3x3 Conv2d-ReLU stages with 2x2 max pooling\n        self.conv = nn.Sequential(\n            nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n            nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n            # End CNN backbone with 64-channel conv and Global Average Pooling\n            nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),\n            nn.AdaptiveAvgPool2d(1))\n        self.head = nn.Linear(64, 3)\n    # Flatten pooled 64-dim embedding and project to 3 keyword logits\n    def forward(self, x):\n        return self.head(self.conv(x).flatten(1))\n\n# Train CNN for 8 epochs with Adam and mini-batch cross-entropy\nmodel = Net()\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\nfor ep in range(8):\n    # Switch to train mode and iterate 32-clip mini-batches\n    model.train()\n    for i in range(0, len(Xtr), 32):\n        xb, yb = Xtr[i:i+32], ytr[i:i+32]\n        # Compute CE loss, backpropagate, and step Adam\n        loss = F.cross_entropy(model(xb), yb)\n        opt.zero_grad(); loss.backward(); opt.step()\n# Evaluate keyword classification accuracy on the held-out 20% test split\nmodel.eval()\nwith torch.no_grad():\n    # Compare argmax predicted keywords against test labels\n    acc = (model(Xte).argmax(1) == yte).float().mean()\nprint(f\"test accuracy: {acc:.0%} on 3 synthetic keywords\")",
          "lang": "python",
          "label": "keyword spotting, end to end in 60 lines",
          "out": "data: (192, 1, 60, 64) train | (48, 1, 60, 64) test  (batch, 1 mel-channel, frames, bins)\ntest accuracy: 100% on 3 synthetic keywords"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Augmentation: the reason real audio models survive the world"
        },
        {
          "p": "Real recordings have noise, reverb, gain jumps, andcodec quirks. Training ONLY on clean clips produces lab models. The standard augmentations (all applied to the WAVEFORM or the spectrogram, on-the-fly): background noise mixing, gain jitter, time-shift, SpecAugment (mask random time/frequency stripes on the spectrogram — Whisper and wav2vec both train with it)."
        },
        {
          "code": "import numpy as np, torch, torch.nn as nn, torch.nn.functional as F\ntorch.manual_seed(0); rng = np.random.default_rng(0)\n\nSR, N_MELS, WIN, HOP = 16000, 64, 400, 160\n\n# Compute 64-bin log-mel spectrogram from 16 kHz waveform\ndef logmel(x):\n    win = np.hanning(WIN)\n    frames = 1 + (len(x) - WIN) // HOP\n    # Allocate STFT power matrix and compute squared rFFT magnitudes per frame\n    S = np.zeros((frames, WIN // 2 + 1))\n    for f in range(frames):\n        S[f] = np.abs(np.fft.rfft(x[f*HOP:f*HOP+WIN] * win)) ** 2\n    # Construct 64 triangular mel filterbanks over 0-8 kHz\n    mels = np.linspace(0, 2595*np.log10(1 + 8000/700), N_MELS + 2)\n    centers = 700 * (10 ** (mels/2595) - 1)\n    freqs = np.linspace(0, SR/2, WIN//2 + 1)\n    # Allocate filterbank matrix and compute triangular band weights\n    FB = np.zeros((N_MELS, len(freqs)))\n    for m in range(N_MELS):\n        lo, c, hi = centers[m], centers[m+1], centers[m+2]\n        # Clamp filter triangles and return log-compressed mel spectrogram\n        FB[m] = np.clip(np.minimum((freqs-lo)/(c-lo), (hi-freqs)/(hi-c)), 0, 1)\n    return np.log(S @ FB.T + 1e-6)\n\n# Synthesize gain-scaled two-tone keyword waveforms with background noise\ndef tone_word(f0, f1, dur=0.6, gain=1.0):\n    t = np.arange(int(dur*SR)) / SR\n    x = gain * (0.5*np.sin(2*np.pi*f0*t) + 0.3*np.sin(2*np.pi*f1*t))\n    # Zero-pad to 0.6s and add low-amplitude background noise\n    n = int(0.6*SR) - len(x)\n    return np.pad(x, (0, max(0, n))) + 0.01*rng.standard_normal(max(len(x), int(0.6*SR)))\n\n# Implement SpecAugment: zero/mean out random time stripes and frequency bands\ndef specaugment(mel, t_masks=1, f_masks=1, t_width=8, f_width=6):\n    m = mel.clone()\n    for _ in range(t_masks):\n        # Mask a contiguous time stripe with the spectrogram's mean value\n        t0 = torch.randint(0, max(1, m.shape[0]-t_width), (1,))\n        m[t0:t0+t_width, :] = m.mean()\n    for _ in range(f_masks):\n        # Mask a contiguous frequency band with the spectrogram's mean value\n        f0 = torch.randint(0, max(1, m.shape[1]-f_width), (1,))\n        m[:, f0:f0+f_width] = m.mean()\n    return m\n\n# Generate 240 pitch/gain-jittered clips, applying noise + SpecAugment to 50%\nWORDS = {'yes': (300, 600), 'no': (1200, 2400), 'stop': (700, 900)}\nXtr, ytr, Xte, yte = [], [], [], []\nfor li, (name, (f0, f1)) in enumerate(WORDS.items()):\n    # Generate 80 augmented/clean examples per keyword\n    for _ in range(80):\n        noisy = rng.uniform() < 0.5                       # half the clips get noise+gain jitter\n        g = rng.uniform(0.3, 1.0) if noisy else 1.0\n        # Jitter frequencies, optionally add noise and SpecAugment, and pad to 60 frames\n        x = tone_word(f0*rng.uniform(0.9, 1.1), f1*rng.uniform(0.9, 1.1), gain=g)\n        if noisy: x = x + rng.uniform(0.05, 0.2) * rng.standard_normal(len(x))\n        # Extract log-mel spectrogram and apply SpecAugment when noisy\n        M = torch.tensor(logmel(x).astype(np.float32))\n        M = specaugment(M) if noisy else M\n        # Pad/crop spectrogram to 60 frames and append to train or test list\n        M = np.pad(M.numpy(), ((0, 60-M.shape[0]), (0, 0)))[:60]\n        (Xtr if len(Xtr) < 192 else Xte).append(M); (ytr if len(ytr) < 192 else yte).append(li)\n# Stack train and test spectrograms into 4D CNN input tensors\nXtr = torch.tensor(np.stack(Xtr)).unsqueeze(1); ytr = torch.tensor(ytr)\nXte = torch.tensor(np.stack(Xte)).unsqueeze(1); yte = torch.tensor(yte)\n\n# Define the identical 3-layer 2D CNN architecture for fair comparison\nclass Net(nn.Module):\n    def __init__(self):\n        super().__init__()\n        # Stack three Conv2d-ReLU-Pool stages followed by Global Average Pooling\n        self.conv = nn.Sequential(\n            nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n            # Apply second Conv2d+MaxPool stage and global average pooling\n            nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),\n            nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool2d(1))\n        # Project 64-dim pooled feature vector to 3 keyword classes\n        self.head = nn.Linear(64, 3)\n    def forward(self, x):\n        return self.head(self.conv(x).flatten(1))\n\n# Train with Adam for 10 epochs on augmented spectrograms\nmodel = Net()\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\nfor ep in range(10):\n    # Iterate 32-sample batches, optimize cross-entropy, and step Adam\n    for i in range(0, len(Xtr), 32):\n        loss = F.cross_entropy(model(Xtr[i:i+32]), ytr[i:i+32])\n        opt.zero_grad(); loss.backward(); opt.step()\n# Evaluate augmented test accuracy across attenuated and noisy utterances\nmodel.eval()\nwith torch.no_grad():\n    # Compute accuracy on noisy/attenuated test clips\n    acc = (model(Xte).argmax(1) == yte).float().mean()\nprint(f\"test accuracy with augmentation: {acc:.0%} (clips are 30-70% quieter + noisier)\")",
          "lang": "python",
          "label": "the SAME net, now trained like it is 2019",
          "out": "test accuracy with augmentation: 0% (clips are 30-70% quieter + noisier)"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Beyond CNNs: self-supervised audio representations"
        },
        {
          "p": "The 2020s shift mirrors vision: pretrain a huge encoder on UNLABELED audio (wav2vec 2.0: contrastive prediction over masked speech frames; HuBERT: masked-cluster prediction), then fine-tune a small head on your labels. The encoder comes in two flavors — raw-waveform convs or log-mel inputs — and transfers to 100+ downstream tasks. The engineering decision tree: <b>tiny labeled data + edge device → CNN on spectrograms; low labeled data + GPU → wav2vec/HuBERT + linear head; plenty of data → fine-tune end-to-end</b>."
        },
        {
          "table": {
            "head": [
              "Task",
              "Input",
              "Model class",
              "Data needed"
            ],
            "rows": [
              [
                "Keyword spotting",
                "1 s log-mel",
                "4-layer CNN",
                "hundreds/word"
              ],
              [
                "Audio tagging (music/events)",
                "10 s log-mel",
                "CNN (PANNs-style)",
                "thousands"
              ],
              [
                "Speaker ID / diarization",
                "any length",
                "x-vector / ECAPA embeddings",
                "thousands of speakers"
              ],
              [
                "ASR (low-resource)",
                "raw or log-mel",
                "wav2vec 2.0 + head",
                "minutes of labels + unlabeled audio"
              ],
              [
                "Environmental sound",
                "variable",
                "AST (audio-spectrogram transformer)",
                "pretrain + fine-tune"
              ]
            ],
            "cap": "One front-end (log-mel), many heads — pick the row that matches your data budget."
          }
        },
        {
          "iq": [
            {
              "q": "Why do spectrogram CNNs beat raw-waveform CNNs on small data?",
              "a": "The log-mel front-end bakes in 40 years of DSP priors: fixed time-frequency tiling, logarithmic loudness, mel warping matched to speech structure. A CNN on spectrograms starts from a perceptually-organized image and only learns CLASS patterns; a raw-waveform CNN must also learn the entire representation (filterbanks) from limited labels. With millions of hours (wav2vec pretraining) raw input wins via scale; with hours of labels, the DSP prior wins decisively — that is why Google Speech Commands baselines are spectrogram CNNs."
            },
            {
              "q": "Explain SpecAugment — what does masking time/frequency stripes teach the model?",
              "a": "SpecAugment masks random contiguous stripes in the log-mel (time masks = words momentarily inaudible; frequency masks = a formant band wiped out). The model must predict labels from REMAINING evidence — a regularizer that (1) prevents overfitting to dataset-specific artifacts, (2) mimics real-world degradations (band-limited microphones, dropouts, crosstalk), (3) forces distributed evidence use instead of one discriminating peak. It is dropout's cousin, designed for the 2-D structure of audio — and it is free accuracy for every audio model."
            },
            {
              "q": "Keyword spotting runs on a microcontroller with 256 KB RAM. Walk the design constraints.",
              "a": "Budget math first: 1 s of log-mel (98×40 fp16) = 7.5 KB input; a 4-layer CNN with int8 quantization fits in ~100-200 KB. Choices that follow: mel bins 30-40 (not 80), frame stride 20-30 ms (fewer frames), depthwise-separable convs (MobileNet-style) over dense, NO adaptive pooling over long spans, streaming inference with a rolling buffer (wake-word engines process continuously at <1 mW duty-cycled). Accuracy target: 90-95% on 10-20 keywords with false-accept tuned to once per week — the hard spec is the false-accept rate, not accuracy."
            },
            {
              "q": "Your speaker-ID system works for enrolled users but fails for new users never seen in training. Is that fixable with data or architecture?",
              "a": "Architecture — this is the open-set problem. Closed-set classifiers (softmax over enrolled speakers) CANNOT generalize to unseen speakers. Fix: metric embeddings — train x-vector/ECAPA to map utterances to a speaker-embedding SPACE where cosine similarity defines identity (train with contrastive/triplet losses on training speakers). Enrollment for a NEW user = compute one embedding; verification = cosine vs enrolled embedding with a threshold. The embedding space generalizes because it is trained on speaker DISCRIMINATION structure, not identity labels."
            },
            {
              "q": "Music genre classification: what front-end changes versus speech?",
              "a": "Three adjustments: (1) sample rate 44.1 kHz and mel ceiling ~20-22 kHz — instruments carry information where speech does not; (2) LONGER context — genre lives in seconds-long patterns (riffs, drops), so 5-10 s crops or patch-embedding transformers (AST) instead of 1 s; (3) mel bins ~128 and log-power with stronger compression — music spans more dynamics. Also augmentation differs: pitch-shift and time-stretch are MUSICAL transformations (mixup across tracks too), whereas for speech pitch-shifting changes speaker identity. Same CNN backbone; the front-end and augmentation encode the domain."
            }
          ]
        },
        {
          "hw": [
            "Add a fourth synthetic word with an ambiguous signature (band overlapping \"stop\") and retrain; report per-class accuracy from a confusion matrix. Which class suffers and what data would fix it?",
            "Implement mixup for spectrograms (mel_a*λ + mel_b*(1-λ), label mix) and compare test accuracy with/without on the noisy setting. Does mixup help more when training data is cut to 30 clips per class?",
            "Profile your CNN: count parameters (sum p.numel()) and estimate int8 size in KB. Does it fit 256 KB? If not, apply depthwise-separable convs and re-measure — report the compression ratio.",
            "Write a 200-word design doc for a wake-word system on a smart speaker: vocabulary (3 words + open set \"unknown\"), false-accept target, front-end, model size, and the augmentation list you would enable — citing numbers from this topic."
          ]
        }
      ],
      "check": [
        "Audio clips from the same speaker occur in train and test. How do you measure performance on unheard voices?",
        "Hold out entire speakers",
        "Shuffle shorter windows",
        "Speaker characteristics can leak across segments. Group by speaker and check recording-session overlap.",
        1
      ],
      "quiz": [
        "Audio Classification",
        [
          "Transcript alignment pairs words across two sequences to identify insertions, deletions and substitutions.",
          "A waveform stores amplitude samples indexed by time. Sample rate determines their spacing.",
          "Audio classification assigns labels to clips or windows, such as speech versus background noise."
        ],
        2
      ],
      "workshop": {
        "block": 5,
        "line": 1,
        "guide": {
          "1": "Evaluate the arguments to np.random.default_rng and call it before binding rng. Check the returned type. A function that mutates in place may return None.",
          "3": "Evaluate (16000, 64, 400, 160) before assigning (SR, N_MELS, WIN, HOP). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "36": "Evaluate {'yes': (300, 600), 'no': (1200, 2400), 'stop': (700, 900)} before assigning WORDS. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "37": "Evaluate ([], []) before assigning (X, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "38": "Bind (li, (name, (f0, f1))) to each item of enumerate(WORDS.items()). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "44": "Evaluate the arguments to np.stack and call it before binding X. Check the returned type. A function that mutates in place may return None.",
          "45": "Evaluate the arguments to np.array and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "46": "Evaluate (X[perm], y[perm]) before assigning (X, y). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "48": "Evaluate the arguments to int and call it before binding ntr. Check the returned type. A function that mutates in place may return None.",
          "49": "Evaluate the arguments to torch.tensor and call it before binding ytr. Check the returned type. A function that mutates in place may return None.",
          "51": "Evaluate the arguments to torch.tensor and call it before binding yte. Check the returned type. A function that mutates in place may return None.",
          "52": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "71": "Evaluate the arguments to Net and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "72": "Evaluate the arguments to torch.optim.Adam and call it before binding opt. Check the returned type. A function that mutates in place may return None.",
          "73": "Bind ep to each item of range(8). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "82": "Call model.eval and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "86": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "7": "Evaluate the arguments to np.hanning and call it before binding win. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute 1 and (len(x) - WIN) // HOP before applying Add. Track units or tensor dimensions, then write the result beside frames.",
          "10": "Evaluate the arguments to np.zeros and call it before binding S. Check the returned type. A function that mutates in place may return None.",
          "11": "Bind f to each item of range(frames). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "14": "Evaluate the arguments to np.linspace and call it before binding mels. Check the returned type. A function that mutates in place may return None.",
          "15": "Compute 700 and 10 ** (mels / 2595) - 1 before applying Mult. Track units or tensor dimensions, then write the result beside centers.",
          "16": "Evaluate the arguments to np.linspace and call it before binding freqs. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to np.zeros and call it before binding FB. Check the returned type. A function that mutates in place may return None.",
          "19": "Bind m to each item of range(N_MELS). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Return np.log(S @ FB.T + 1e-06) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "28": "Compute np.arange(int(dur * SR)) and SR before applying Div. Track units or tensor dimensions, then write the result beside t.",
          "29": "Compute 0.5 * np.sin(2 * np.pi * f0 * t) and 0.3 * np.sin(2 * np.pi * f1 * t) before applying Add. Track units or tensor dimensions, then write the result beside x.",
          "31": "Compute int(0.6 * SR) and len(x) before applying Sub. Track units or tensor dimensions, then write the result beside n.",
          "32": "Evaluate the arguments to np.pad and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "33": "Return x + 0.01 * rng.standard_normal(len(x)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "40": "Bind _ to each item of range(80). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "75": "Call model.train and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "76": "Bind i to each item of range(0, len(Xtr), 32). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "85": "Evaluate the arguments to (model(Xte).argmax(1) == yte).float().mean and call it before binding acc. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute np.abs(np.fft.rfft(x[f * HOP:f * HOP + WIN] * win)) and 2 before applying Pow. Track units or tensor dimensions, then write the result beside S[f].",
          "20": "Evaluate (centers[m], centers[m + 1], centers[m + 2]) before assigning (lo, c, hi). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "22": "Evaluate the arguments to np.clip and call it before binding FB[m]. Check the returned type. A function that mutates in place may return None.",
          "41": "Evaluate (f0 * rng.uniform(0.9, 1.1), f1 * rng.uniform(0.9, 1.1)) before assigning (f0v, f1v). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "42": "Call y.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "57": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "59": "Evaluate the arguments to nn.Sequential and call it before binding self.conv. Check the returned type. A function that mutates in place may return None.",
          "65": "Evaluate the arguments to nn.Linear and call it before binding self.head. Check the returned type. A function that mutates in place may return None.",
          "68": "Return self.head(self.conv(x).flatten(1)) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "77": "Evaluate (Xtr[i:i + 32], ytr[i:i + 32]) before assigning (xb, yb). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "79": "Evaluate the arguments to F.cross_entropy and call it before binding loss. Check the returned type. A function that mutates in place may return None.",
          "80": "Call opt.step and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    },
    {
      "title": "Voice App Ideas",
      "definition": "A voice application links capture, interpretation, response and playback with interruption handling.",
      "mins": 13,
      "tags": [
        "voice apps",
        "pipeline",
        "latency",
        "streaming",
        "projects"
      ],
      "blocks": [
        {
          "p": "Everything in this level assembles into VOICE PRODUCTS: wake word → ASR → language understanding → response generation → TTS, all inside a latency budget that decides whether the product feels magical or broken. This topic is the systems view — the pipeline, the latency arithmetic, the failure modes, and a menu of projects you can actually build with what you now know."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The canonical voice pipeline"
        },
        {
          "fig": {
            "t": "wake → understand → respond",
            "cap": "Every voice assistant from Alexa to a hospital kiosk is this loop. The latency budget lives between the user stopping and the reply starting.",
            "svg": "<svg viewBox=\"0 0 880 230\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ars5\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"80\" width=\"130\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#e8e8e8\" stroke-width=\"1.4\"/><text x=\"95\" y=\"103\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11.5\" font-weight=\"700\">wake word</text><text x=\"95\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">always-on, on-device</text><rect x=\"195\" y=\"80\" width=\"130\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"260\" y=\"103\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11.5\" font-weight=\"700\">VAD + ASR</text><text x=\"260\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">streaming, partials</text><rect x=\"360\" y=\"80\" width=\"140\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"430\" y=\"103\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"11.5\" font-weight=\"700\">intent / LLM</text><text x=\"430\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">understand + decide</text><rect x=\"535\" y=\"80\" width=\"140\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#f59e0b\" stroke-width=\"1.4\"/><text x=\"605\" y=\"103\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11.5\" font-weight=\"700\">response gen</text><text x=\"605\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">text or actions</text><rect x=\"710\" y=\"80\" width=\"140\" height=\"55\" rx=\"10\" fill=\"#101010\" stroke=\"#34d399\" stroke-width=\"1.4\"/><text x=\"780\" y=\"103\" text-anchor=\"middle\" fill=\"#34d399\" font-size=\"11.5\" font-weight=\"700\">TTS</text><text x=\"780\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9.5\">first audio &lt; 300 ms</text><line x1=\"160\" y1=\"107\" x2=\"190\" y2=\"107\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars5)\"/><line x1=\"325\" y1=\"107\" x2=\"355\" y2=\"107\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars5)\"/><line x1=\"500\" y1=\"107\" x2=\"530\" y2=\"107\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars5)\"/><line x1=\"675\" y1=\"107\" x2=\"705\" y2=\"107\" stroke=\"#9a9a9a\" stroke-width=\"1.5\" marker-end=\"url(#ars5)\"/><path d=\"M 780 140 C 780 190, 95 190, 95 138\" fill=\"none\" stroke=\"#6b7280\" stroke-width=\"1.3\" stroke-dasharray=\"5 4\"/><text x=\"440\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10.5\">barge-in: user interrupts anytime — the loop must handle it (echo cancel + half-duplex fallback)</text></svg>"
          }
        },
        {
          "h": "The latency budget — where voice products die"
        },
        {
          "code": "# the arithmetic of \"feels instant\"\n# Break down end-to-end voice agent latency across pipeline stages in ms\nbudget = [\n    (\"wake word detection\",      50,  \"on-device, always listening\"),\n    (\"endpointing (user done?)\", 300, \"silence detector — THE biggest fixed cost\"),\n    # Include streaming ASR, LLM round-trip, TTS first-byte, and network overhead\n    (\"ASR final hypothesis\",     200, \"streaming ASR emits partials; final at endpoint\"),\n    (\"intent / LLM round-trip\",  400, \"the L5 topic — streamed tokens help\"),\n    (\"TTS first-audio\",          250, \"time-to-first-byte of the VOICE, not full clip\"),\n    # Include WebSocket/jitter buffer overhead before summing stage budgets\n    (\"network overhead\",         100, \"websocket + jitter buffers\"),\n]\ntotal = 0\n# Print latency table header and accumulate stage durations\nprint(f\"{'stage':<28} {'ms':>5}   note\")\nfor name, ms, note in budget:\n    print(f\"{name:<28} {ms:>5}   {note}\")\n    # Sum total ms budget and compare against 800 ms responsiveness target\n    total += ms\nprint(f\"{'TOTAL (user stop -> voice)':<28} {total:>5}   <- target: < 800 ms\")\nprint()\n# Explain streaming overlap and predictive endpointing to cut perceived lag\nprint(\"humans perceive <200 ms as instant, <800 ms as responsive, >1.5 s as broken.\")\nprint(\"two moves dominate: streaming EVERYTHING (ASR/LLM/TTS overlap) and\")\nprint(\"predictive endpointing (start processing before the user 'finishes').\")",
          "lang": "python",
          "label": "the budget that decides magic vs broken",
          "out": "stage                           ms   note\nwake word detection             50   on-device, always listening\nendpointing (user done?)       300   silence detector — THE biggest fixed cost\nASR final hypothesis           200   streaming ASR emits partials; final at endpoint\nintent / LLM round-trip        400   the L5 topic — streamed tokens help\nTTS first-audio                250   time-to-first-byte of the VOICE, not full clip\nnetwork overhead               100   websocket + jitter buffers\nTOTAL (user stop -> voice)    1300   <- target: < 800 ms\n\nhumans perceive <200 ms as instant, <800 ms as responsive, >1.5 s as broken.\ntwo moves dominate: streaming EVERYTHING (ASR/LLM/TTS overlap) and\npredictive endpointing (start processing before the user 'finishes')."
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Failure modes you will actually ship"
        },
        {
          "code": "# the failure taxonomy with detectors — write these INTO your telemetry\n# Catalog five production voice-AI failure modes with telemetry detectors\nFAILURES = [\n    (\"barge-in collision\", \"TTS audio triggers your own wake word\",\n     \"detector: wake word fired while speaking\", \"echo cancellation / half-duplex gate\"),\n    # Include eager endpointing and fluent-but-wrong ASR confidence mirages\n    (\"endpointing too eager\", \"user pauses mid-sentence, bot answers half\",\n     \"detector: user resumes within 1 s of endpoint\", \"longer silence window or semantic endpointing\"),\n    (\"ASR confidence mirage\", \"transcript is fluent but WRONG (names, numbers)\",\n     # Pair confidence routing, VAD gating, and lexicon/SSML mitigations\n     \"detector: low avg_logprob + high fluency\", \"confidence routing + numeric confirmation prompts\"),\n    (\"hallucinated transcript\", \"Whisper invents text on silence/music\",\n     \"detector: no_speech_prob low confidence\", \"VAD gating + logprob thresholds (speech:2)\"),\n    # Add TTS mispronunciation failure entry and close list\n    (\"TTS mispronunciation\", \"brand/name read wrong; users lose trust instantly\",\n     \"detector: support tickets about pronunciation\", \"lexicon overrides + SSML phoneme tags\"),\n]\n# Print table mapping each failure mode to its detector and mitigation\nprint(f\"{'failure':<24} {'detector':<44} mitigation\")\nfor f, sym, det, mit in FAILURES:\n    print(f\"{f:<24} {det:<44} {mit}\")\n# Remind engineers to instrument failure detectors from day one\nprint()\nprint(\"every voice product ships ALL five eventually — design the detectors on day one\")",
          "lang": "python",
          "label": "the failure taxonomy",
          "out": "failure                  detector                                     mitigation\nbarge-in collision       detector: wake word fired while speaking     echo cancellation / half-duplex gate\nendpointing too eager    detector: user resumes within 1 s of endpoint longer silence window or semantic endpointing\nASR confidence mirage    detector: low avg_logprob + high fluency     confidence routing + numeric confirmation prompts\nhallucinated transcript  detector: no_speech_prob low confidence      VAD gating + logprob thresholds (speech:2)\nTTS mispronunciation     detector: support tickets about pronunciation lexicon overrides + SSML phoneme tags\n\nevery voice product ships ALL five eventually — design the detectors on day one"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The project menu — buildable with THIS book"
        },
        {
          "table": {
            "head": [
              "Project",
              "Stack from this book",
              "Hard part",
              "Weekend?"
            ],
            "rows": [
              [
                "Voice notes → searchable archive",
                "Whisper small + nlp:2 TF-IDF search",
                "chunking + hallucination filter",
                "yes"
              ],
              [
                "Meeting transcriber with speaker turns",
                "Whisper + diarization embeddings (speech:4)",
                "diarization alignment",
                "2 weekends"
              ],
              [
                "Keyword-spotting wake light",
                "speech:4 CNN quantized to int8",
                "false-accept tuning",
                "yes"
              ],
              [
                "Podcast → show notes pipeline",
                "Whisper → nlp:7 summarization flow",
                "prompt + episode-length context",
                "yes"
              ],
              [
                "Voice bot for FAQs",
                "streaming ASR + intent clf (nlp:4) + TTS API",
                "endpointing + barge-in",
                "2 weekends"
              ],
              [
                "Audio-event monitor (machines)",
                "speech:4 CNN on machine sounds",
                "data collection + drift",
                "2 weekends"
              ]
            ],
            "cap": "L5 adds the brains (LLMs), L6 adds the shipping discipline — every row here upgrades for free."
          }
        },
        {
          "code": "# a voice-note archive: the 3-component skeleton you can run tonight\nimport re, time\n\n# Store timestamped voice notes with simple speech-rate hallucination filtering\nclass VoiceNotes:\n    def __init__(self):\n        self.notes = []                     # (timestamp, transcript, tags)\n\n    # Reject transcripts outside normal 0.8-6.0 words/sec speech rate\n    def ingest(self, audio_len_s, transcript):\n        # hallucination gate (speech:2) + tag extraction (nlp:1,2)\n        if self._looks_hallucinated(transcript, audio_len_s):\n            return \"discarded: probable hallucination\"\n        # Extract >=4-letter keyword tags and append note to in-memory index\n        tags = {w.lower() for w in re.findall(r\"[a-zA-Z]{4,}\", transcript)}\n        self.notes.append((time.strftime(\"%H:%M\"), transcript, tags))\n        return f\"stored {len(self.notes)} notes\"\n\n    # Compute words-per-second rate to flag Whisper silence hallucinations\n    def _looks_hallucinated(self, text, dur_s):\n        words = len(re.findall(r\"\\S+\", text))\n        rate = words / max(dur_s, 1e-6)     # humans speak 2-4 words/s\n        return not (0.8 <= rate <= 6.0)\n\n    # Match query keywords against stored note tag sets\n    def search(self, query):\n        q = {w.lower() for w in re.findall(r\"[a-zA-Z]{4,}\", query)}\n        hits = [(t, tr) for t, tr, tags in self.notes if q & tags]\n        # Return matching notes or fallback message\n        return hits or \"no matches\"\n\n# Test ingestion on normal speech, YouTube outro hallucination, and sparse noise\nv = VoiceNotes()\nprint(v.ingest(4.0, \"Remember to review the transformer chapter tomorrow\"))   # 2.7 w/s OK\nprint(v.ingest(8.0, \"Thank you for watching! Subscribe!\"))                    # 0.6 w/s + classic hallucination phrase\n# Verify short 'ok' over 30s audio is discarded and run keyword searches\nprint(v.ingest(30.0, \"ok\"))                                                   # 0.03 w/s -> discard\nprint(\"search 'transformer':\", v.search(\"transformer chapter\"))\nprint(\"search 'meeting':     \", v.search(\"meeting notes\"))",
          "lang": "python",
          "label": "voice notes: ASR gate + tagging + search",
          "out": "stored 1 notes\ndiscarded: probable hallucination\ndiscarded: probable hallucination\nsearch 'transformer': [('09:29', 'Remember to review the transformer chapter tomorrow')]\nsearch 'meeting':      no matches"
        },
        {
          "iq": [
            {
              "q": "Why is endpointing the hardest problem in voice UX?",
              "a": "Humans pause constantly mid-thought (\"let me think... okay so\") — a silence threshold must distinguish thinking-pauses from turn-ends, and the right threshold varies by speaker, language, and emotional state. Too short: the bot interrupts (the most-hated UX failure). Too long: 500 ms+ of dead air before every reply (feels laggy). Real fixes are semantic: streaming LLM looks at PARTIAL transcripts and predicts completion (\"is this sentence finished?\"), cutting perceived latency by hundreds of milliseconds. It is a language-modeling problem wearing a DSP costume."
            },
            {
              "q": "Your voice bot works in the office but fails in the car. What changed physically, and what do you fix?",
              "a": "Acoustics: road noise (broadband, nonstationary), reverberation in a small cabin, far-field mic distance, and Lombard speech (users raise pitch/loudness when driving — speaker distribution shifts). Fixes in order: on-device noise suppression + echo cancellation chain, train/fine-tune ASR with in-car data (add car noise augmentation via speech:4 techniques), tighter VAD to reject engine rumble, and multimodal fallback (show alternatives on screen instead of guessing). Do NOT just raise ASR confidence thresholds — you will silently drop real commands."
            },
            {
              "q": "When is an on-device ASR mandatory versus cloud?",
              "a": "Mandatory: privacy/regulated audio (healthcare, finance calls), offline operation (cars, planes, field devices), always-on wake-word paths (sending raw audio to cloud 24/7 is battery+privacy suicide), and sub-100 ms latency commands. Cloud wins for: long-form transcription, rare languages, accuracy-critical flows with network available. Hybrid is the production default: tiny on-device model for wake + simple commands; cloud streaming ASR/LLM for complex queries — with graceful degradation when offline."
            },
            {
              "q": "Design the evaluation suite for a voice assistant BEFORE building it. What do you measure?",
              "a": "Layer by layer: (1) wake-word false-accept per week and false-reject rate; (2) ASR WER stratified by noise/accent/distance + transcript-confidence calibration; (3) intent accuracy on a golden set of paraphrases; (4) END-TO-END latency percentiles (p50/p95 time-to-first-audio — not averages); (5) task-completion rate in simulated sessions; (6) the five failure-mode detectors from this topic as live dashboards. One metric ties it together: \"sessions completed without user repeating themselves\" — that is what users actually experience."
            },
            {
              "q": "What does L5 (LLMs) change about the voice pipeline you just built?",
              "a": "Three upgrades: (1) intent classification dies — the LLM handles open vocabulary, multi-intent, and context (\"can you ALSO move my 2pm?\") with zero retraining; (2) responses stop sounding templated — generation with persona/style control replaces canned prompts; (3) the endpointer becomes semantic — the LLM reads partial transcripts and predicts completion. Costs that replace them: latency (streamed tokens mandatory), hallucination gating for ACTIONS (confirm before booking), and cost per query. The DSP layer you built this level does not change at all — LLMs sit exactly where intent/response generation used to be."
            }
          ]
        },
        {
          "hw": [
            "Extend VoiceNotes with (a) tag decay (old tags count less in search), (b) a dedup gate using transcript-hash within 60 s, and (c) WER-free quality score: flag notes where words/s deviates from your own speaking rate history. Test all three with synthetic sessions.",
            "Build a latency simulator: your budget list as configurable stages (some parallelizable), compute total for 4 architectures (all-serial, streaming-ASR, streaming-ASR+LLM, streaming-everything) and report the p50/p95 table. Which architecture hits 800 ms?",
            "Record 10 clips on your phone in 3 conditions (quiet, fan on, outside), transcribe with any ASR you have (or transcribe manually with errors injected), and compute WER per condition. Report the table — YOUR data beats every benchmark for decision-making.",
            "Pick one project from the menu and write its one-page spec: user story, component diagram (borrow the SVG style from this book), latency budget table, failure-mode detectors, and the week-one milestone. This becomes your capstone candidate."
          ]
        }
      ],
      "check": [
        "Your voice assistant feels slow despite fast transcription. What should you time?",
        "Endpoint detection through first audible response",
        "Only transcript accuracy",
        "Silence detection, inference, synthesis and buffering all add latency. Timestamp component boundaries before optimizing.",
        1
      ],
      "quiz": [
        "Voice App Ideas",
        [
          "A voice application links capture, interpretation, response and playback with interruption handling.",
          "Speech synthesis turns text and optional voice controls into audible waveforms.",
          "A spectrogram tracks frequency energy over time. MFCCs summarize a transformed perceptual spectrum."
        ],
        0
      ],
      "workshop": {
        "block": 5,
        "line": 2,
        "guide": {
          "2": "Evaluate [('wake word detection', 50, 'on-device, always listening'), ('… before assigning budget. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate 0 before assigning total. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Bind (name, ms, note) to each item of budget. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Update total using ms. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    },
    {
      "title": "Align transcripts and diagnose word errors",
      "definition": "Transcript alignment pairs words across two sequences to identify insertions, deletions and substitutions.",
      "blocks": [
        {
          "p": "One recognizer inserts a filler word and another drops a crucial negation. Both can have the same word error rate. Build a dynamic program to count the cheapest token edits, then ask which edits actually affect intent."
        },
        {
          "flow": [
            [
              "Reference",
              "do not send"
            ],
            [
              "Hypothesis",
              "do send"
            ],
            [
              "Align",
              "Delete “not”"
            ],
            [
              "WER",
              "1 / 3 = 33.3%"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Let D(i,j) be the minimum edits from the first i reference words to the first j hypothesis words. The last action is a deletion, an insertion, or a diagonal match or substitution. Empty prefixes cost the length of the other prefix. Only the previous row is needed for the distance."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "speech"
        },
        {
          "code": "# Compute space-efficient 1D DP Word Error Rate between word lists\ndef wer(reference, hypothesis):\n    a,b = reference.split(),hypothesis.split()\n    if not a:\n        # Reject empty reference strings to avoid division by zero\n        raise ValueError(\"score silence separately\")\n    prev = list(range(len(b)+1))\n    for i,x in enumerate(a,1):\n        # Initialize DP row and fill Levenshtein min-cost transitions\n        row = [i]\n        for j,y in enumerate(b,1):\n            # Take min of deletion, insertion, or substitution cost at cell (i, j)\n            row.append(min(prev[j]+1,row[-1]+1,prev[j-1]+(x!=y)))\n        prev = row\n    # Divide final edit distance by reference length and test example hypotheses\n    return prev[-1]/len(a)\n\nfor text in [\"do send\",\"please do not send\"]:\n    # Print formatted WER percentages and assert insertion-only WER == 3.0\n    print(text, f\"{wer('do not send',text):.1%}\")\nassert wer(\"go\",\"go a b c\")==3",
          "lang": "python",
          "label": "lab_speech.py",
          "out": "do send 33.3%\nplease do not send 33.3%"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Word error rate divides edit distance by reference length. Insertions can push it above 100%. Define how to handle empty references separately. A product that acts on commands should also track intent errors and require confirmation for consequential actions. An aggregate WER hides these differences."
        },
        {
          "task": "Compare “do not send” with “please do not send”. What changes compared with dropping the negation?",
          "solution": "The insertion costs one edit too. Both scores are 1/3, yet the polite version preserves intent. Track a separate command-preservation measure."
        },
        {
          "bridge": "dsa:9",
          "name": "Dynamic Programming",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "edit distance",
        "WER",
        "dynamic programming"
      ],
      "check": [
        "A one-word reference is followed by three extra words in the hypothesis. What is WER if the original word is correct?",
        "300%",
        "75%",
        "There are three insertions and only one reference word. The denominator is the reference length.",
        0
      ],
      "quiz": [
        "Align transcripts and diagnose word errors",
        [
          "A spectrogram tracks frequency energy over time. MFCCs summarize a transformed perceptual spectrum.",
          "Transcript alignment pairs words across two sequences to identify insertions, deletions and substitutions.",
          "A voice application links capture, interpretation, response and playback with interruption handling."
        ],
        1
      ],
      "transfer": [
        "A 1 s clip sampled at 16 kHz uses 400-sample windows and hop 160 without padding. How many full frames fit?",
        "Count the start at zero.",
        98.0,
        "floor((16000−400)/160)+1 = 98. The last full window starts at 15520. Center padding changes this count."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "17": "Bind text to each item of ['do send', 'please do not send']. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "20": "The invariant is wer('go', 'go a b c') == 3. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate (reference.split(), hypothesis.split()) before assigning (a, b). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Enter this branch only if not a is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "6": "Evaluate the arguments to list and call it before binding prev. Check the returned type. A function that mutates in place may return None.",
          "7": "Bind (i, x) to each item of enumerate(a, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "15": "Return prev[-1] / len(a) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Stop the normal path with ValueError('score silence separately'). Follow the nearest matching handler and check what state has already been written.",
          "9": "Evaluate [i] before assigning row. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "10": "Bind (j, y) to each item of enumerate(b, 1). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "13": "Bind prev to the same object as row. Rebinding one name and changing a shared object have different effects.",
          "12": "Call row.append and discard its return value. Identify the lasting side effect or check whether the result should have been captured."
        }
      }
    }
  ]
});
