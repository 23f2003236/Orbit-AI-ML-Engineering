registerChapter({
  "id": "cnn",
  "icon": "👁️",
  "level": "L4",
  "name": "CNN & Computer Vision",
  "desc": "Teach machines to see — convolutions, transfer learning, detection and segmentation.",
  "intro": [
    "An image is a grid of numbers. A small learned filter looks for a pattern such as an edge at many locations using the same weights. Deeper layers combine these local clues.",
    "Draw a 5 × 5 grid. Slide a 3 × 3 filter one cell at a time with no padding. There are nine positions.",
    "output = floor((input + 2 × padding − kernel) / stride) + 1 for dilation 1"
  ],
  "synopsis": "Explore convolution, object detection and image segmentation.",
  "lessons": [
    {
      "title": "Images as Tensors",
      "definition": "Image tensors arrange pixel values by height, width and channel, often with a separate batch axis.",
      "mins": 14,
      "tags": [
        "images as tensors",
        "chw vs hwc",
        "normalization",
        "vision pipeline"
      ],
      "blocks": [
        {
          "p": "To a network, an image is just a tensor of pixel intensities: <b>(channels × height × width)</b> of floats. Every vision task — classification, detection, segmentation — starts with the same ritual: load pixels into that shape, normalize them to a sane range, add a batch dimension. Get this plumbing wrong and no architecture can save you; get it right and the rest of the chapter is math you already know."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "From pixels to tensors"
        },
        {
          "code": "import torch\nfrom PIL import Image\nimport numpy as np\n\n# build a synthetic 64x64 RGB image: red square on dark background\nimg = np.zeros((64, 64, 3), dtype=np.uint8)\nimg[16:48, 16:48] = [220, 40, 40]            # H, W, C  — how PIL/OpenCV think\npil = Image.fromarray(img)\n\nt = torch.from_numpy(np.array(pil))           # still HWC, uint8 0..255\nprint(\"HWC :\", tuple(t.shape), t.dtype, \"| min\", t.min().item(), \"max\", t.max().item())\n\nchw = t.permute(2, 0, 1)                      # -> C, H, W — how PyTorch conv layers think\nprint(\"CHW :\", tuple(chw.shape))\n\nbatch = chw.unsqueeze(0).float() / 255.0      # add batch dim + scale to 0..1\nprint(\"batch:\", tuple(batch.shape), batch.dtype, \"| mean %.3f\" % batch.mean().item())\nprint(\"red channel at (30,30):\", batch[0, 0, 30, 30].item())",
          "lang": "python",
          "label": "HWC vs CHW vs batched — the three shapes you meet daily",
          "out": "HWC : (64, 64, 3) torch.uint8 | min 0 max 220\nCHW : (3, 64, 64)\nbatch: (1, 3, 64, 64) torch.float32 | mean 0.098\nred channel at (30,30): 0.8627451062202454"
        },
        {
          "list": [
            "<b>HWC</b> (height, width, channels) — how image libraries (PIL, OpenCV) and humans think.",
            "<b>CHW</b> (channels first) — what every PyTorch conv layer expects. Converting is <code>permute(2, 0, 1)</code> or <code>torchvision.io.read_image</code> (returns CHW directly).",
            "<b>NCHW</b> — batched (N, C, H, W): the training shape. Mixing up H and W dims is the most common vision bug — and it usually trains anyway, just badly.",
            "<b>uint8 → float32 and /255</b> — convolutions need floats; most pipelines normalize to [0,1] then standardize per channel."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Normalization — matching the numbers your pretrained model ate"
        },
        {
          "code": "import torch\n\n# torchvision ImageNet normalization — the exact constants ResNet expects\nmean = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)\nstd  = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)\n\n# Sample a random [0, 1] RGB tensor and apply per-channel z-score normalization\nimg = torch.rand(3, 64, 64)                    # in [0,1]\nnorm = (img - mean) / std\nprint(\"per-channel means (raw):\", img.mean(dim=(1, 2)).numpy().round(3))\nprint(\"per-channel means (norm):\", norm.mean(dim=(1, 2)).numpy().round(3), \"<- ~0, not exactly\")\n# Inspect normalized value range, which centers around zero and exceeds [0, 1]\nprint(\"range:\", norm.min().item().__round__(2), \"to\", norm.max().item().__round__(2),\n      \"<- can exceed [0,1]; that is fine\")\n\nprint()\n# Explain why pretrained backbones require matching ImageNet channel statistics\nprint(\"WHY these numbers: ImageNet's 1.2M images have these channel means/stds.\")\nprint(\"Pretrained weights learned on standardized inputs — feeding raw 0..255\")\nprint(\"pixels into ResNet yields confident nonsense. Match the diet or retrain.\")",
          "lang": "python",
          "label": "the ImageNet constants and why they exist",
          "out": "per-channel means (raw): [0.5   0.498 0.498]\nper-channel means (norm): [0.066 0.188 0.409] <- ~0, not exactly\nrange: -2.12 to 2.64 <- can exceed [0,1]; that is fine\n\nWHY these numbers: ImageNet's 1.2M images have these channel means/stds.\nPretrained weights learned on standardized inputs — feeding raw 0..255\npixels into ResNet yields confident nonsense. Match the diet or retrain."
        },
        {
          "note": {
            "t": "warn",
            "title": "The three classic input bugs",
            "text": "1) Forgetting /255 (uint8 fed to float convs — loss NaNs immediately). 2) HWC vs CHW mixup (trains, but learns garbage — validate with a smoke test). 3) Skipping the pretrained model's mean/std normalization (confidently wrong predictions). Every torchvision model page lists its exact transforms — copy them."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The tensor budget of vision"
        },
        {
          "code": "import torch\n\n# activation memory of ONE image through a ResNet-18-ish stack\n# Allocate a single 224x224 RGB image (~588 KB in float32)\nx = torch.randn(1, 3, 224, 224)\nprint(\"input          :\", tuple(x.shape), f\"{x.numel()*4/1024:.0f} KB\")\n\n# Run a 7x7 stride-2 stem conv (64 filters) and log output activation size\nconv1 = torch.nn.Conv2d(3, 64, kernel_size=7, stride=2, padding=3, bias=False)\na1 = conv1(x)\nprint(\"after conv1    :\", tuple(a1.shape), f\"{a1.numel()*4/1024:.0f} KB\")\n\n# Apply a 3x3 same-padded conv and compare activation memory vs weight count\nconv2 = torch.nn.Conv2d(64, 64, kernel_size=3, padding=1)\na2 = conv2(a1)\nprint(\"after conv2    :\", tuple(a2.shape), f\"{a2.numel()*4/1024:.0f} KB\")\n\nprint()\n# Print parameter counts to show early spatial activations dominate GPU memory\nprint(\"params of conv1:\", sum(p.numel() for p in conv1.parameters()), \"(3*64*7*7)\")\nprint(\"params of conv2:\", sum(p.numel() for p in conv2.parameters()), \"(64*64*3*3 + 64 b)\")\nprint(\"=> activations dwarf weights in vision: memory is a BATCH problem\")",
          "lang": "python",
          "label": "where the memory actually goes",
          "out": "input          : (1, 3, 224, 224) 588 KB\nafter conv1    : (1, 64, 112, 112) 3136 KB\nafter conv2    : (1, 64, 112, 112) 3136 KB\n\nparams of conv1: 9408 (3*64*7*7)\nparams of conv2: 36928 (64*64*3*3 + 64 b)\n=> activations dwarf weights in vision: memory is a BATCH problem"
        },
        {
          "iq": [
            {
              "q": "Why does PyTorch use channels-first (NCHW) when display libraries use HWC?",
              "a": "Convs slide across spatial positions while accumulating over channels; NCHW keeps each channel's memory contiguous so GPU kernels coalesce reads efficiently. cuDNN is optimized for it (NHWC is preferred for fp16 tensor cores on some hardware — channels_last exists for that). The HWC convention belongs to display/IO code; the conversion happens once at load: permute(2,0,1) or torchvision.io.read_image."
            },
            {
              "q": "What exactly do the ImageNet mean/std constants do and when can you skip them?",
              "a": "They standardize each channel to roughly zero mean/unit variance using statistics of ImageNet's 1.2M images, matching the distribution the pretrained weights were optimized on. Skip them ONLY when training from scratch (then compute YOUR dataset's own stats) — never when using pretrained weights, where raw inputs produce confidently wrong outputs. Fine-tuning also keeps them: the backbone's first layer already expects them."
            },
            {
              "q": "An image model trains with 30% accuracy on a 10-class task. Input pipeline suspects?",
              "a": "In order: (1) labels misaligned with images after a shuffle mismatch; (2) HWC/CHW mixup — channels and spatial dims transposed (model sees 3×64×64 as 64×3×64... shapes crash usually, but permuted H/W silently trains); (3) normalization applied twice or not at all; (4) uint8 tensors fed without .float(); (5) wrong color channel order (BGR vs RGB — OpenCV loads BGR!). Print one input tensor, save it as an image, and LOOK at it — always."
            },
            {
              "q": "Why do activations dominate GPU memory in vision models?",
              "a": "Early layers produce huge maps: a 224×224 input with 64 channels stores 64×112×112 floats ≈ 3.2MB per image per layer — and backprop needs ALL of them. Weights are comparatively tiny (conv2 above: 36K params vs 3.2M activation values). That is why batch size, not model size, is the first memory lever, and why gradient checkpointing trades recompute for storage."
            },
            {
              "q": "What changes when images are 16-bit medical scans or multispectral satellite tiles?",
              "a": "Channel count (3 → 4+ spectral bands) requires rebuilding the first conv layer (the classic \"stem surgery\" in transfer learning), dtypes may need custom normalization (HU units in CT — window them deliberately), and the pretrained mean/std constants no longer apply — compute your own. The rest of the network is unchanged: the conv stack after the stem is modality-agnostic."
            }
          ]
        },
        {
          "hw": [
            "Load any image on disk with PIL, convert through the full ritual (HWC→CHW→float→normalize) and verify each stage: shape, dtype, min/max. Save the pre- and post-normalization versions as PNGs to SEE the standardization.",
            "Create the classic bug on purpose: train a tiny CNN on 4×4 images with H/W transposed, then with correct dims, and compare loss after 100 steps. Feel how \"it still trains\" hides the bug.",
            "Compute the mean/std of a folder of images yourself (loop over tensors, accumulate) and compare with the ImageNet constants. On your own data they WILL differ — that difference is your normalization.",
            "Estimate activation memory for ResNet-18 (conv1 output 64×112×112, then 5 stage outputs 64/128/256/512 channels) and compute the per-image total in fp32. Multiply by batch 64 — that number explains OOM."
          ]
        }
      ],
      "check": [
        "An image arrives as height × width × channels. A layer expects channels first. What should you do?",
        "Permute axes",
        "Flatten then reshape without reordering",
        "Channels are interleaved in the original layout. Moving the channel axis keeps pixel coordinates intact.",
        0
      ],
      "quiz": [
        "Images as Tensors",
        [
          "Image tensors arrange pixel values by height, width and channel, often with a separate batch axis.",
          "Pooling summarizes a region, for example by retaining its largest activation.",
          "Segmentation assigns a prediction to each pixel to describe object regions."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "5": "Evaluate the arguments to np.zeros and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "6": "Evaluate [220, 40, 40] before assigning img[16:48, 16:48]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "7": "Evaluate the arguments to Image.fromarray and call it before binding pil. Check the returned type. A function that mutates in place may return None.",
          "9": "Evaluate the arguments to torch.from_numpy and call it before binding t. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Evaluate the arguments to t.permute and call it before binding chw. Check the returned type. A function that mutates in place may return None.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute chw.unsqueeze(0).float() and 255.0 before applying Div. Track units or tensor dimensions, then write the result beside batch.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "The Convolution",
      "definition": "A convolutional layer slides learned filters across local neighbourhoods to produce feature maps.",
      "mins": 16,
      "tags": [
        "convolution",
        "kernels",
        "feature maps",
        "edge detection",
        "weight sharing"
      ],
      "blocks": [
        {
          "p": "A convolution is a small window of learnable weights that <b>slides across the whole image, producing one number per position</b>. That is the entire idea — and it is genius, because the same edge-detector works in the top-left corner and the bottom-right (weight sharing), the output shrinks as layers stack (hierarchy), and the math is a matmul GPUs eat for breakfast."
        },
        {
          "fig": {
            "t": "one convolution, end to end",
            "cap": "A 3×3 kernel scans the input; each position produces a weighted sum. The grid of outputs is the feature map.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"60\" width=\"150\" height=\"150\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"45\" y=\"75\" width=\"40\" height=\"40\" fill=\"#1b2b3a\" stroke=\"#38bdf8\" stroke-width=\"1\"/><rect x=\"90\" y=\"75\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"135\" y=\"75\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"45\" y=\"120\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"90\" y=\"120\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"135\" y=\"120\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"45\" y=\"165\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"90\" y=\"165\" width=\"40\" height=\"40\" fill=\"#101010\"/><rect x=\"135\" y=\"165\" width=\"40\" height=\"40\" fill=\"#101010\"/><text x=\"105\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">input (H × W)</text><text x=\"65\" y=\"98\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"10\">3×3</text><line x1=\"185\" y1=\"135\" x2=\"255\" y2=\"135\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"265\" y=\"85\" width=\"170\" height=\"100\" rx=\"8\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><rect x=\"280\" y=\"100\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><rect x=\"328\" y=\"100\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><rect x=\"376\" y=\"100\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><rect x=\"280\" y=\"136\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><rect x=\"328\" y=\"136\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><rect x=\"376\" y=\"136\" width=\"42\" height=\"30\" fill=\"#161616\" stroke=\"#a78bfa\" stroke-width=\"1\"/><text x=\"350\" y=\"152\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"9\">learnable</text><text x=\"350\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">kernel (3×3) + bias</text><line x1=\"435\" y1=\"135\" x2=\"505\" y2=\"135\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"470\" y=\"122\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">Σw·x</text><rect x=\"515\" y=\"60\" width=\"150\" height=\"150\" rx=\"8\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><rect x=\"530\" y=\"75\" width=\"38\" height=\"38\" fill=\"#3a2a1b\" stroke=\"#facc15\" stroke-width=\"1\"/><rect x=\"572\" y=\"75\" width=\"38\" height=\"38\" fill=\"#241a10\"/><rect x=\"614\" y=\"75\" width=\"38\" height=\"38\" fill=\"#191209\"/><rect x=\"530\" y=\"117\" width=\"38\" height=\"38\" fill=\"#241a10\"/><rect x=\"572\" y=\"117\" width=\"38\" height=\"38\" fill=\"#191209\"/><rect x=\"614\" y=\"117\" width=\"38\" height=\"38\" fill=\"#12100c\"/><rect x=\"530\" y=\"159\" width=\"38\" height=\"38\" fill=\"#191209\"/><rect x=\"572\" y=\"159\" width=\"38\" height=\"38\" fill=\"#12100c\"/><rect x=\"614\" y=\"159\" width=\"38\" height=\"38\" fill=\"#0d0c0a\"/><text x=\"590\" y=\"235\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">feature map</text><line x1=\"665\" y1=\"135\" x2=\"725\" y2=\"135\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"735\" y=\"90\" width=\"110\" height=\"90\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"790\" y=\"125\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">next layer</text><text x=\"790\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">stack 32-512 of</text><text x=\"790\" y=\"160\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">these maps</text><text x=\"430\" y=\"28\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">same weights at every position — that is what makes it a convolution</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Hand it a kernel and watch it find edges"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# a 7x7 synthetic image: bright left half, dark right half\n# Build a 7x7 step-edge image with 1.0 on the left four columns\nimg = torch.zeros(1, 1, 7, 7)\nimg[:, :, :, :4] = 1.0\nprint(\"input rows:\", img[0, 0, 3].tolist())\n\n# the classic vertical-edge detector — hand-written, NOT learned\n# Convolve with a 1x3 [1, 0, -1] horizontal-difference kernel (no padding)\nk = torch.tensor([[1., 0., -1.]]).view(1, 1, 1, 3)\nout = F.conv2d(img, k)\nprint(\"kernel    :\", k.view(-1).tolist(), \"(weights 1,0,-1)\")\n# Verify edge response peaks at column boundary and vanishes on flat regions\nprint(\"output row:\", out[0, 0, 3].round(decimals=2).tolist())\nprint(\"-> response spikes exactly where the edge lives; 0 where flat\")\n\n# torchvision-style: 32 such kernels in one layer = 32 feature maps\n# Run an 8-filter learnable Conv2d layer under no_grad to inspect output maps\nconv = torch.nn.Conv2d(1, 8, kernel_size=3, padding=1)\nwith torch.no_grad():\n    fm = conv(img)\n# Print learned feature-map shape showing 8 output channels\nprint(\"learnable layer:\", tuple(fm.shape), \"| 8 random kernels -> 8 feature maps\")",
          "lang": "python",
          "label": "edge detection: the 5-line convolution demo",
          "out": "input rows: [1.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0]\nkernel    : [1.0, 0.0, -1.0] (weights 1,0,-1)\noutput row: [0.0, 0.0, 1.0, 1.0, 0.0]\n-> response spikes exactly where the edge lives; 0 where flat\nlearnable layer: (1, 8, 7, 7) | 8 random kernels -> 8 feature maps"
        },
        {
          "note": {
            "t": "info",
            "title": "Why early layers learn edges",
            "text": "Nobody tells the network to detect edges. Random kernels that happen to respond to intensity changes get useful gradients (edges predict objectness), so SGD concentrates on them. Visualizations of trained CNNs consistently show layer 1 = edges/colors, layer 2 = corners/textures, layer 3 = object parts — the hierarchy emerges from the math, not from labels."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The full shape algebra, in one block"
        },
        {
          "code": "import torch, torch.nn as nn\n\nx = torch.randn(1, 3, 224, 224)          # (N, C_in, H, W)\n\n# conv: C_in=3 -> C_out=16, 3x3 kernel, stride 2, padding 1\n# Downsample 224x224 -> 112x112 with stride=2 while expanding 3 -> 16 channels\nconv = nn.Conv2d(3, 16, kernel_size=3, stride=2, padding=1)\ny = conv(x)\nprint(\"conv 3->16, k3 s2 p1 :\", tuple(x.shape), \"->\", tuple(y.shape))\n# Print strided convolution parameter breakdown\nprint(\"  params:\", sum(p.numel() for p in conv.parameters()), \"= 3*16*3*3 + 16\")\n\n# groups and 1x1 convs — the modern architecture toolbox\n# Compare 1x1 pointwise channel-mixing conv against 3x3 depthwise spatial conv\npwc = nn.Conv2d(16, 32, kernel_size=1)                  # pointwise: channel mixer\ndw  = nn.Conv2d(16, 16, kernel_size=3, padding=1, groups=16)  # depthwise: spatial only\nprint(\"1x1 pointwise        :\", tuple(pwc(y).shape), \"params\", sum(p.numel() for p in pwc.parameters()))\n# Report MobileNet-style parameter savings of factorized spatial + channel convs\nprint(\"3x3 depthwise        :\", tuple(dw(y).shape), \"params\", sum(p.numel() for p in dw.parameters()))\nprint(\"depthwise-separable  = spatial+channel mixing at ~1/9 the cost (MobileNet)\")\n\n# the conv IS a matmul: unroll the patches\nfrom torch.nn.functional import unfold\n# Unfold sliding 3x3 patches into columns so convolution reduces to W @ patches\npatches = unfold(x, kernel_size=3, stride=2, padding=1)   # (N, C*k*k, L)\nprint()\nprint(\"unfold patches       :\", tuple(patches.shape), \"L =\", 112*112, \"positions\")\n# Show flattened conv filter matrix matching unfolded patch dimensions\nprint(\"conv weight reshaped :\", tuple(conv.weight.view(16, -1).shape), \"-> y = W @ patches + b\")",
          "lang": "python",
          "label": "conv shapes, groups, and the matmul view",
          "out": "conv 3->16, k3 s2 p1 : (1, 3, 224, 224) -> (1, 16, 112, 112)\n  params: 448 = 3*16*3*3 + 16\n1x1 pointwise        : (1, 32, 112, 112) params 544\n3x3 depthwise        : (1, 16, 112, 112) params 160\ndepthwise-separable  = spatial+channel mixing at ~1/9 the cost (MobileNet)\n\nunfold patches       : (1, 27, 12544) L = 12544 positions\nconv weight reshaped : (16, 27) -> y = W @ patches + b"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Why convolutions win on images (and where they lose)"
        },
        {
          "table": {
            "head": [
              "Property",
              "What it means",
              "Consequence"
            ],
            "rows": [
              [
                "Local connectivity",
                "each output sees a 3×3 neighborhood, not the whole image",
                "matches image statistics; few params"
              ],
              [
                "Weight sharing",
                "same kernel at every position",
                "translation equivariance; 1000× fewer params than dense"
              ],
              [
                "Hierarchy",
                "stacking layers = edges → parts → objects",
                "deep nets see progressively bigger context"
              ],
              [
                "Equivariance",
                "shift input → feature map shifts equally",
                "good for detection; pooling adds rough invariance"
              ],
              [
                "Not rotation invariant",
                "a 90° object is a different pattern",
                "augment rotations, or use group-equivariant convs"
              ],
              [
                "Weak global reasoning",
                "a conv sees only its neighborhood",
                "attention layers (ViT) add long-range mixing"
              ]
            ],
            "cap": "ConvNeXt and ViTs did not kill convolutions — they re-balanced locality vs global mixing."
          }
        },
        {
          "code": "import torch, torch.nn as nn\n\n# a minimal residual block — the single most important idea of the last decade\nclass ResBlock(nn.Module):\n    # Define first 3x3 conv+BatchNorm stage with bias=False before BN\n    def __init__(self, ch):\n        super().__init__()\n        self.conv1 = nn.Conv2d(ch, ch, 3, padding=1, bias=False)\n        # Add BatchNorm2d and second 3x3 conv+BatchNorm stage\n        self.bn1   = nn.BatchNorm2d(ch)\n        self.conv2 = nn.Conv2d(ch, ch, 3, padding=1, bias=False)\n        self.bn2   = nn.BatchNorm2d(ch)\n\n    # Add identity skip connection x before final ReLU to preserve gradient flow\n    def forward(self, x):\n        out = torch.relu(self.bn1(self.conv1(x)))\n        out = self.bn2(self.conv2(out))\n        # Sum residual output and identity shortcut, then apply ReLU\n        return torch.relu(out + x)          # <- the skip connection\n\n# Instantiate 64-channel residual block and run a 32x32 test batch\nblk = ResBlock(64)\nx = torch.randn(2, 64, 32, 32)\nprint(\"residual block:\", tuple(blk(x).shape), \"| identity added, gradient has a highway\")\n# Print total trainable parameters inside the residual block\nprint(\"params:\", sum(p.numel() for p in blk.parameters()))",
          "lang": "python",
          "label": "the residual block — preview of cnn:4",
          "out": "residual block: (2, 64, 32, 32) | identity added, gradient has a highway\nparams: 73984"
        },
        {
          "iq": [
            {
              "q": "What does a convolution actually compute, in one sentence?",
              "a": "At every position of the input, a small learnable window of weights takes a weighted sum (plus bias), and the grid of those sums across all positions forms the feature map — mathematically a matmul between an unrolled patch matrix and the kernel matrix, which is exactly why GPUs run it so fast."
            },
            {
              "q": "Why is weight sharing the key advantage over dense layers?",
              "a": "A 224×224 image flattened is 150K values; a dense layer with 1000 outputs would need 150M weights and would relearn \"edge detector\" separately for every position. A conv layer shares ONE 3×3 kernel across all 50K positions — translation-equivariant by construction, 9+1 learnable values, and statistically far more efficient because every position votes on the same weights."
            },
            {
              "q": "Your conv output has spatial size 111 instead of 112. Which knob did you forget?",
              "a": "Padding. With kernel 3, stride 2, input 224: floor((224 + 2·p − 3)/2) + 1 — p=1 gives exactly 112, p=0 gives 111. The general formula is floor((H + 2p − d(k−1) − 1)/s) + 1. The \"same\" convention (keep spatial size with stride 1) requires padding k//2 for odd kernels."
            },
            {
              "q": "Explain depthwise-separable convolutions and why MobileNet uses them.",
              "a": "Split one 3×3 conv into: depthwise (3×3 spatial filter per channel independently — no channel mixing) + pointwise (1×1 conv mixing channels). Cost drops from H·W·C_in·C_out·9 to H·W·C_in·9 + H·W·C_in·C_out — roughly 8-9× fewer FLOPs for 3×3 kernels, with a modest accuracy cost. MobileNet/EfficientNet stack dozens of these to hit mobile latency budgets."
            },
            {
              "q": "Why did vision transformers start beating CNNs at scale, and where do convs still win?",
              "a": "Self-attention mixes information across the whole image from layer 1 — no 20-layer chain needed for global context — and scales better with data/compute (the \"attention is all you need\" of vision: ViT wins when pretraining data is huge). Convs still win at small data (inductive bias: locality + translation equivalence come free), on edge devices (cheaper kernels), and in hybrid stacks (ConvNeXt, CoAtNet) where local processing is cheaper per token."
            }
          ]
        },
        {
          "hw": [
            "Build three hand-written kernels (vertical edge, horizontal edge, blur) and apply each to a synthetic image with F.conv2d. Print or plot the three feature maps — you should literally see the operation.",
            "Prove the matmul equivalence: unfold a 4×4 input, apply conv.weight.view(out_ch, -1) @ patches + bias, and verify torch.allclose against F.conv2d. One of the most satisfying checks in this book.",
            "Implement depthwise-separable conv by hand (groups=C_in depthwise + 1×1 pointwise), compare parameter count against a full Conv2d(32, 64, 3) — report the ratio.",
            "Train the ResBlock demo on synthetic images for 200 steps (target: reconstruct its own input — an autoencoder pretext) and watch the kernel weights organize. Then read the params number: 73,856 for ONE block — ResNet-50 has 16 of these plus change."
          ]
        }
      ],
      "check": [
        "A standard 3 × 3 convolution has 3 input channels and 8 output channels, no bias. How many weights?",
        "216",
        "72",
        "Each of eight filters spans all three input channels and nine spatial positions.",
        1
      ],
      "quiz": [
        "The Convolution",
        [
          "Pooling summarizes a region, for example by retaining its largest activation.",
          "A convolutional layer slides learned filters across local neighbourhoods to produce feature maps.",
          "Padding adds border positions. Stride is the step between adjacent filter positions."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "4": "Evaluate the arguments to torch.zeros and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate 1.0 before assigning img[:, :, :, :4]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "10": "Evaluate the arguments to torch.tensor([[1.0, 0.0, -1.0]]).view and call it before binding k. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to F.conv2d and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "19": "Evaluate the arguments to torch.nn.Conv2d and call it before binding conv. Check the returned type. A function that mutates in place may return None.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "21": "Evaluate the arguments to conv and call it before binding fm. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Padding & Strides",
      "definition": "Padding adds border positions. Stride is the step between adjacent filter positions.",
      "mins": 14,
      "tags": [
        "padding",
        "strides",
        "dilation",
        "output size formula",
        "receptive field"
      ],
      "blocks": [
        {
          "p": "Three knobs control what every conv layer does to spatial size: <b>padding</b> (frame the input with zeros), <b>stride</b> (skip positions while scanning) and <b>dilation</b> (spread the kernel's sample points apart). Master the output-size formula and these three knobs stop being folklore."
        },
        {
          "math": "H_{out} = \\left\\lfloor \\frac{H_{in} + 2p - d\\,(k-1) - 1}{s} \\right\\rfloor + 1",
          "mcap": "k = kernel size, s = stride, p = padding, d = dilation — memorize this; it is a standing interview question"
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Same, valid, and the formula at work"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# Create an 8x8 single-channel map and 3x3 kernel to test output size math\nx = torch.randn(1, 1, 8, 8)\nk = torch.randn(1, 1, 3, 3)\n\n# Implement the general CNN output dimension formula with stride, padding, dilation\ndef out_size(H, k, s=1, p=0, d=1):\n    return (H + 2*p - d*(k-1) - 1)//s + 1\n\n# Evaluate valid, same, stride-2, 5x5, and dilated-2 output sizes\nprint(\"k=3, s=1, p=0 (valid) ->\", out_size(8, 3), \"  (shrinks by k-1)\")\nprint(\"k=3, s=1, p=1 (same)  ->\", out_size(8, 3, p=1), \"  (size preserved)\")\nprint(\"k=3, s=2, p=1         ->\", out_size(8, 3, s=2, p=1), \"  (halved: 8->4)\")\n# Compare larger kernel padding and dilated convolution receptive-field scaling\nprint(\"k=5, s=1, p=2         ->\", out_size(8, 5, p=2), \"  (same, bigger window)\")\nprint(\"k=3, s=1, p=1, d=2    ->\", out_size(8, 3, p=1, d=2), \"(dilation keeps size, widens view)\")\n\n# verify with real convs\n# Cross-check analytical out_size formula against F.conv2d tensor shapes\nfor name, args in [(\"valid\", dict()), (\"same\", dict(padding=1)), (\"stride2\", dict(stride=2, padding=1))]:\n    y = F.conv2d(x, k, **args)\n    print(f\"F.conv2d {name:<7}:\", tuple(y.shape))",
          "lang": "python",
          "label": "the formula vs reality",
          "out": "k=3, s=1, p=0 (valid) -> 6   (shrinks by k-1)\nk=3, s=1, p=1 (same)  -> 8   (size preserved)\nk=3, s=2, p=1         -> 4   (halved: 8->4)\nk=5, s=1, p=2         -> 8   (same, bigger window)\nk=3, s=1, p=1, d=2    -> 6 (dilation keeps size, widens view)\nF.conv2d valid  : (1, 1, 6, 6)\nF.conv2d same   : (1, 1, 8, 8)\nF.conv2d stride2: (1, 1, 4, 4)"
        },
        {
          "fig": {
            "t": "padding, stride and dilation visually",
            "cap": "Padding frames the input; stride hops; dilation spreads a 3×3 kernel into a 5×5 view with 4 real weights.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><rect x=\"40\" y=\"55\" width=\"120\" height=\"120\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.2\"/><rect x=\"28\" y=\"43\" width=\"144\" height=\"144\" fill=\"none\" stroke=\"#2f2f2f\" stroke-width=\"6\" stroke-dasharray=\"8 5\"/><rect x=\"40\" y=\"55\" width=\"120\" height=\"120\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.2\"/><text x=\"100\" y=\"222\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">padding p=1: dashed = zeros</text><rect x=\"260\" y=\"55\" width=\"150\" height=\"150\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.2\"/><rect x=\"265\" y=\"60\" width=\"36\" height=\"36\" fill=\"#2a1f4d\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><rect x=\"309\" y=\"60\" width=\"36\" height=\"36\" fill=\"#101010\"/><rect x=\"265\" y=\"104\" width=\"36\" height=\"36\" fill=\"#101010\"/><rect x=\"309\" y=\"104\" width=\"36\" height=\"36\" fill=\"#101010\"/><rect x=\"265\" y=\"148\" width=\"36\" height=\"36\" fill=\"#101010\"/><rect x=\"309\" y=\"148\" width=\"36\" height=\"36\" fill=\"#101010\"/><text x=\"335\" y=\"222\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"11\">stride 2: kernel hops</text><rect x=\"480\" y=\"55\" width=\"110\" height=\"110\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.2\"/><circle cx=\"515\" cy=\"90\" r=\"4\" fill=\"#facc15\"/><circle cx=\"555\" cy=\"90\" r=\"4\" fill=\"#facc15\"/><circle cx=\"515\" cy=\"130\" r=\"4\" fill=\"#facc15\"/><circle cx=\"555\" cy=\"130\" r=\"4\" fill=\"#facc15\"/><rect x=\"505\" y=\"80\" width=\"60\" height=\"60\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\" stroke-dasharray=\"4 3\"/><text x=\"535\" y=\"222\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"11\">dilation 2: 3×3 → spans 5×5</text><rect x=\"660\" y=\"70\" width=\"170\" height=\"90\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"745\" y=\"100\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">H_out formula</text><text x=\"745\" y=\"122\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">floor((H+2p−d(k−1)−1)/s)+1</text><text x=\"745\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">one line, all four knobs</text></svg>"
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Stride vs pooling — two ways to shrink"
        },
        {
          "p": "Downsampling inside the conv (stride 2) and downsampling after it (pooling) produce the same shape, but they differ in learnability: a strided conv <b>learns what to keep</b> while pooling applies a fixed rule (max/avg). Modern architectures mostly use strided convs for downsampling; max-pool survives in early stems (AlexNet/VGG heritage) and as a cheap non-linearity. Dilation is the third tool: keep resolution, expand the view — the SegNet/DeepLab trick for segmentation where you cannot afford to lose pixels."
        },
        {
          "code": "import torch, torch.nn as nn\n\n# Compare learnable stride-2 convolution against fixed MaxPool2d + stride-1 conv\nx = torch.randn(1, 8, 32, 32)\n\nstrided = nn.Conv2d(8, 16, 3, stride=2, padding=1, bias=False)\npool_then_conv = nn.Sequential(nn.MaxPool2d(2), nn.Conv2d(8, 16, 3, padding=1, bias=False))\n\n# Run both downsampling paths without autograd to verify identical output shapes\nwith torch.no_grad():\n    a, b = strided(x), pool_then_conv(x)\nprint(\"strided conv   :\", tuple(a.shape), \"| learnable downsampling\")\n# Contrast fixed max-pooling against learned strided downsampling inductive bias\nprint(\"maxpool + conv :\", tuple(b.shape), \"| fixed rule, then learn\")\nprint(\"same shape, different inductive bias — strided conv wins when data is plentiful\")\n\n# dilation chain (DeepLab-style): same size, exploding receptive field\n# Stack exponentially dilated 3x3 convs (d=1,2,4,8) preserving 32x32 resolution\nlayers = [nn.Conv2d(8, 8, 3, padding=d, dilation=d, bias=False) for d in (1, 2, 4, 8)]\nout = x\nfor i, l in enumerate(layers):\n    # Accumulate effective receptive field size across the dilated stack\n    out = l(out)\n    rf = 1 + sum((3-1)*d for d in (1, 2, 4, 8)[:i+1])\n    print(f\"after dilation-{(1,2,4,8)[i]} layer: {tuple(out.shape)}, receptive field {rf}x{rf}\")",
          "lang": "python",
          "label": "learnable vs fixed downsampling; dilated chains",
          "out": "strided conv   : (1, 16, 16, 16) | learnable downsampling\nmaxpool + conv : (1, 16, 16, 16) | fixed rule, then learn\nsame shape, different inductive bias — strided conv wins when data is plentiful\nafter dilation-1 layer: (1, 8, 32, 32), receptive field 3x3\nafter dilation-2 layer: (1, 8, 32, 32), receptive field 7x7\nafter dilation-4 layer: (1, 8, 32, 32), receptive field 15x15\nafter dilation-8 layer: (1, 8, 32, 32), receptive field 31x31"
        },
        {
          "sim": "cnn"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Receptive field — what a neuron can actually \"see\""
        },
        {
          "p": "A neuron's <b>receptive field</b> is the input region that can influence it: each 3×3 conv adds 2 (kernel−1) in each direction, each stride/dilation multiplies the contribution of everything before it. Two networks of the same depth can have wildly different fields — ResNet-50's final neurons cover ~483×483 pixels of a 224 crop (every pixel influences them), while early neurons see 3 pixels. Architecture design is largely receptive-field engineering: stems grow the field fast (7×7 stride-2), dilated stages grow it without losing resolution, attention layers make it global."
        },
        {
          "code": "import torch, torch.nn as nn\n\ndef receptive_field(blocks):\n    \"\"\"RF + jump (how far apart positions sample) + feat map size, forward through blocks\"\"\"\n    # Track receptive field, sampling stride (jump), and spatial size layer by layer\n    rf, jump, size = 1, 1, 224\n    for kind, k, s, d in blocks:\n        size = (size + 2*(d*(k-1)//2) - d*(k-1) - 1)//s + 1\n        # Compute updated receptive field and sampling stride after each block\n        rf_new = rf + jump * (d*(k-1))\n        jump = jump * s\n        rf = rf_new\n    # Return final receptive field, output stride, and feature map resolution\n    return rf, jump, size\n\n# Define VGG-style 3x3+pool blocks vs ResNet's 7x7/s2 + 3x3/s2 stem\nvggish = [(\"conv\",3,1,1)]*2 + [(\"pool\",2,2,1)] + [(\"conv\",3,1,1)]*2 + [(\"pool\",2,2,1)]\nresnet_stem = [(\"conv\",7,2,1), (\"pool\",3,2,1)] + [(\"conv\",3,1,1)]*3\nfor name, blocks in [(\"VGG-ish (2 conv+pool)x2\", vggish), (\"ResNet stem\", resnet_stem)]:\n    # Compute final feature resolution, receptive field, and output stride for both\n    rf, jump, size = receptive_field(blocks)\n    print(f\"{name:<24} feature {size}px | RF {rf}px | jump {jump}\")\n\n# Summarize why early strided stems quickly expand RF before deeper stages\nprint()\nprint(\"design lesson: the stem's 7x7 stride-2 conv reaches RF 11 by layer 2 —\")\nprint(\"cheap early context, before the expensive residual stages\")",
          "lang": "python",
          "label": "receptive field calculator (real CNN math)",
          "out": "VGG-ish (2 conv+pool)x2  feature 56px | RF 16px | jump 4\nResNet stem              feature 56px | RF 35px | jump 4\n\ndesign lesson: the stem's 7x7 stride-2 conv reaches RF 11 by layer 2 —\ncheap early context, before the expensive residual stages"
        },
        {
          "iq": [
            {
              "q": "Derive the conv output-size formula for me.",
              "a": "Start with input H, add 2p zeros per side → H+2p available positions. A dilated kernel spans d·(k−1)+1 pixels, so the window consumes that many: positions = H+2p−d(k−1). Stride s means we advance s at a time: floor(available−1 over s)+1 → floor((H+2p−d(k−1)−1)/s)+1. Verify extremes: k=3,s=1,p=1,d=1 → H (the \"same\" conv); k=3,s=2,p=1 → ceil-ish halving."
            },
            {
              "q": "Why do odd kernel sizes (3, 5, 7) dominate over even ones?",
              "a": "An odd kernel has a unique center pixel, giving symmetric padding for the \"same\" convention (p = k//2) and clean centered receptive fields. Even kernels bias the output grid by half a pixel and make same-padding asymmetric. Historical accident consolidated into convention — but the convention is mathematically convenient everywhere it appears."
            },
            {
              "q": "Strided conv vs max-pool for downsampling — argue both sides.",
              "a": "Strided conv: learnable, integrates downsampling with feature extraction, no extra op — but it computes on (and discards) redundant positions, and its stride pattern can alias. Max-pool: free parameters, strong local invariance, well-tested — but fixed, discards all non-max info. Empirics: strided convs win in large-data regimes (ResNet-50 uses them for stage transitions); pooling survives in stems and where compute is tight."
            },
            {
              "q": "What problem does dilation solve, and what does it cost?",
              "a": "It grows the receptive field WITHOUT losing resolution — critical for dense prediction (segmentation) where pooling destroys pixel-level detail. A chain of dilations 1,2,4,8 gives RF 31×31 at full resolution. Costs: dilated sampling ignores intermediate pixels (gridding artifacts — fixed by hybrid dilation schemes), and it does not reduce compute the way stride/pooling does."
            },
            {
              "q": "Why do modern nets replace the 7×7 stem with stacked 3×3 convs?",
              "a": "Two 3×3 convs chain to RF 5×5 for 18 params (2×9) vs one 5×5 at 25 params — plus an extra non-linearity between them, so more expressiveness per parameter. VGG proved it in 2014 and every architecture since kept the habit (ResNet-18/34 pure 3×3; ResNet-50 keeps a 7×7 stem only because it also does stride-2 downsampling where a 3×3 would cost feature-map quality)."
            }
          ]
        },
        {
          "hw": [
            "Implement out_size() and verify it against F.conv2d for 20 random (k, s, p, d) combos on a 32×32 input. Zero mismatches = the formula is yours forever.",
            "Compute receptive fields for three stems: (a) 7×7 s2, (b) two 3×3 s1 then pool, (c) 3×3 s2 ×2. Report RF after each stage and argue which stem reaches RF 11 cheapest in params.",
            "Visualize gridding artifacts: convolve a checkerboard image with a dilation-4 kernel chain and with the dilated-hybrid (1,1,2,2,4) — compare the variance of outputs. DeepLab's paper figure, recreated.",
            "Use the RF calculator on ResNet-50's real stage list (stem + 4 stages of [1×1 s1, 3×3 s1, 1×1 s1] bottlenecks, stage transitions stride 2). What is the final RF? Compare with the \"483\" claim for 224 inputs."
          ]
        }
      ],
      "check": [
        "A width of 7 meets a kernel of 3, stride 2, dilation 1 and no padding. What is the output width?",
        "3",
        "4",
        "Valid windows start at offsets 0, 2 and 4. Starting at 6 would exceed the input.",
        0
      ],
      "quiz": [
        "Padding & Strides",
        [
          "Object detection predicts locations and classes for objects, often as labelled bounding boxes.",
          "Transfer learning starts from previously learned features and adapts them to a new task.",
          "Padding adds border positions. Stride is the step between adjacent filter positions."
        ],
        2
      ],
      "workshop": {
        "block": 4,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "4": "Evaluate the arguments to torch.randn and call it before binding k. Check the returned type. A function that mutates in place may return None.",
          "11": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "12": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "13": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Bind (name, args) to each item of [('valid', dict()), ('same', dict(padding=1)), ('stride2', dict…. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "8": "Return (H + 2 * p - d * (k - 1) - 1) // s + 1 to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "21": "Evaluate the arguments to F.conv2d and call it before binding y. Check the returned type. A function that mutates in place may return None.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Pooling Layers",
      "definition": "Pooling summarizes a region, for example by retaining its largest activation.",
      "mins": 13,
      "tags": [
        "pooling",
        "max pool",
        "global average pooling",
        "downsampling"
      ],
      "blocks": [
        {
          "p": "Pooling compresses feature maps: <b>each output region keeps one statistic of its input window</b> — usually the max, sometimes the average. It buys spatial invariance (a cat shifted two pixels still maxes the same unit) and cuts compute 4× per application. Modern architectures downsample mostly with strided convs, but pooling survives in stems, heads and — in its global form — every classifier head on earth."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Max and average, mechanically"
        },
        {
          "code": "import torch, torch.nn.functional as F\n\n# Build a 4x4 single-channel activation map with distinct quadrant peaks\nx = torch.tensor([[1., 2., 5., 3.],\n                  [4., 8., 2., 1.],\n                  [0., 3., 7., 9.],\n                  # Reshape 4x4 map into (1, 1, 4, 4) NCHW tensor\n                  [2., 1., 4., 6.]]).view(1, 1, 4, 4)\n\n# Apply 2x2 non-overlapping max pooling and average pooling\nprint(\"input:\"); print(x[0, 0])\nmp = F.max_pool2d(x, kernel_size=2)\nap = F.avg_pool2d(x, kernel_size=2)\n# Print downsampled 2x2 maps to contrast peak selection vs mean smoothing\nprint(\"max_pool2d(2):\"); print(mp[0, 0])\nprint(\"avg_pool2d(2):\"); print(ap[0, 0].round(decimals=2))\n\n# Collapse spatial dimensions to 1x1 via global average and global max pooling\ngap = F.adaptive_avg_pool2d(x, 1)\nprint(\"global avg pool:\", gap.item(), \"(mean of everything — the classifier head)\")\nprint(\"global max pool:\", F.adaptive_max_pool2d(x, 1).item(), \"(the loudest feature wins)\")",
          "lang": "python",
          "label": "the three pools on one 4×4 map",
          "out": "input:\ntensor([[1., 2., 5., 3.],\n        [4., 8., 2., 1.],\n        [0., 3., 7., 9.],\n        [2., 1., 4., 6.]])\nmax_pool2d(2):\ntensor([[8., 5.],\n        [3., 9.]])\navg_pool2d(2):\ntensor([[3.7500, 2.7500],\n        [1.5000, 6.5000]])\nglobal avg pool: 3.625 (mean of everything — the classifier head)\nglobal max pool: 9.0 (the loudest feature wins)"
        },
        {
          "list": [
            "<b>Max pool</b>: \"is the feature present anywhere in this window?\" — preserves strong activations, adds non-linearity for free.",
            "<b>Average pool</b>: \"how much of the feature is here on average?\" — smooths, keeps more information, blurs edges.",
            "<b>Global average pooling (GAP)</b>: average over the ENTIRE map → one number per channel. Replaced the giant flatten+FC heads of VGG-era nets (NiN 2013, ResNet standard): ~0 params, no overfitting hotspot, and it works on ANY input resolution.",
            "<b>Adaptive pooling</b>: target the output size, let the kernel/stride be derived — how ResNet accepts any input size yet always feeds its head a fixed-length vector."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Why GAP won the head wars"
        },
        {
          "code": "import torch, torch.nn as nn\n\n# VGG-era head vs modern GAP head, on 512 feature maps at 7x7\n# Simulate 512 feature maps of size 7x7 before the classification head\nfeats = torch.randn(2, 512, 7, 7)\n\n# Contrast Flatten+Linear (25k inputs) against Global Average Pooling+Linear (512 inputs)\nflatten_head = nn.Sequential(nn.Flatten(), nn.Linear(512*7*7, 10))\ngap_head     = nn.Sequential(nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(512, 10))\n\n# Measure parameter reduction factor and resolution independence of GAP\nprint(\"flatten head params:\", f\"{sum(p.numel() for p in flatten_head.parameters()):,}\")\nprint(\"GAP head params    :\", f\"{sum(p.numel() for p in gap_head.parameters()):,}\")\nprint(\"ratio: ~%.0fx fewer — and GAP works at 14x14 or 224x224 unchanged\" %\n      # Compute exact Flatten-to-GAP parameter count ratio\n      (sum(p.numel() for p in flatten_head.parameters()) / sum(p.numel() for p in gap_head.parameters())))\n\n# Verify GAP head accepts 14x14 feature maps seamlessly while Flatten fails\nwith torch.no_grad():\n    print(\"flatten out:\", tuple(flatten_head(feats).shape), \"| GAP out:\", tuple(gap_head(feats).shape))\n    feats_big = torch.randn(2, 512, 14, 14)\n    # Confirm GAP outputs (2, 10) unchanged regardless of spatial dimensions\n    print(\"GAP at 14x14:\", tuple(gap_head(feats_big).shape), \"<- resolution-agnostic\")",
          "lang": "python",
          "label": "25,097 params vs 5,130 — why every backbone uses GAP",
          "out": "flatten head params: 250,890\nGAP head params    : 5,130\nratio: ~49x fewer — and GAP works at 14x14 or 224x224 unchanged\nflatten out: (2, 10) | GAP out: (2, 10)\nGAP at 14x14: (2, 10) <- resolution-agnostic"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The modern menu"
        },
        {
          "table": {
            "head": [
              "Downsampling",
              "Learnable?",
              "Keeps",
              "Used in"
            ],
            "rows": [
              [
                "MaxPool 2×2",
                "no",
                "strongest activation",
                "VGG stems, early CNN layers"
              ],
              [
                "AvgPool 2×2",
                "no",
                "local mean",
                "semantic seg heads, some GANs"
              ],
              [
                "Strided conv s=2",
                "yes",
                "learned summary",
                "ResNet stage transitions, most modern nets"
              ],
              [
                "GAP (global)",
                "no",
                "channel-wise mean",
                "every classifier head since ResNet"
              ],
              [
                "BlurPool (antialiased)",
                "fixed kernel",
                "sub-pixel-safe average",
                "Zhang 2019 — robustness to shifts"
              ],
              [
                "Space-to-depth",
                "rearrange only",
                "all values reshuffled",
                "YOLO downsamples"
              ]
            ],
            "cap": "Default recipe: strided conv between stages, GAP before the classifier, max-pool only where invariance is explicitly wanted."
          }
        },
        {
          "code": "import torch, torch.nn as nn\n\n# the \"pooling is learnable\" middle ground: blurpool (antialiased downsampling)\nclass BlurPool(nn.Module):\n    # Construct fixed normalized [1, 2, 1] outer-product 3x3 Gaussian blur kernel\n    def __init__(self, ch):\n        super().__init__()\n        k = torch.tensor([1., 2., 1.])\n        self.kernel = (k[:, None] @ k[None, :]) / 16.0     # [1 2 1; 2 4 2; 1 2 1] / 16\n        # Tile the 3x3 blur kernel per channel for depthwise groups=ch convolution\n        self.kernel = self.kernel.view(1, 1, 3, 3).repeat(ch, 1, 1, 1)\n        self.ch = ch\n\n    # Low-pass filter spatial maps first, then subsample every 2nd pixel\n    def forward(self, x):\n        x = nn.functional.conv2d(x, self.kernel, padding=1, groups=self.ch)\n        return x[:, :, ::2, ::2]                            # stride via slicing\n\n# Run BlurPool on an 8x16x16 tensor to demonstrate anti-aliased stride-2 downsampling\nbp = BlurPool(8)\nx = torch.randn(1, 8, 16, 16)\nprint(\"blurpool:\", tuple(bp(x).shape), \"| low-pass filter BEFORE subsampling\")\n# Summarize shift-invariance gains from anti-aliased downsampling\nprint(\"-> kills aliasing: shift-invariance improves ~10-15% benchmarks (Zhang 2019)\")",
          "lang": "python",
          "label": "blurpool: pooling that respects the sampling theorem",
          "out": "blurpool: (1, 8, 8, 8) | low-pass filter BEFORE subsampling\n-> kills aliasing: shift-invariance improves ~10-15% benchmarks (Zhang 2019)"
        },
        {
          "iq": [
            {
              "q": "What does max pooling add beyond downsampling?",
              "a": "Local translation invariance: a feature firing anywhere in the 2×2 window yields the same output, so small shifts of the input stop changing downstream representations — a crude but effective tolerance to alignment noise. It also injects a hard non-linearity without parameters and historically sped training by keeping strong activations. Cost: it discards everything except the max, which loses texture/position detail — the reason segmentation nets avoid it mid-stack."
            },
            {
              "q": "Why did Global Average Pooling replace flatten+FC heads?",
              "a": "The VGG head had ~100M params (512·7·7 → 4096) — a massive overfitting and memory hotspot. GAP averages each channel to ONE value: 512 numbers, then a small FC — 5K params, no spatial overfitting, and it accepts any input resolution because averaging normalizes the map size. Bonus interpretability: class weights over GAP maps literally visualize as heatmaps (Class Activation Maps — CAM)."
            },
            {
              "q": "Your model must accept ANY input resolution but output a fixed-size prediction. What is the standard trick?",
              "a": "Adaptive pooling: nn.AdaptiveAvgPool2d((H, W)) computes its own kernel/stride to hit the target size regardless of input — ResNet's head is AdaptiveAvgPool2d(1), so a 224 or 800-pixel image both produce a 512-vector. The same trick powers FPN-style multi-scale heads and detection backbones. The alternative (global average of everything) loses spatial layout, so adaptive-to-fixed-grid is the practical middle."
            },
            {
              "q": "Where is average pooling strictly better than max?",
              "a": "Dense prediction and texture tasks: segmentation heads often average logits over regions (smoother masks), instance-retrieval models use GeM (generalized-mean) pooling — a learnable interpolation between avg (p=1) and max (p=∞) — because max collapses a descriptor to its loudest element while averaging preserves the whole distribution. Also in regression-from-maps (counting) where totals matter."
            },
            {
              "q": "What is aliasing in the context of pooling/striding, and how does BlurPool fight it?",
              "a": "Subsampling without low-pass filtering lets high frequencies masquerade as low ones (shifting the input by one pixel can change every pooled value — networks become shift-sensitive). BlurPool low-passes with a fixed binomial [1,2,1]×[1,2,1] kernel before taking every other pixel, enforcing approximate shift-invariance and lifting accuracy/robustness a few points for free. The lesson generalizes: NEVER subsample without filtering first — signal processing 101, applied to deep nets."
            }
          ]
        },
        {
          "hw": [
            "Show max-pool invariance empirically: shift a feature map by one pixel (pad+slice) and compare max-pool outputs before/after the shift; repeat with avg-pool. Which is more invariant, and where does it break?",
            "Implement GeM pooling (x^p mean, then ^(1/p), learnable p) and verify it reduces to avg at p=1 and approaches max as p grows. Swap it into the GAP head and compare on a small task.",
            "Build the two heads (flatten vs GAP) and train both on a 5-class synthetic-image task for 200 steps each — compare val accuracy AND parameter counts. The GAP head should win on the tight-data setting.",
            "Add BlurPool between two conv stages and measure shift-consistency: feed the same image shifted by 1-3 pixels, compare prediction stability with and without blur. You are reproducing Zhang 2019's core experiment at toy scale."
          ]
        }
      ],
      "check": [
        "A max pool window contains −3, −1, −2, −4. What is returned without padding?",
        "−1",
        "0",
        "Pooling selects an existing maximum. It does not apply ReLU automatically.",
        0
      ],
      "quiz": [
        "Pooling Layers",
        [
          "Pooling summarizes a region, for example by retaining its largest activation.",
          "Object detection predicts locations and classes for objects, often as labelled bounding boxes.",
          "Image tensors arrange pixel values by height, width and channel, often with a separate batch axis."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Evaluate the arguments to torch.tensor([[1.0, 2.0, 5.0, 3.0], [4.0, 8.0, 2.0, 1.0], [0.0,… and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "10": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Evaluate the arguments to F.max_pool2d and call it before binding mp. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to F.avg_pool2d and call it before binding ap. Check the returned type. A function that mutates in place may return None.",
          "14": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "15": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Evaluate the arguments to F.adaptive_avg_pool2d and call it before binding gap. Check the returned type. A function that mutates in place may return None.",
          "19": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Classic Architectures",
      "definition": "A convolutional architecture specifies how filters, downsampling and connections combine across layers.",
      "mins": 17,
      "tags": [
        "resnet",
        "skip connections",
        "architecture zoo",
        "efficientnet",
        "vision timeline"
      ],
      "blocks": [
        {
          "p": "CNN architecture history is a single story told five times: <b>go deeper — until depth breaks training — then fix it</b>. VGG proved depth works; ResNet proved depth is trainable; MobileNet made it cheap; EfficientNet scaled it systematically; ConvNeXt modernized it in the attention era. Know one block (the residual) deeply and you can read every model card in the zoo."
        },
        {
          "fig": {
            "t": "the CNN family tree, 1998-2026",
            "cap": "Each jump is a training-stability or efficiency innovation — read it as a timeline of solved problems.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><line x1=\"40\" y1=\"200\" x2=\"830\" y2=\"200\" stroke=\"#333\" stroke-width=\"1.4\"/><circle cx=\"80\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"180\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"280\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"380\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"480\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"580\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"680\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><circle cx=\"780\" cy=\"200\" r=\"5\" fill=\"#a78bfa\"/><rect x=\"45\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"90\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">LeNet</text><text x=\"90\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">1998 · digits</text><rect x=\"145\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"190\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">AlexNet</text><text x=\"190\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2012 · ReLU+GPU</text><rect x=\"245\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"290\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">VGG</text><text x=\"290\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2014 · 3×3 stacks</text><rect x=\"345\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"390\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">ResNet</text><text x=\"390\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2015 · skip conns</text><rect x=\"445\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"490\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">MobileNet</text><text x=\"490\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2017 · depthwise</text><rect x=\"545\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"590\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">EfficientNet</text><text x=\"590\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2019 · compound scale</text><rect x=\"645\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"690\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">ViT</text><text x=\"690\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2020 · pure attention</text><rect x=\"745\" y=\"120\" width=\"90\" height=\"60\" rx=\"8\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"790\" y=\"145\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">ConvNeXt</text><text x=\"790\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">2022 · modern conv</text><text x=\"430\" y=\"30\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">Top-1 ImageNet error: 30% → 26% → 7% → 3.5% → transformer parity by 2021</text><text x=\"90\" y=\"105\" text-anchor=\"middle\" fill=\"#fb7185\" font-size=\"10\">deep nets stall here…</text><text x=\"390\" y=\"105\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10\">…until residual learning unlocks 100+ layers</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The zoo at a glance"
        },
        {
          "table": {
            "head": [
              "Model",
              "Year",
              "Key idea",
              "Params",
              "Legacy"
            ],
            "rows": [
              [
                "LeNet-5",
                "1998",
                "conv + subsample for digits",
                "60K",
                "the blueprint"
              ],
              [
                "AlexNet",
                "2012",
                "ReLU + GPU + dropout at scale",
                "60M",
                "ignited the deep learning era"
              ],
              [
                "VGG-16",
                "2014",
                "uniform 3×3 stacks, depth 16",
                "138M",
                "simplicity; heavy head"
              ],
              [
                "GoogLeNet",
                "2014",
                "inception: parallel multi-scale blocks",
                "6.8M",
                "branch-and-merge thinking"
              ],
              [
                "ResNet-50",
                "2015",
                "residual skip connections",
                "25M",
                "THE backbone; still everywhere"
              ],
              [
                "DenseNet",
                "2017",
                "concatenate all previous features",
                "8M",
                "feature reuse; heavy memory"
              ],
              [
                "MobileNetV2",
                "2018",
                "depthwise-separable + inverted residuals",
                "3.4M",
                "mobile/edge standard"
              ],
              [
                "EfficientNet-B0..7",
                "2019",
                "compound-scale depth/width/resolution",
                "5-66M",
                "systematic scaling law"
              ],
              [
                "ConvNeXt-T",
                "2022",
                "conv net with transformer training tricks",
                "28M",
                "convnets strike back"
              ]
            ],
            "cap": "Params from the original papers. The interview answer: know ResNet deeply, recognize the rest."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "ResNet — the idea that unlocked depth"
        },
        {
          "p": "Past ~20 layers, plain stacks train WORSE than shallower ones — not overfitting, plain optimization failure: the identity function is hard to express through stacks of nonlinear layers. ResNet's fix: <b>make every block learn a residual F(x) and add the input back</b> — <code>y = F(x) + x</code>. If a layer is useless it learns F≈0 and passes x through untouched; gradients flow through the skip highway regardless of depth, and 152-layer nets train as easily as 19."
        },
        {
          "math": "y = \\mathcal{F}(x, \\{W_i\\}) + x \\qquad \\frac{\\partial y}{\\partial x} = \\frac{\\partial \\mathcal{F}}{\\partial x} + 1",
          "mcap": "the \"+1\" in the gradient is the whole trick — even if ∂F/∂x vanishes, the signal still flows"
        },
        {
          "code": "import torch, torch.nn as nn\n\nclass Bottleneck(nn.Module):\n    \"\"\"ResNet-50's building block: 1x1 squeeze -> 3x3 spatial -> 1x1 expand\"\"\"\n    # Build 1x1 channel-squeeze, 3x3 spatial, and 1x1 4x-expansion conv+BN stages\n    def __init__(self, cin, mid, stride=1):\n        super().__init__()\n        self.conv1 = nn.Conv2d(cin, mid, 1, bias=False)          # squeeze channels\n        self.bn1   = nn.BatchNorm2d(mid)\n        # Apply 3x3 spatial conv at reduced mid channels followed by BatchNorm\n        self.conv2 = nn.Conv2d(mid, mid, 3, stride=stride, padding=1, bias=False)\n        self.bn2   = nn.BatchNorm2d(mid)\n        self.conv3 = nn.Conv2d(mid, 4*mid, 1, bias=False)        # expand back\n        # Finish 1x1 expansion BN and add 1x1 shortcut if stride or channels change\n        self.bn3   = nn.BatchNorm2d(4*mid)\n        self.down  = None\n        if stride != 1 or cin != 4*mid:                          # match shapes for the skip\n            # Project residual shortcut to match output stride and 4*mid channels\n            self.down = nn.Sequential(nn.Conv2d(cin, 4*mid, 1, stride=stride, bias=False),\n                                      nn.BatchNorm2d(4*mid))\n    # Route residual skip idt around the three-layer bottleneck transformation\n    def forward(self, x):\n        idt = x if self.down is None else self.down(x)\n        out = torch.relu(self.bn1(self.conv1(x)))\n        # Run 3x3 and 1x1 expansion layers, then add shortcut before final ReLU\n        out = torch.relu(self.bn2(self.conv2(out)))\n        out = self.bn3(self.conv3(out))\n        return torch.relu(out + idt)\n\n# Test 64->256 bottleneck block at 56x56 and summarize ResNet-50 param count\nblk = Bottleneck(64, 64)\nx = torch.randn(2, 64, 56, 56)\nprint(\"bottleneck 64->256:\", tuple(blk(x).shape), \"| params:\", f\"{sum(p.numel() for p in blk.parameters()):,}\")\n# Note full ResNet-50 stage layout and ~25.6M total parameter count\nprint(\"a ResNet-50 stage = 3 such blocks; 4 stages = 16 blocks + stem + head = 25.6M params\")",
          "lang": "python",
          "label": "ResNet-50's bottleneck block, from scratch",
          "out": "bottleneck 64->256: (2, 256, 56, 56) | params: 75,008\na ResNet-50 stage = 3 such blocks; 4 stages = 16 blocks + stem + head = 25.6M params"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "How the modern zoo actually differs"
        },
        {
          "list": [
            "<b>Stem</b>: 7×7 s2 → three 3×3 (ResNet-V2, ConvNeXt use 4×4 s4 patchify like ViT) — cheap early context.",
            "<b>Block recipe</b>: MobileNet inverted residuals (expand → depthwise → squeeze, skip on the narrow ends); ConvNeXt: 7×7 depthwise + LayerNorm + GELU + inverted FFN ratio 4× — \"a transformer block wearing conv clothes\".",
            "<b>Normalization</b>: BN (2015) → pre-activation BN (2016) → LayerNorm/RMSNorm (transformer era) — nn:7's story retold at architecture scale.",
            "<b>Scaling</b>: EfficientNet compounds depth × width × resolution with a fixed coefficient φ: N(b) = (α^b depth, β^b width, γ^b resolution) with α·β²·γ² ≈ 2 — the template behind every \"model size family\" (B0-B7, S/M/L/XL).",
            "<b>Training recipe</b> matters as much as architecture by 2020: augmentation + optimizer + LR schedule closed most of the ViT-vs-CNN gap (ResNet-Strikes-Back, DeiT)."
          ]
        },
        {
          "code": "import torch, torch.nn as nn\n\n# compound scaling, the EfficientNet law, in runnable form\n# Map compound coefficient b to scaled depth, width multiplier, and input resolution\ndef scaled_config(b, a=1.2, bw=1.1, br=1.15):\n    return {\"depth\": int(1.0 * a**b), \"width\": 1.0 * bw**b, \"res\": int(224 * br**b)}\n\n# Print EfficientNet-style scaling table for b = 0..3\nprint(\"b | depth | width | resolution\")\nfor b in range(4):\n    c = scaled_config(b)\n    # Format each compound-scaled configuration row\n    print(f\"{b} |  {c['depth']:>3}  | {c['width']:.2f}  | {c['res']}\")\n\n# Explain how joint scaling balances FLOPs (~2^b) across all three dimensions\nprint()\nprint(\"rule of thumb kept by all families: depth grows linearly,\")\nprint(\"width & resolution grow ~sqrt-linearly — FLOPs grow ~2^b overall\")",
          "lang": "python",
          "label": "the compound-scaling law as a function",
          "out": "b | depth | width | resolution\n0 |    1  | 1.00  | 224\n1 |    1  | 1.10  | 257\n2 |    1  | 1.21  | 296\n3 |    1  | 1.33  | 340\n\nrule of thumb kept by all families: depth grows linearly,\nwidth & resolution grow ~sqrt-linearly — FLOPs grow ~2^b overall"
        },
        {
          "iq": [
            {
              "q": "Explain residual connections and why they enable very deep networks.",
              "a": "Each block learns F(x) with the identity added: y = F(x) + x. Two consequences: (1) optimization — if a block is not needed it learns F≈0 (identity is the default, not something to fight for), and (2) gradients — ∂y/∂x = ∂F/∂x + 1, so the signal has a multiplicative-1 highway backward and never vanishes from depth alone. This turned 152-layer training from impossible to boring and is why skip connections appear in U-Net, transformers (residual stream), and every stack since."
            },
            {
              "q": "Why did VGG use only 3×3 convs, stacking two or three of them?",
              "a": "Two 3×3 convs chained have a 5×5 receptive field with 18 params (2·3²) vs 25 for one 5×5, plus an extra ReLU non-linearity between them — strictly more expressive per parameter and per FLOP. Three 3×3s give 7×7 RF with 27 params vs 49. VGG's uniform recipe also made architecture simple and transferable — the design habit of composing small uniform blocks that every later net inherited."
            },
            {
              "q": "Compare ResNet's bottleneck with MobileNet's inverted residual.",
              "a": "ResNet bottleneck: wide→narrow→wide (1×1 squeeze, 3×3, 1×1 expand) with skip on the WIDE ends. MobileNetV2 inverted: narrow→wide→narrow (1×1 expand, 3×3 DEPTHWISE, 1×1 squeeze) with skip on the NARROW ends plus linear (no ReLU) output. Rationale: mobile blocks keep the cheap depthwise conv in the wide (spatial) part while compressing before/after; ResNet compresses first to make the expensive 3×3 cheap. Both are \"skip-connected hourglasses\" facing opposite directions."
            },
            {
              "q": "What is compound scaling and why beat hand-tuned width?",
              "a": "EfficientNet scales depth, width and input resolution together under a fixed FLOP budget constraint (α·β²·γ²≈2, chosen by a small grid search on the base model) instead of tuning one axis. Deeper-only nets get vanishing-gradient-slow; wider-only nets waste FLOPs on redundant channels; bigger-resolution-only saturates. The coupled law produced B0→B7 monotonically better accuracy-per-FLOP and became the template for model families everywhere — including LLM size naming."
            },
            {
              "q": "If you must pick ONE backbone for a new industrial project in 2026, what and why?",
              "a": "Default answer: a ResNet-50 or ConvNeXt-T variant from torchvision with pretrained weights — battle-tested ops, quantization support, known fine-tuning recipes, ONNX-exportable, cheap to serve; no exotic dependencies. Pick EfficientNet-V2/MobileNetV3 when latency-constrained (mobile/edge), ViT-family when you have >100K images or a large pretraining corpus and need global reasoning. The senior instinct: boring, well-supported backbones ship; novel architectures demo."
            }
          ]
        },
        {
          "hw": [
            "Implement ResNet-18 (BasicBlock: two 3×3 convs per block, stages [64,128,256,512], 2 blocks each) and count parameters — expect ~11.7M. Feed a (1,3,224,224) tensor through and print every stage's output shape.",
            "Compare param counts: your ResNet-18 vs a plain (no-skip) version of the same depth. Then train both 30 steps on synthetic data with lr=0.5 and watch which one's loss moves — the \"degradation\" experiment from the paper, miniaturized.",
            "Implement the MobileNetV2 inverted block (expand 6× → depthwise 3×3 → linear 1×1) and compare its params/FLOPs against ResNet's bottleneck at equal channel widths. Write the one-sentence design difference in your notes.",
            "Download torchvision's resnet18 (weights=\"DEFAULT\") and print its layer table with your ParamCounter from pytorch:3. Identify the stem, 4 stages, GAP head — map each to the concepts of this topic."
          ]
        }
      ],
      "check": [
        "A residual block adds x to F(x). What must align for an ordinary elementwise residual sum?",
        "Compatible shapes",
        "Identical learned weights",
        "Use a projection when channels or resolution change. The shortcut then reaches the same output shape.",
        0
      ],
      "quiz": [
        "Classic Architectures",
        [
          "Padding adds border positions. Stride is the step between adjacent filter positions.",
          "The receptive field is the input region that can influence a particular output location.",
          "A convolutional architecture specifies how filters, downsampling and connections combine across layers."
        ],
        2
      ],
      "workshop": {
        "block": 9,
        "line": 7,
        "guide": {
          "30": "Evaluate the arguments to Bottleneck and call it before binding blk. Check the returned type. A function that mutates in place may return None.",
          "31": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "32": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "34": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Call super().__init__ and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "7": "Evaluate the arguments to nn.Conv2d and call it before binding self.conv1. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to nn.BatchNorm2d and call it before binding self.bn1. Check the returned type. A function that mutates in place may return None.",
          "10": "Evaluate the arguments to nn.Conv2d and call it before binding self.conv2. Check the returned type. A function that mutates in place may return None.",
          "11": "Evaluate the arguments to nn.BatchNorm2d and call it before binding self.bn2. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to nn.Conv2d and call it before binding self.conv3. Check the returned type. A function that mutates in place may return None.",
          "14": "Evaluate the arguments to nn.BatchNorm2d and call it before binding self.bn3. Check the returned type. A function that mutates in place may return None.",
          "15": "Evaluate None before assigning self.down. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "16": "Enter this branch only if stride != 1 or cin != 4 * mid is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "22": "Evaluate x if self.down is None else self.down(x) before assigning idt. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "23": "Evaluate the arguments to torch.relu and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "25": "Evaluate the arguments to torch.relu and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "26": "Evaluate the arguments to self.bn3 and call it before binding out. Check the returned type. A function that mutates in place may return None.",
          "27": "Return torch.relu(out + idt) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "18": "Evaluate the arguments to nn.Sequential and call it before binding self.down. Check the returned type. A function that mutates in place may return None."
        }
      }
    },
    {
      "title": "Transfer Learning",
      "definition": "Transfer learning starts from previously learned features and adapts them to a new task.",
      "mins": 26,
      "tags": [
        "transfer learning",
        "pretrained",
        "fine-tuning",
        "feature extraction",
        "resnet18"
      ],
      "blocks": [
        {
          "p": "Nobody trains ImageNet from scratch anymore. You take a backbone pretrained on 1.2M images, <b>replace the head, and fine-tune</b> — reaching in 20 minutes what scratch training reaches in 20 GPU-days. Transfer learning is not a trick; it is how all practical computer vision is done, and the recipe below is the one you will copy-paste forever."
        },
        {
          "fig": {
            "t": "replace the head, freeze or fine-tune",
            "cap": "The backbone already knows edges→textures→parts; only the final classifier needs your data.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"30\" y=\"70\" width=\"180\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"120\" y=\"105\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">PRETRAINED</text><text x=\"120\" y=\"125\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">ResNet-18 on ImageNet</text><text x=\"120\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">11.7M params · edges→objects</text><text x=\"120\" y=\"165\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10\">frozen (or low LR)</text><line x1=\"210\" y1=\"125\" x2=\"280\" y2=\"125\" stroke=\"#22c55e\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"290\" y=\"70\" width=\"180\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"380\" y=\"105\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">YOUR HEAD</text><text x=\"380\" y=\"125\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">GAP → Linear(512 → K)</text><text x=\"380\" y=\"145\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">trained on your data</text><text x=\"380\" y=\"165\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"10\">high LR, fast</text><line x1=\"470\" y1=\"125\" x2=\"540\" y2=\"125\" stroke=\"#a78bfa\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"550\" y=\"70\" width=\"140\" height=\"110\" rx=\"10\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"620\" y=\"100\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">DATA</text><text x=\"620\" y=\"120\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">100 images/class</text><text x=\"620\" y=\"138\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">augmented</text><text x=\"620\" y=\"156\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"10\">is usually enough</text><line x1=\"690\" y1=\"125\" x2=\"750\" y2=\"125\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"760\" y=\"85\" width=\"80\" height=\"80\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"800\" y=\"122\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"12\" font-weight=\"700\">95%+</text><text x=\"800\" y=\"142\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"10\">accuracy</text><text x=\"430\" y=\"225\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">optional stage 2: unfreeze the top stage with a tiny LR for a few epochs</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The two-minute version that already works"
        },
        {
          "code": "import torch, torch.nn as nn, time\nimport torchvision\n\n# 1) pretrained backbone (downloads ~45MB once, cached after)\n# Load ImageNet-pretrained ResNet-18 backbone weights\nweights = torchvision.models.ResNet18_Weights.DEFAULT\nmodel = torchvision.models.resnet18(weights=weights)\nprint(\"original head:\", model.fc)\n\n# 2) replace the head for K classes\n# Swap the 1000-class ImageNet linear head for a fresh 4-class layer\nK = 4\nmodel.fc = nn.Linear(model.fc.in_features, K)\n\n# 3) freeze everything except the head\n# Freeze all backbone weights before selectively unfreezing the new head\nfor p in model.parameters():\n    p.requires_grad = False\nfor p in model.fc.parameters():\n    # Re-enable gradients on the new classification head only\n    p.requires_grad = True\n\n# Count trainable vs frozen parameter tensors to verify linear-probe setup\ntrainable = [n for n, p in model.named_parameters() if p.requires_grad]\nprint(\"trainable:\", trainable, \"|\", sum(p.numel() for p in model.parameters() if p.requires_grad), \"values\")\nprint(\"frozen   :\", sum(1 for p in model.parameters() if not p.requires_grad), \"tensors\")\n\n# 4) sanity forward\n# Run a dummy 224x224 forward pass under no_grad to confirm logit shapes\nx = torch.randn(2, 3, 224, 224)\nwith torch.no_grad():\n    print(\"logits:\", tuple(model(x).shape))",
          "lang": "python",
          "label": "feature extraction: freeze all, train the head",
          "out": "original head: Linear(in_features=512, out_features=1000, bias=True)\ntrainable: ['fc.weight', 'fc.bias'] | 2052 values\nfrozen   : 60 tensors\nlogits: (2, 4)"
        },
        {
          "note": {
            "t": "info",
            "title": "Why this works with 100 images per class",
            "text": "ImageNet features — edges, textures, parts — transfer across almost any visual domain (the \"features are general\" finding, 2014). Your 400 images only need to teach a 512→4 linear map, which needs maybe a few thousand gradient updates. Rule of thumb: <1K images/class → freeze + head only; 1K-100K → unfreeze top stages; >100K or domain far from natural images (medical, SAR) → consider full fine-tune or self-pretraining."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Two-stage fine-tuning — the professional recipe"
        },
        {
          "code": "import torch, torch.nn as nn, torchvision\n\nmodel = torchvision.models.resnet18(weights=None)   # structure only, for the demo\nmodel.fc = nn.Linear(512, 4)\n\n# stage 2: unfreeze layer4 (the top stage) with a much lower LR\nfor name, p in model.named_parameters():\n    p.requires_grad = name.startswith(\"layer4\") or name.startswith(\"fc\")\n\n# param groups: backbone at 10x lower LR than the head — the standard split\nhead_params   = [p for n, p in model.named_parameters() if n.startswith(\"fc\")]\nbackbone_params = [p for n, p in model.named_parameters() if n.startswith(\"layer4\")]\nopt = torch.optim.AdamW([\n    {\"params\": backbone_params, \"lr\": 1e-5},      # gently adapt learned features\n    {\"params\": head_params,   \"lr\": 1e-3},        # learn the new task fast\n], weight_decay=1e-2)\n\nprint(\"param groups:\")\nfor i, g in enumerate(opt.param_groups):\n    print(f\"  group {i}: lr={g['lr']:.0e} | {sum(p.numel() for p in g['params']):,} values\")\n\nsteps = sum(p.numel() for p in model.parameters() if p.requires_grad)\nprint(\"stage-2 trains\", f\"{steps:,}\", \"values — vs 11.7M for full fine-tune\")\nprint(\"discriminative LRs: the deeper the layer, the smaller the step\")",
          "lang": "python",
          "label": "discriminative learning rates by layer",
          "out": "param groups:\n  group 0: lr=1e-05 | 8,393,728 values\n  group 1: lr=1e-03 | 2,052 values\nstage-2 trains 8,395,780 values — vs 11.7M for full fine-tune\ndiscriminative LRs: the deeper the layer, the smaller the step"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Decision table: how much training does YOUR data need?"
        },
        {
          "table": {
            "head": [
              "Your dataset",
              "Strategy",
              "LR (head / backbone)",
              "Epochs"
            ],
            "rows": [
              [
                "&lt;100/class",
                "freeze backbone, train head + strong aug",
                "1e-3 / —",
                "20-50"
              ],
              [
                "100-1K/class",
                "two-stage: head, then unfreeze layer4",
                "1e-3 / 1e-5",
                "10 + 10"
              ],
              [
                "1K-100K/class",
                "full fine-tune with discriminative LRs",
                "3e-4 / 3e-5",
                "10-30"
              ],
              [
                "domain gap (medical, remote sensing)",
                "consider replacing stem + full fine-tune",
                "1e-4 / 1e-5",
                "30-100"
              ],
              [
                "&gt;1M images, novel domain",
                "pretrain from scratch (DINO/SimCLR style)",
                "recipe-dependent",
                "days"
              ]
            ],
            "cap": "Batch-norm stats: when freezing, put frozen BN layers in eval() even during training — their running stats are ImageNet's, and updating them on 400 images poisons them."
          }
        },
        {
          "note": {
            "t": "warn",
            "title": "The frozen-BN trap",
            "text": "The #1 transfer-learning bug: freezing weights but leaving BatchNorm layers in train() mode. Their running_mean/var then update toward YOUR small dataset, corrupting the statistics the frozen layers were calibrated for — validation accuracy degrades epoch by epoch for no visible reason. Fix: model.eval() on frozen modules, model.train() on trainable ones, or replace BN with GroupNorm when fine-tuning tiny-data."
          }
        },
        {
          "iq": [
            {
              "q": "Why does transfer learning work at all — what is actually shared between tasks?",
              "a": "Early-to-mid conv layers learn generic visual features (edges, colors, textures, part shapes) that are properties of the physical world, not of ImageNet's 1000 classes — verified by Yosinski et al. 2014: features transfer until roughly layer 3-6, beyond which they specialize. Your task reuses the generic 80% and learns only the task-specific head. In language the same logic powers pretrained LMs; in vision it started here."
            },
            {
              "q": "Feature extraction vs fine-tuning — when does each win?",
              "a": "Feature extraction (freeze backbone, train head) wins on small data (&lt;1K/class), when the domain matches pretraining, and when inference-time compute is all you care about. Fine-tuning wins when data is plentiful or the domain gap is large — frozen ImageNet features are mediocre for X-rays or SAR imagery. Two-stage (head first, then unfreeze top with low LR) is the safe default that captures both."
            },
            {
              "q": "What is the frozen-BatchNorm bug and its one-line fix?",
              "a": "Frozen BN layers left in train() mode keep updating running_mean/var toward your small fine-tune set — statistics the frozen conv weights were never calibrated for — so val accuracy degrades as training proceeds. Fix: call .eval() on frozen modules (or exclude them from model.train() propagation). Detection: print a frozen BN's running_mean after epoch 1 vs init — if it moved, you have the bug."
            },
            {
              "q": "Why use lower LR for pretrained layers than for the new head?",
              "a": "Pretrained weights sit in a good basin tuned over millions of images; big steps knock them out of it (catastrophic forgetting of generic features). The new head starts random and needs fast movement. Discriminative LRs (e.g. 1e-3 head / 1e-5 backbone) let each part move at its own natural rate — a 100× split is standard, deepening by 10× per stage for aggressive fine-tunes (ULMFiT pattern)."
            },
            {
              "q": "Your fine-tuned model trains well but performs badly on the test distribution. Diagnose with transfer learning in mind.",
              "a": "First check pipeline parity: test transforms must match train (same resize/crop/normalization) — mismatches dominate. Then the classic trio: (1) overfitting to augmented train specifics — reduce aug or add regularization; (2) domain gap between your train collection and deployment images (lighting, sensor) — collect deployment-like data or stronger augmentation; (3) the frozen-BN bug silently corrupting stats. Finally compare against a feature-extraction baseline — if it beats your fine-tune, your LR/LR-schedule is wrecking the backbone."
            }
          ]
        },
        {
          "hw": [
            "Run the real thing: download resnet18 weights, build a 3-class synthetic-image Dataset (colored shapes), run the two-stage recipe for 10+10 epochs, and report train/val curves for both stages.",
            "Prove the BN bug: fine-tune with frozen backbone left in train() mode, plot val accuracy across epochs, then re-run with frozen modules in eval() — compare the curves. Keep both plots; the divergence is the lesson.",
            "Measure the transfer gap: train the same head from scratch (random backbone) vs pretrained on 200 images, and report final val accuracy. That delta is the value of pretraining, quantified on your data.",
            "Export your fine-tuned model to ONNX (pytorch:7 code) and measure single-image inference latency CPU vs the original 1000-class model — head swap changes almost nothing; deployment cost lives in the backbone."
          ]
        },
        {
          "h": "Compare two image classifiers fairly"
        },
        {
          "p": "Use the field kit vision.py experiment. Start with --smoke and then --fashion. Fit the linear baseline and CNN on identical training rows. Use validation to choose epochs and keep the test hidden. Repeat with a second seed. Compare per-class recalls before choosing a more expensive backbone. The sample below analyzes a three-class confusion matrix whose rows are true classes."
        },
        {
          "code": "# Define a 3x3 confusion matrix (rows = true class, cols = predicted class)\nmatrix = [[40,8,2],[6,30,4],[2,3,5]]\nfor i,row in enumerate(matrix):\n    # Find each class's recall (diagonal / row sum) and largest off-diagonal confusion\n    errors = [(count,j) for j,count in enumerate(row) if j!=i]\n    print(i, \"recall\", row[i]/sum(row), \"largest confusion\", max(errors))\n# Compute overall accuracy as sum of diagonal entries over total predictions\nprint(\"accuracy\",sum(row[i] for i,row in enumerate(matrix))/sum(map(sum,matrix)))",
          "label": "Compare two image classifiers fairly",
          "lang": "python",
          "verify": "run",
          "out": "0 recall 0.8 largest confusion (8, 1)\n1 recall 0.75 largest confusion (6, 0)\n2 recall 0.5 largest confusion (3, 1)\naccuracy 0.75"
        },
        {
          "task": "Which class should receive more investigation?",
          "solution": "Class two has recall 0.5 despite 75% overall accuracy. Inspect its errors, support and label consistency. Test augmentation on training rows only and compare the same class again."
        }
      ],
      "check": [
        "A pretrained backbone stays fixed in the first experiment. Which weights learn the new labels?",
        "A newly fitted task head",
        "Only frozen layers",
        "The head learns a mapping from existing features. Unfreeze later blocks only if validation supports the change.",
        1
      ],
      "quiz": [
        "A newly replaced output layer has random weights. Which parameters should a frozen-backbone baseline update?",
        [
          "Only the frozen layers.",
          "The new classification head.",
          "All parameters except the head."
        ],
        1
      ],
      "workshop": {
        "block": 4,
        "line": 5,
        "guide": {
          "5": "Evaluate torchvision.models.ResNet18_Weights.DEFAULT before assigning weights. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate the arguments to torchvision.models.resnet18 and call it before binding model. Check the returned type. A function that mutates in place may return None.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "11": "Evaluate 4 before assigning K. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "Evaluate the arguments to nn.Linear and call it before binding model.fc. Check the returned type. A function that mutates in place may return None.",
          "16": "Bind p to each item of model.parameters(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "18": "Bind p to each item of model.fc.parameters(). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "23": "Build trainable by iterating over model.named_parameters(). Follow one retained item through each filter and into the output.",
          "24": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Evaluate the arguments to torch.randn and call it before binding x. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate False before assigning p.requires_grad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "20": "Evaluate True before assigning p.requires_grad. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "31": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      },
      "appliedQuiz": true
    },
    {
      "title": "Data Augmentation",
      "definition": "Augmentation creates varied training examples through transformations intended to preserve the target meaning.",
      "mins": 14,
      "tags": [
        "data augmentation",
        "torchvision transforms v2",
        "randaugment",
        "augmentation policy"
      ],
      "blocks": [
        {
          "p": "Data augmentation creates <b>label-preserving variations of every image — for free</b>. A flipped cat is still a cat; a color-jittered one still a cat. The network now sees effectively millions of samples instead of thousands, which is the single cheapest regularizer in vision and the reason modern training recipes are 50% transforms by line count."
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "The core transforms, observed"
        },
        {
          "code": "import torch\nfrom torchvision.transforms import v2\n\n# Create a random CHW float image in [0, 1] compatible with torchvision v2\ntorch.manual_seed(0)\nimg = torch.rand(3, 64, 64)                    # CHW float [0,1] — v2 tensors-native\n\n# Compose horizontal flip, padded random crop, and color jitter transforms\nH = v2.Compose([\n    v2.RandomHorizontalFlip(p=1.0),\n    v2.RandomCrop(64, padding=4),\n    # Apply random color jitter and finalize the v2 Compose pipeline\n    v2.ColorJitter(brightness=0.4, contrast=0.4, saturation=0.4),\n])\n\n# Apply stochastic pipeline 3 times and compare channel stats and shape invariance\nprint(\"original mean/std:\", img.mean().item().__round__(3), img.std().item().__round__(3))\nfor i in range(3):\n    a = H(img)\n    # Log mean, std, max, and shape preservation across augmented draws\n    print(f\"aug {i}: mean {a.mean().item():.3f} | std {a.std().item():.3f} | \"\n          f\"max {a.max().item():.2f} | same-shape {tuple(a.shape) == tuple(img.shape)}\")\n\n# Verify RandomHorizontalFlip(p=1.0) matches explicit width-axis tensor reversal\nflip_check = torch.equal(torch.flip(img, dims=[2]), v2.RandomHorizontalFlip(p=1.0)(img))\nprint(\"flip(p=1) is a true mirror:\", flip_check)",
          "lang": "python",
          "label": "three augmentations on one tensor",
          "out": "original mean/std: 0.502 0.288\naug 0: mean 0.413 | std 0.300 | max 0.96 | same-shape True\naug 1: mean 0.452 | std 0.253 | max 0.91 | same-shape True\naug 2: mean 0.596 | std 0.368 | max 1.00 | same-shape True\nflip(p=1) is a true mirror: True"
        },
        {
          "list": [
            "<b>Geometric</b>: flip, rotate, crop, resize-scale, perspective — safe when the label survives (letters and faces break under flips!).",
            "<b>Photometric</b>: brightness/contrast/saturation jitter, grayscale — simulates lighting; safe almost always.",
            "<b>Destructive</b>: random erasing/cutout, mixup (blend two images + labels), cutmix (paste patches + mixed labels) — stronger, slightly label-blurring, standard in top recipes.",
            "<b>Policy-based</b>: RandAugment / TrivialAugment — sample N ops from a fixed menu per image; no search needed, near-SOTA free."
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "The transform pipeline, ordered correctly"
        },
        {
          "code": "import torch\nfrom torchvision.transforms import v2\n\n# Order training transforms: spatial crop/flip, RandAugment, float scaling, normalize\ntrain_tf = v2.Compose([\n    v2.RandomResizedCrop(224, scale=(0.6, 1.0), antialias=True),   # 1. geometry FIRST\n    v2.RandomHorizontalFlip(),\n    # Apply RandAugment policy, cast uint8 to [0,1] float32, and normalize channels\n    v2.RandAugment(num_ops=2, magnitude=9),                        # 2. policy ops\n    v2.ToDtype(torch.float32, scale=True),                         # 3. THEN uint8->float\n    v2.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),  # 4. LAST\n])\n# Keep evaluation pipeline deterministic: resize, center crop, scale, normalize\neval_tf = v2.Compose([\n    v2.Resize(256, antialias=True),\n    v2.CenterCrop(224),\n    # Scale evaluation tensor to float32 and apply matching ImageNet stats\n    v2.ToDtype(torch.float32, scale=True),\n    v2.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),\n])\n\n# Test both pipelines on a synthetic uint8 image and verify identical output shape\nx_uint8 = (torch.rand(3, 300, 300) * 255).to(torch.uint8)\nprint(\"train out:\", tuple(train_tf(x_uint8).shape), train_tf(x_uint8).dtype)\nprint(\"eval  out:\", tuple(eval_tf(x_uint8).shape), eval_tf(x_uint8).dtype)\n# Highlight deterministic evaluation vs randomized training transforms\nprint(\"train has randomness, eval is deterministic — eval must NEVER flip/jitter\")",
          "lang": "python",
          "label": "the production transform pipeline (v2 API)",
          "out": "train out: (3, 224, 224) torch.float32\neval  out: (3, 224, 224) torch.float32\ntrain has randomness, eval is deterministic — eval must NEVER flip/jitter"
        },
        {
          "note": {
            "t": "warn",
            "title": "Two bugs that eat weeks",
            "text": "1) Augmenting eval data — a RandomCrop in eval_tf makes validation accuracy a random variable; metrics must be deterministic. 2) Normalizing before uint8→float scaling — Normalize on 0-255 tensors produces astronomically wrong values (check for ~977 means). The order is geometry → policy → dtype/scale → normalize, every time."
          }
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Mixup and CutMix — the label-mixing generation"
        },
        {
          "code": "import torch, torch.nn as nn, torch.nn.functional as F\n\n# Create a linear probe and a 4-image batch with integer class labels\ntorch.manual_seed(0)\nprobe = nn.Linear(3*32*32, 4)\nx = torch.rand(4, 3, 32, 32)\n# Assign distinct integer labels and sample Mixup coefficient from Beta(0.4, 0.4)\ny = torch.tensor([0, 1, 2, 3])\n\nlam = torch.distributions.Beta(0.4, 0.4).sample()\n# Pair each image with a random batch partner and blend pixel tensors\nidx = torch.randperm(4)\nmixed_x = lam * x + (1 - lam) * x[idx]              # blend images\n# Interpolate cross-entropy losses of original and shuffled pairs by lam\nloss = lam * F.cross_entropy(probe(x.flatten(1)), y) + \\\n       (1 - lam) * F.cross_entropy(probe(x[idx].flatten(1)), y[idx])\n# Print mixup blend ratio and interpolated cross-entropy loss\nprint(f\"mixup lam={lam:.2f}: image = {lam:.0%} original + {1-lam:.0%} shuffled partner\")\nprint(f\"loss = {lam:.2f}*CE(orig) + {1-lam:.2f}*CE(partner)  -> {loss.item():.3f}\")\n# Explain how soft interpolated labels improve calibration and reduce memorization\nprint(\"labels become soft: the model learns interpolated decisions,\")\nprint(\"calibrates better, and stops memorizing single-image quirks\")",
          "lang": "python",
          "label": "mixup: images and labels blended by Beta(α,α)",
          "out": "mixup lam=0.04: image = 4% original + 96% shuffled partner\nloss = 0.04*CE(orig) + 0.96*CE(partner)  -> 1.451\nlabels become soft: the model learns interpolated decisions,\ncalibrates better, and stops memorizing single-image quirks"
        },
        {
          "table": {
            "head": [
              "Augmentation",
              "Strength",
              "Risk",
              "Default magnitude"
            ],
            "rows": [
              [
                "flip / crop",
                "mild",
                "labels that depend on orientation",
                "always on"
              ],
              [
                "ColorJitter",
                "mild-moderate",
                "color IS the class (flowers, skin)",
                "0.2-0.4"
              ],
              [
                "RandAugment",
                "strong",
                "too-high magnitude destroys signal",
                "2 ops, mag 9"
              ],
              [
                "Mixup (α=0.2-1.0)",
                "strong",
                "slower early convergence",
                "α=0.2 modern default"
              ],
              [
                "CutMix",
                "strong",
                "same as mixup",
                "α=1.0"
              ],
              [
                "heavy warp / elastic",
                "domain-specific",
                "useless for natural images",
                "medical/document only"
              ]
            ],
            "cap": "Match augmentation to label semantics — the senior question is always \"does the label survive this transform?\""
          }
        },
        {
          "iq": [
            {
              "q": "Why does data augmentation act as regularization, mechanically?",
              "a": "It enlarges the effective training distribution: each epoch shows different label-preserving variants, so the loss surface averages over them and memorizing exact pixels stops paying. Equivalently it encodes invariances (the model must be invariant to flips/lighting) the architecture does not enforce — a soft prior. That is why augmentation beats dropout for images: it adds INFORMATION (real transformations) rather than only noise."
            },
            {
              "q": "Give three cases where a standard augmentation destroys labels.",
              "a": "1) Digit recognition with horizontal flips — 2↔5-ish and 6↔9 under rotation; flipped 2 is not a 2. 2) Left/right medical significance — a flipped X-ray with a \"left lung\" label is now wrong-sided. 3) Traffic-sign classification where hue encodes meaning (red vs blue signs) — heavy hue shifts lie. Rule: audit every transform against the labeling instructions, not against \"it looks fine to me\"."
            },
            {
              "q": "Explain mixup's loss and why it improves calibration.",
              "a": "With λ~Beta(α,α): input x̃ = λx_i + (1−λ)x_j, loss = λCE(f(x̃), y_i) + (1−λ)CE(f(x̃), y_j). The model must predict a probabilistic BLEND of two labels — it cannot be 100% confident on any image, so confidence matches accuracy better (ECE drops) and decision boundaries become linear between samples. Trade-offs: slower convergence early and worse performance on tasks needing hard single-label decisions without adjustment."
            },
            {
              "q": "Why do modern pipelines prefer RandAugment/TrivialAugment over searched policies (AutoAugment)?",
              "a": "AutoAugment searches policies with RL on the target dataset — 1000s of GPU-hours and it overfits to the search set. RandAugment fixes the search to 2 knobs (N ops, magnitude M); TrivialAugment samples one random op with random magnitude per image, no tuning at all — matching or beating searched policies at zero cost. The lesson repeats across ML: cheap randomness beats expensive search when the search signal is noisy."
            },
            {
              "q": "Your augmentation runs inside the DataLoader workers — what are the constraints?",
              "a": "Transforms must be CPU-friendly and return CPU tensors (CUDA tensors cannot cross process boundaries); each worker process re-seeds independently — use worker_init_fn or generator state or you get identical augmentations across workers; heavy PIL ops serialize the pipeline so consider v2 tensors-native ops or GPU-side augmentation (kornia) for throughput; and per-worker RAM multiplies (each holds dataset caches). Profile with num_workers 0 → 4 before assuming augmentation is free."
            }
          ]
        },
        {
          "hw": [
            "Build the label-survival audit: take 6 augmentations and apply each to a handwritten digit dataset; render before/after grids and mark each as SAFE/UNSAFE for (a) MNIST digits, (b) traffic signs, (c) cat breeds. Justify each verdict in one line.",
            "Train two models on 400 synthetic images: with flip+crop only vs flip+crop+RandAugment+Mixup. Report val accuracy and the confidence histogram — augmentation should shift the confidence distribution toward the middle.",
            "Implement CutMix from scratch (paste a random box from image j into image i, scale labels by area) and verify total loss equals the area-weighted combination. Then train with it and compare against mixup.",
            "Prove the eval-determinism rule: put a RandomCrop in eval transforms, run validation 5 times on identical data, and report the accuracy spread. Then fix it and confirm spread = 0. Feel why metrics must be deterministic."
          ]
        }
      ],
      "check": [
        "You flip a detection image left to right. What else must change?",
        "Bounding box coordinates",
        "Only file names",
        "The spatial transform must also move labels. Otherwise training receives contradictory localization targets.",
        0
      ],
      "quiz": [
        "Data Augmentation",
        [
          "Pooling summarizes a region, for example by retaining its largest activation.",
          "Padding adds border positions. Stride is the step between adjacent filter positions.",
          "Augmentation creates varied training examples through transformations intended to preserve the target meaning."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 5,
        "guide": {
          "4": "Call torch.manual_seed and discard its return value. Identify the lasting side effect or check whether the result should have been captured.",
          "5": "Evaluate the arguments to torch.rand and call it before binding img. Check the returned type. A function that mutates in place may return None.",
          "8": "Evaluate the arguments to v2.Compose and call it before binding H. Check the returned type. A function that mutates in place may return None.",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "17": "Bind i to each item of range(3). Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "24": "Evaluate the arguments to torch.equal and call it before binding flip_check. Check the returned type. A function that mutates in place may return None.",
          "25": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "18": "Evaluate the arguments to H and call it before binding a. Check the returned type. A function that mutates in place may return None.",
          "20": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Object Detection — YOLO",
      "definition": "Object detection predicts locations and classes for objects, often as labelled bounding boxes.",
      "mins": 16,
      "tags": [
        "object detection",
        "yolo",
        "iou",
        "nms",
        "map"
      ],
      "blocks": [
        {
          "p": "Detection answers \"<b>what objects are where</b>\" — a box and a class per object, not one label per image. The dominant design since 2016 is the one-stage detector (YOLO family): predict boxes directly on a dense grid in a single pass, fast enough for video. The math that makes it work — IoU, NMS, anchor/prediction matching — is 100 lines of code you can learn here, no GPU needed."
        },
        {
          "fig": {
            "t": "grid prediction → boxes → NMS",
            "cap": "Each grid cell predicts boxes + confidence; overlapping duplicates are pruned by Non-Max Suppression.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"40\" y=\"40\" width=\"180\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><line x1=\"100\" y1=\"40\" x2=\"100\" y2=\"220\" stroke=\"#1f2f3f\" stroke-width=\"1\"/><line x1=\"160\" y1=\"40\" x2=\"160\" y2=\"220\" stroke=\"#1f2f3f\" stroke-width=\"1\"/><line x1=\"40\" y1=\"100\" x2=\"220\" y2=\"100\" stroke=\"#1f2f3f\" stroke-width=\"1\"/><line x1=\"40\" y1=\"160\" x2=\"220\" y2=\"160\" stroke=\"#1f2f3f\" stroke-width=\"1\"/><rect x=\"58\" y=\"62\" width=\"80\" height=\"70\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2\"/><text x=\"98\" y=\"55\" text-anchor=\"middle\" fill=\"#a78bfa\" font-size=\"9\">car 0.92</text><rect x=\"130\" y=\"130\" width=\"72\" height=\"72\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"166\" y=\"124\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"9\">dog 0.88</text><text x=\"130\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">grid predictions (S×S)</text><line x1=\"230\" y1=\"130\" x2=\"290\" y2=\"130\" stroke=\"#38bdf8\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><rect x=\"300\" y=\"40\" width=\"180\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><rect x=\"55\" y=\"60\" width=\"85\" height=\"72\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><rect x=\"62\" y=\"66\" width=\"82\" height=\"70\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><rect x=\"128\" y=\"128\" width=\"74\" height=\"74\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><rect x=\"134\" y=\"132\" width=\"72\" height=\"72\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/><text x=\"390\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">duplicates everywhere</text><line x1=\"490\" y1=\"130\" x2=\"550\" y2=\"130\" stroke=\"#facc15\" stroke-width=\"1.6\" marker-end=\"url(#ar)\"/><text x=\"520\" y=\"118\" text-anchor=\"middle\" fill=\"#facc15\" font-size=\"10\">NMS</text><rect x=\"560\" y=\"40\" width=\"180\" height=\"180\" fill=\"#0d0d0d\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><rect x=\"55\" y=\"60\" width=\"85\" height=\"72\" fill=\"none\" stroke=\"#a78bfa\" stroke-width=\"2.4\"/><rect x=\"128\" y=\"128\" width=\"74\" height=\"74\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.4\"/><text x=\"650\" y=\"240\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">final: 1 box per object</text><rect x=\"760\" y=\"70\" width=\"80\" height=\"120\" rx=\"10\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"800\" y=\"115\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"11\" font-weight=\"700\">mAP</text><text x=\"800\" y=\"135\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">precision</text><text x=\"800\" y=\"150\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">× recall</text><text x=\"800\" y=\"165\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"9\">@ IoU 0.5</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "IoU — the one metric detection is built on"
        },
        {
          "math": "\\text{IoU} = \\frac{|B_{pred} \\cap B_{gt}|}{|B_{pred} \\cup B_{gt}|}",
          "mcap": "1.0 = perfect overlap, 0 = no overlap; a detection \"counts\" when IoU ≥ threshold (0.5 classic, 0.5:0.95 in COCO)"
        },
        {
          "code": "import torch\n\ndef iou(a, b):\n    # Compute intersection rectangle coordinates by clamping non-overlapping gaps to 0\n    \"\"\"boxes as [x1, y1, x2, y2]\"\"\"\n    ix1, iy1 = torch.max(a[0], b[0]), torch.max(a[1], b[1])\n    ix2, iy2 = torch.min(a[2], b[2]), torch.min(a[3], b[3])\n    # Compute clamped overlap area and divide by combined union area\n    inter = (ix2 - ix1).clamp(min=0) * (iy2 - iy1).clamp(min=0)\n    area_a = (a[2]-a[0]) * (a[3]-a[1])\n    area_b = (b[2]-b[0]) * (b[3]-b[1])\n    # Guard denominator with 1e-9 epsilon and return scalar IoU\n    return inter / (area_a + area_b - inter + 1e-9)\n\n# Define ground-truth box and three candidate predictions (tight, shifted, miss)\ngt   = torch.tensor([10., 10., 50., 50.])\np1   = torch.tensor([12., 11., 52., 51.])     # good detection\np2   = torch.tensor([30., 30., 70., 70.])     # half-off\np3   = torch.tensor([200., 200., 240., 240.]) # miss\n# Score each box against ground truth using the standard IoU >= 0.5 threshold\nfor name, p in [(\"p1 tight\", p1), (\"p2 half-off\", p2), (\"p3 miss\", p3)]:\n    print(f\"IoU({name}) = {iou(gt, p):.3f}  -> {'counts @0.5' if iou(gt, p) >= 0.5 else 'miss @0.5'}\")",
          "lang": "python",
          "label": "IoU in 8 lines — the language of all detection papers",
          "out": "IoU(p1 tight) = 0.863  -> counts @0.5\nIoU(p2 half-off) = 0.143  -> miss @0.5\nIoU(p3 miss) = 0.000  -> miss @0.5"
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Non-Max Suppression — one box per object"
        },
        {
          "code": "import torch\n\ndef nms(boxes, scores, iou_thr=0.5):\n    # Sort candidate boxes from highest to lowest confidence score\n    \"\"\"boxes (N,4) [x1,y1,x2,y2], scores (N,) -> kept indices\"\"\"\n    order = scores.argsort(descending=True)\n    keep = []\n    # Greedily accept the highest-scoring remaining box into keep list\n    while order.numel() > 0:\n        i = order[0]\n        keep.append(i.item())\n        # Stop when no other boxes remain to compare against\n        if order.numel() == 1:\n            break\n        # Slice remaining indices and compute vectorized IoU against the selected box\n        rest = order[1:]\n        # IoU of best box against the rest (vectorized)\n        ix1 = torch.maximum(boxes[i, 0], boxes[rest, 0])\n        iy1 = torch.maximum(boxes[i, 1], boxes[rest, 1])\n        # Compute intersection corners and clamp negative widths/heights to zero\n        ix2 = torch.minimum(boxes[i, 2], boxes[rest, 2])\n        iy2 = torch.minimum(boxes[i, 3], boxes[rest, 3])\n        inter = (ix2-ix1).clamp(min=0) * (iy2-iy1).clamp(min=0)\n        # Compute box areas, union, and IoU ratios across all remaining candidates\n        areas = (boxes[:,2]-boxes[:,0]) * (boxes[:,3]-boxes[:,1])\n        union = areas[i] + areas[rest] - inter\n        ious = inter / union\n        # Retain only candidates whose IoU with the winning box is at or below threshold\n        order = rest[ious <= iou_thr]               # suppress heavy overlaps\n    return keep\n\n# Run NMS on two overlapping clusters plus an isolated box to verify pruning\nboxes = torch.tensor([[10,10,50,50],[11,11,51,51],[40,40,80,80],\n                      [100,100,140,140],[102,101,142,141]], dtype=torch.float)\nscores = torch.tensor([0.9, 0.8, 0.7, 0.95, 0.6])\n# Print kept box indices showing duplicate suppression within each cluster\nkept = nms(boxes, scores)\nprint(\"input boxes:\", len(boxes), \"| kept after NMS:\", kept)\nprint(\"-> highest-score box wins; overlapping duplicates die; distinct objects survive\")",
          "lang": "python",
          "label": "NMS from scratch — vectorized, deterministic",
          "out": "input boxes: 5 | kept after NMS: [3, 0, 2]\n-> highest-score box wins; overlapping duplicates die; distinct objects survive"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "The YOLO family and the two-stage rival"
        },
        {
          "table": {
            "head": [
              "Detector",
              "Type",
              "Idea",
              "Speed profile"
            ],
            "rows": [
              [
                "R-CNN → Faster R-CNN",
                "two-stage",
                "region proposals → per-region classify",
                "slower, high-accuracy heritage"
              ],
              [
                "YOLO v1-v4",
                "one-stage",
                "single grid pass, boxes + classes at once",
                "real-time pioneer"
              ],
              [
                "YOLOv5/v8 (Ultralytics)",
                "one-stage",
                "anchor-free, CSP backbone, tiny models",
                "industry default, easy API"
              ],
              [
                "SSD / RetinaNet",
                "one-stage",
                "multi-scale feature pyramid heads",
                "FPN idea lives everywhere"
              ],
              [
                "DETR",
                "transformer",
                "learned queries + Hungarian matching",
                "no NMS; heavier training"
              ],
              [
                "RT-DETR / YOLO-World",
                "hybrid",
                "real-time transformer / open-vocab",
                "2024+ frontier"
              ]
            ],
            "cap": "YOLO = \"You Only Look Once\" — one forward pass per frame. Practical default: Ultralytics YOLOv8/v11 with pretrained COCO weights."
          }
        },
        {
          "p": "The training recipe, conceptually: assign each grid cell/anchor a ground-truth object by IoU, regress (x, y, w, h) offsets + objectness + class logits, and balance the losses (box regression uses IoU-based losses like CIoU/GIoU, classification BCE or focal — nn:3's focal loss was literally invented for detection's 10⁵:1 background-to-object ratio). Modern YOLOs add: multi-scale FPN heads, anchor-free direct prediction, and decoupled cls/box heads."
        },
        {
          "code": "# the modern workflow in 10 lines (requires: pip install ultralytics)\n# from ultralytics import YOLO\n#\n# model = YOLO(\"yolov8n.pt\")                 # nano COCO-pretrained, ~6MB\n# results = model(\"street.jpg\")              # inference\n# for box in results[0].boxes:\n#     print(box.cls, box.conf, box.xyxy)     # class id, confidence, corners\n#\n# model.train(data=\"mydata.yaml\", epochs=50, imgsz=640)   # fine-tune\n# metrics = model.val()                      # mAP50, mAP50-95 per class\n# Highlight data-centric engineering priorities behind a short YOLO training script\nprint(\"YOLO training loop is 2 lines; the engineering is in the DATA:\")\nprint(\"  - boxes annotated consistently (class taxonomy, tight boxes)\")\nprint(\"  - train/val split by VIDEO or scene, never by frame (leakage!)\")\n# Note high-resolution/tiling fixes for small objects and NMS IoU tuning\nprint(\"  - small-object handling: imgsz 640->1280, or tiling\")\nprint(\"  - NMS IoU threshold: lower = fewer duplicates, more missed overlaps\")",
          "lang": "python",
          "label": "ultralytics: the 10-line production loop (illustrative)",
          "out": "YOLO training loop is 2 lines; the engineering is in the DATA:\n  - boxes annotated consistently (class taxonomy, tight boxes)\n  - train/val split by VIDEO or scene, never by frame (leakage!)\n  - small-object handling: imgsz 640->1280, or tiling\n  - NMS IoU threshold: lower = fewer duplicates, more missed overlaps",
          "noexec": false
        },
        {
          "iq": [
            {
              "q": "Explain IoU and why 0.5 is not always the right threshold.",
              "a": "IoU is intersection-over-union between predicted and ground-truth boxes — resolution-independent overlap. At IoU 0.5 (PASCAL convention) loose boxes count; COCO averages over 0.5-0.95 in 0.05 steps (mAP@[.5:.95]) because precision localization matters for downstream tracking/measurement. Production choice: match the threshold to the cost of your errors — security perimeters want strict (0.75+), person-counting tolerates loose."
            },
            {
              "q": "Walk through NMS and name its failure mode.",
              "a": "Sort detections by score; take the top, suppress all remaining boxes with IoU > threshold against it; repeat. Failure mode: two TRUE objects heavily overlapping (crowds, stacked items) — NMS deletes the second detection as a \"duplicate\". Fixes: softer scoring (Soft-NMS decays instead of deleting), higher per-class thresholds, or query-based detectors (DETR) that avoid NMS entirely via set prediction."
            },
            {
              "q": "Why did one-stage detectors need focal loss (nn:3 callback)?",
              "a": "A dense grid produces ~10⁴ box predictions per image, of which ~10 contain objects — an extreme class imbalance that drowns the useful gradient with easy-background examples (the paper measured a 10⁴:1 ratio). Focal loss down-weights well-classified examples by (1−p)^γ so training concentrates on hard/background-ambiguous anchors — this single loss made one-stage detectors MATCH two-stage accuracy for the first time (RetinaNet 2017)."
            },
            {
              "q": "mAP@[.5:.95] — explain what this number actually aggregates.",
              "a": "For each IoU threshold t in {0.50, 0.55, ..., 0.95}: compute per-class precision-recall curves from detections matched to ground truth at threshold t, take AP (area under PR curve) per class, average over classes → mAP@t; then average those 10 numbers. It jointly rewards finding all objects (recall), not hallucinating (precision), and precise localization (high-t terms). A model great at 0.5 but poor at 0.9 is loose-boxed — this metric exposes it."
            },
            {
              "q": "Your YOLO model detects small objects poorly. Rank your fixes.",
              "a": "1) Input resolution: small objects are a handful of pixels at 640 — raise imgsz to 1024/1280 (linear compute cost). 2) Tiling/inference-time slicing for aerial images. 3) Check annotation quality — small objects are the first to be mislabeled; audit 50 boxes. 4) Multi-scale training + P2 head (higher-res feature level). 5) More data of the failure class. Resolution first — it is the highest-leverage knob for the size problem specifically."
            }
          ]
        },
        {
          "hw": [
            "Implement vectorized IoU for N×N box pairs (broadcast, no loops) and verify against your loop version on 20 random box pairs. Then compute mAP@0.5 by hand on a synthetic set of 10 predictions vs 5 ground truths.",
            "Extend NMS with class-awareness (suppress only within the same class) and a soft variant (multiply scores by 1−IoU instead of deleting). Test both on overlapping boxes of different classes — where does each win?",
            "Install ultralytics, run the pretrained yolov8n on any image (or a synthetic one with drawn shapes), and print the detected boxes. Then fine-tune on a 30-image synthetic dataset and watch mAP climb — the full industrial loop in an afternoon.",
            "Build the scene-level split warning: create a 100-frame \"video\" (shifted copies), split by frame vs by scene into train/val, train a tiny detector on each, compare val mAP. The frame-split inflation is the most common detection lie."
          ]
        }
      ],
      "check": [
        "Two boxes have intersection area 20 and union area 50. What is IoU?",
        "0.4",
        "0.67",
        "Intersection over union divides shared area by total covered area. The union already subtracts overlap once.",
        1
      ],
      "quiz": [
        "Object Detection — YOLO",
        [
          "The receptive field is the input region that can influence a particular output location.",
          "Object detection predicts locations and classes for objects, often as labelled bounding boxes.",
          "Augmentation creates varied training examples through transformations intended to preserve the target meaning."
        ],
        1
      ],
      "workshop": {
        "block": 5,
        "line": 5,
        "guide": {
          "15": "Evaluate the arguments to torch.tensor and call it before binding gt. Check the returned type. A function that mutates in place may return None.",
          "16": "Evaluate the arguments to torch.tensor and call it before binding p1. Check the returned type. A function that mutates in place may return None.",
          "17": "Evaluate the arguments to torch.tensor and call it before binding p2. Check the returned type. A function that mutates in place may return None.",
          "18": "Evaluate the arguments to torch.tensor and call it before binding p3. Check the returned type. A function that mutates in place may return None.",
          "20": "Bind (name, p) to each item of [('p1 tight', p1), ('p2 half-off', p2), ('p3 miss', p3)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "5": "Evaluate (torch.max(a[0], b[0]), torch.max(a[1], b[1])) before assigning (ix1, iy1). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "6": "Evaluate (torch.min(a[2], b[2]), torch.min(a[3], b[3])) before assigning (ix2, iy2). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Compute (ix2 - ix1).clamp(min=0) and (iy2 - iy1).clamp(min=0) before applying Mult. Track units or tensor dimensions, then write the result beside inter.",
          "9": "Compute a[2] - a[0] and a[3] - a[1] before applying Mult. Track units or tensor dimensions, then write the result beside area_a.",
          "10": "Compute b[2] - b[0] and b[3] - b[1] before applying Mult. Track units or tensor dimensions, then write the result beside area_b.",
          "12": "Return inter / (area_a + area_b - inter + 1e-09) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Segmentation Intro",
      "definition": "Segmentation assigns a prediction to each pixel to describe object regions.",
      "mins": 15,
      "tags": [
        "segmentation",
        "unet",
        "skip connections",
        "dice",
        "semantic vs instance"
      ],
      "blocks": [
        {
          "p": "Segmentation is classification per pixel: every pixel gets a class, producing a mask instead of a box. It is how medicine outlines tumors, satellites count fields, and phones blur backgrounds. The architecture that still dominates — <b>U-Net</b> — is this chapter in miniature: a CNN encoder that compresses, a decoder that re-expands, and <b>skip connections that hand fine spatial detail across</b>. Its loss metric (Dice) is equally distinctive."
        },
        {
          "fig": {
            "t": "U-Net: the shape that named an architecture",
            "cap": "Downsample to understand, upsample to localize; skips carry the detail that pooling destroyed.",
            "svg": "<svg viewBox=\"0 0 860 250\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\"><defs><marker id=\"ar\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\"><path d=\"M0,0 L10,5 L0,10 z\" fill=\"#9a9a9a\"/></marker></defs><rect x=\"60\" y=\"30\" width=\"70\" height=\"55\" rx=\"6\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"95\" y=\"62\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">64</text><text x=\"95\" y=\"76\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">128²</text><rect x=\"140\" y=\"55\" width=\"60\" height=\"48\" rx=\"6\" fill=\"#101010\" stroke=\"#38bdf8\" stroke-width=\"1.4\"/><text x=\"170\" y=\"83\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">128</text><text x=\"170\" y=\"96\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">64²</text><rect x=\"210\" y=\"80\" width=\"50\" height=\"44\" rx=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"235\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">256</text><text x=\"235\" y=\"117\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">32²</text><rect x=\"270\" y=\"105\" width=\"44\" height=\"42\" rx=\"6\" fill=\"#101010\" stroke=\"#a78bfa\" stroke-width=\"1.4\"/><text x=\"292\" y=\"130\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">512</text><text x=\"292\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">16²</text><rect x=\"324\" y=\"128\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"344\" y=\"152\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"9\">1024</text><text x=\"344\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">8²</text><rect x=\"395\" y=\"128\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#101010\" stroke=\"#fb7185\" stroke-width=\"1.4\"/><text x=\"415\" y=\"152\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"9\">1024</text><text x=\"415\" y=\"162\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">8²</text><rect x=\"445\" y=\"105\" width=\"44\" height=\"42\" rx=\"6\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"467\" y=\"130\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">512</text><text x=\"467\" y=\"140\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">16²</text><rect x=\"499\" y=\"80\" width=\"50\" height=\"44\" rx=\"6\" fill=\"#101010\" stroke=\"#facc15\" stroke-width=\"1.4\"/><text x=\"524\" y=\"106\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">256</text><text x=\"524\" y=\"117\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">32²</text><rect x=\"559\" y=\"55\" width=\"60\" height=\"48\" rx=\"6\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"589\" y=\"83\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">128</text><text x=\"589\" y=\"96\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">64²</text><rect x=\"629\" y=\"30\" width=\"70\" height=\"55\" rx=\"6\" fill=\"#101010\" stroke=\"#22c55e\" stroke-width=\"1.4\"/><text x=\"664\" y=\"55\" text-anchor=\"middle\" fill=\"#e8e8e8\" font-size=\"10\">K classes</text><text x=\"664\" y=\"72\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"8\">128² mask</text><line x1=\"130\" y1=\"57\" x2=\"629\" y2=\"57\" stroke=\"#22c55e\" stroke-width=\"1.3\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><line x1=\"200\" y1=\"79\" x2=\"559\" y2=\"79\" stroke=\"#22c55e\" stroke-width=\"1.3\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><line x1=\"260\" y1=\"102\" x2=\"499\" y2=\"102\" stroke=\"#22c55e\" stroke-width=\"1.3\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><line x1=\"314\" y1=\"126\" x2=\"445\" y2=\"126\" stroke=\"#22c55e\" stroke-width=\"1.3\" stroke-dasharray=\"6 4\" marker-end=\"url(#ar)\"/><text x=\"430\" y=\"46\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"10\">skip connections (concat)</text><text x=\"430\" y=\"205\" text-anchor=\"middle\" fill=\"#9a9a9a\" font-size=\"11\">encoder = this chapter's CNN · decoder = upsampling + convs · U-shape = the name</text></svg>"
          }
        },
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Semantic vs instance vs panoptic"
        },
        {
          "table": {
            "head": [
              "Task",
              "Question",
              "Output",
              "Example"
            ],
            "rows": [
              [
                "Semantic",
                "which class is each pixel?",
                "one mask per class",
                "road / sky / building map"
              ],
              [
                "Instance",
                "which OBJECT is each pixel?",
                "one mask per object",
                "count the 7 cars individually"
              ],
              [
                "Panoptic",
                "both at once",
                "every pixel: class + instance id",
                "self-driving full scene parse"
              ],
              [
                "Binary",
                "object or background?",
                "single mask",
                "tumor vs not — medicine's default"
              ]
            ],
            "cap": "Same architecture family, different heads/decoding: semantic = per-pixel softmax; instance = mask heads per detected box (Mask R-CNN) or grouping."
          }
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Dice and IoU — segmentation's scorecard"
        },
        {
          "math": "\\text{Dice} = \\frac{2|P \\cap G|}{|P| + |G|} \\qquad \\text{IoU} = \\frac{|P \\cap G|}{|P| \\cup |G|}",
          "mcap": "P = predicted mask, G = ground truth — Dice rewards overlap even for small structures, which is why medicine prefers it over pixel accuracy"
        },
        {
          "code": "import torch\n\n# Define Dice (2*intersection / sum of areas) to measure mask overlap\ndef dice_score(pred, gt, eps=1e-7):\n    pred = pred.float()\n    inter = (pred * gt).sum()\n    # Normalize twice the intersection by total foreground pixels\n    return 2 * inter / (pred.sum() + gt.sum() + eps)\n\n# Define IoU (Jaccard index) for binary segmentation masks\ndef iou_score(pred, gt, eps=1e-7):\n    inter = (pred * gt).sum()\n    union = ((pred + gt) > 0).float().sum()\n    # Return intersection over union with epsilon stability\n    return inter / (union + eps)\n\n# Simulate a 20x20 target and a 2-pixel shifted prediction on a 64x64 grid\ngt   = torch.zeros(64, 64); gt[20:40, 20:40] = 1            # 20x20 tumor\npred = torch.zeros(64, 64); pred[22:42, 22:42] = 1          # 2px shifted\nacc  = (pred == gt).float().mean()\n# Contrast misleading 99% pixel accuracy against honest Dice and IoU scores\nprint(f\"pixel accuracy: {acc:.3f}   <- 99%+ but USELESS for small objects\")\nprint(f\"dice: {dice_score(pred, gt):.3f} | iou: {iou_score(pred, gt):.3f}  <- honest\")\nprint()\n# Show a tiny 4x4 lesion where accuracy saturates near 1.0 even on small regions\ntiny_gt = torch.zeros(64, 64); tiny_gt[30:34, 30:34] = 1     # 4x4 lesion\ntiny_pred = torch.zeros(64, 64); tiny_pred[30:34, 30:34] = 1\n# Compare pixel accuracy vs Dice on small targets\nprint(f\"perfect tiny lesion: accuracy {(tiny_pred==tiny_gt).float().mean():.4f}, dice {dice_score(tiny_pred, tiny_gt):.3f}\")\nprint(\"-> accuracy is blind to rare classes; dice sees everything\")",
          "lang": "python",
          "label": "why segmentation never reports plain accuracy",
          "out": "pixel accuracy: 0.963   <- 99%+ but USELESS for small objects\ndice: 0.810 | iou: 0.681  <- honest\n\nperfect tiny lesion: accuracy 1.0000, dice 1.000\n-> accuracy is blind to rare classes; dice sees everything"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Building the U-Net double-conv and the full shape story"
        },
        {
          "code": "import torch, torch.nn as nn\n\nclass DoubleConv(nn.Module):\n    \"\"\"(conv 3x3 + BN + ReLU) x2 — the U-Net workhorse\"\"\"\n    # Initialize Sequential block of two 3x3 conv-BN-ReLU layers\n    def __init__(self, cin, cout):\n        super().__init__()\n        self.net = nn.Sequential(\n            # First 3x3 conv+BN+ReLU preserving spatial dimensions\n            nn.Conv2d(cin, cout, 3, padding=1, bias=False), nn.BatchNorm2d(cout), nn.ReLU(inplace=True),\n            nn.Conv2d(cout, cout, 3, padding=1, bias=False), nn.BatchNorm2d(cout), nn.ReLU(inplace=True),\n        )\n    # Apply DoubleConv forward pass\n    def forward(self, x): return self.net(x)\n\n# Build 3-level U-Net encoder, transposed-conv decoder, and 1x1 pixel head\nclass UNet(nn.Module):\n    def __init__(self, cin=3, K=2):\n        super().__init__()\n        # Create encoder stages doubling channels from cin -> 64 -> 128 -> 256\n        self.d1 = DoubleConv(cin, 64)\n        self.d2 = DoubleConv(64, 128)\n        self.d3 = DoubleConv(128, 256)\n        # Add 2x2 max pooling and stride-2 transposed-conv upsampling layers\n        self.pool = nn.MaxPool2d(2)\n        self.u2 = nn.ConvTranspose2d(256, 128, 2, stride=2)   # learned upsampling\n        self.u1 = nn.ConvTranspose2d(128, 64, 2, stride=2)\n        # Merge concatenated skip features and project final 64 channels to K class logits\n        self.c2 = DoubleConv(256, 128)                        # concat(d2 skip) -> 128+128\n        self.c1 = DoubleConv(128, 64)                         # concat(d1 skip) -> 64+64\n        self.head = nn.Conv2d(64, K, 1)                       # per-pixel logits\n\n    # Save encoder feature maps s1, s2 before pooling for skip connections\n    def forward(self, x):\n        s1 = self.d1(x)                    # 64,  H\n        s2 = self.d2(self.pool(s1))        # 128, H/2\n        b  = self.d3(self.pool(s2))        # 256, H/4  (bottleneck)\n        # Concatenate upsampled decoder features with matching encoder skips along channel dim\n        y  = self.c2(torch.cat([self.u2(b), s2], dim=1))\n        y  = self.c1(torch.cat([self.u1(y), s1], dim=1))\n        return self.head(y)\n\n# Run a 128x128 batch through U-Net and verify per-pixel (B, K, H, W) logits\nnet = UNet(cin=3, K=4)\nx = torch.randn(2, 3, 128, 128)\nwith torch.no_grad():\n    # Evaluate forward pass under no_grad and report shapes and parameter count\n    out = net(x)\nprint(\"input :\", tuple(x.shape), \"-> mask logits:\", tuple(out.shape))\nprint(\"params:\", f\"{sum(p.numel() for p in net.parameters()):,}\",\n      # Highlight U-Net skip resolution vs bottleneck semantics\n      \"| skips carry resolution, bottleneck carries semantics\")",
          "lang": "python",
          "label": "a working U-Net in 40 lines",
          "out": "input : (2, 3, 128, 128) -> mask logits: (2, 4, 128, 128)\nparams: 1,864,324 | skips carry resolution, bottleneck carries semantics"
        },
        {
          "list": [
            "<b>Why concat skips, not sum</b>: the decoder needs BOTH the up-featured semantics (from below) and the raw edges (from the encoder at the same resolution) — concatenation keeps both streams distinct for the following convs to weigh.",
            "<b>Upsampling choices</b>: ConvTranspose2d (learned, can checkerboard) vs <code>interpolate + conv</code> (smooth, modern default — nn.Upsample(mode=\"bilinear\") then 3×3).",
            "<b>Loss</b>: CE over classes + Dice (or soft-Dice differentiable) — CE calibrates, Dice fights imbalance; the combo is the medical-imaging standard.",
            "<b>Modern variants</b>: Attention U-Net (gate the skips), U-Net++ (nested dense skips), TransUNet/MedSAM (transformer bottleneck) — all keep the U shape."
          ]
        },
        {
          "iq": [
            {
              "q": "Why is U-Net so dominant in segmentation when fancier architectures exist?",
              "a": "Three reasons: (1) the skip design directly answers the core tension — semantics need downsampling, pixel precision forbids it, skips hand both across; (2) it trains from scratch on tiny datasets (medical: 30 scans) because the encoder is a plain CNN and augmentation carries it; (3) the shape is resolution-agnostic and head-swap-friendly — diffusion models adopted the SAME backbone for denoising prediction, which re-lifed the entire U-Net ecosystem in the 2020s."
            },
            {
              "q": "Dice vs IoU — when do the numbers disagree and why does medicine prefer Dice?",
              "a": "They are monotonically related (Dice = 2·IoU/(1+IoU)) but Dice weights overlap by the SUM of sizes while IoU divides by union — for small structures the same absolute miss costs less Dice (2·2/(4+20)=0.167) than IoU (2/20=0.10)... actually for tiny masks Dice is the more forgiving, higher-variance metric, and its gradient behaves better on small objects during training. Medicine standardized on Dice because lesions are small, class-imbalanced, and per-case reporting (dice per scan) maps to clinical review."
            },
            {
              "q": "Explain why plain accuracy fails as a segmentation metric.",
              "a": "A tumor covering 1% of pixels gives a 99%-accurate model that predicts \"no tumor everywhere\" — clinically useless. Segmentation classes are extreme-imbalanced BY CONSTRUCTION, so aggregate accuracy is dominated by background. Dice/IoU condition on the predicted and true structures themselves; per-class Dice plus boundary metrics (HD95) are the honest reporting set."
            },
            {
              "q": "How does instance segmentation differ architecturally from semantic?",
              "a": "Semantic: one head, K channels, per-pixel softmax — wolves and two sheep become class masks with no object identity. Instance: detect objects first (boxes/proposals) then predict a mask PER object (Mask R-CNN: RoIAlign + small FCN head), or cluster per-pixel embeddings (SOLO/panoptic). The head choice follows from the question: \"which class\" needs softmax; \"which object\" needs per-instance representations, typically via detection."
            },
            {
              "q": "Your U-Net predicts decent interiors but ragged, broken boundaries. Diagnose.",
              "a": "Classic resolution/skip problem: (1) verify skips actually concat at matching resolutions (a shape bug silently drops them); (2) add boundary-aware supervision (weighted CE emphasizing edges, or a boundary head); (3) check upsampling artifacts — ConvTranspose checkerboarding: switch to bilinear+conv; (4) increase input resolution or reduce pooling stages — 4 downsamplings on 128px inputs leaves 8px bottleneck, too coarse; (5) evaluate with boundary metrics (HD95) — Dice alone hides raggedness."
            }
          ]
        },
        {
          "hw": [
            "Train the 40-line U-Net on synthetic shapes (circles/squares on noise) for 300 steps with CE+soft-Dice loss; render predicted masks vs ground truth and report final Dice per class.",
            "Swap ConvTranspose2d for bilinear interpolate+conv and compare (a) val Dice, (b) checkerboard artifact in an upsampled single-channel feature map (render it!). Then explain which you would ship.",
            "Implement soft-Dice loss (differentiable) and prove on paper + code that with all-correct predictions its gradient vanishes while CE does not — the reason the standard recipe is CE + Dice, not Dice alone.",
            "Build a boundary-IoU evaluator: erode ground-truth masks by 2px, compute IoU within the boundary band only, and add it to your eval loop. Watch how your \"good Dice\" model may still have terrible boundaries — the metric gap interviewers love."
          ]
        }
      ],
      "check": [
        "A binary mask contains class IDs. Which resize method preserves those discrete IDs?",
        "Nearest neighbour",
        "Bilinear then treat values as class IDs",
        "Mixing adjacent labels can invent fractional classes. Use continuous interpolation for suitable images or logits instead.",
        1
      ],
      "quiz": [
        "Segmentation Intro",
        [
          "Image tensors arrange pixel values by height, width and channel, often with a separate batch axis.",
          "Segmentation assigns a prediction to each pixel to describe object regions.",
          "Transfer learning starts from previously learned features and adapts them to a new task."
        ],
        1
      ],
      "workshop": {
        "block": 8,
        "line": 4,
        "guide": {
          "17": "Evaluate 1 before assigning gt[20:40, 20:40]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "18": "Evaluate 1 before assigning pred[22:42, 22:42]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "19": "Evaluate the arguments to (pred == gt).float().mean and call it before binding acc. Check the returned type. A function that mutates in place may return None.",
          "21": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "22": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "23": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "25": "Evaluate 1 before assigning tiny_gt[30:34, 30:34]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "26": "Evaluate 1 before assigning tiny_pred[30:34, 30:34]. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "28": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "29": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "4": "Evaluate the arguments to pred.float and call it before binding pred. Check the returned type. A function that mutates in place may return None.",
          "5": "Evaluate the arguments to (pred * gt).sum and call it before binding inter. Check the returned type. A function that mutates in place may return None.",
          "7": "Return 2 * inter / (pred.sum() + gt.sum() + eps) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "11": "Evaluate the arguments to (pred * gt).sum and call it before binding inter. Check the returned type. A function that mutates in place may return None.",
          "12": "Evaluate the arguments to (pred + gt > 0).float().sum and call it before binding union. Check the returned type. A function that mutates in place may return None.",
          "14": "Return inter / (union + eps) to the caller. Execution leaves this function immediately. Which input would take a different exit?"
        }
      }
    },
    {
      "title": "Trace the receptive field of a network",
      "definition": "The receptive field is the input region that can influence a particular output location.",
      "blocks": [
        {
          "p": "A defect spans nine pixels. How much input can one final feature observe? Track the theoretical receptive field and the spacing between neighbouring outputs in input coordinates. Start with one pixel and a jump of one."
        },
        {
          "flow": [
            [
              "Input",
              "Field 1, jump 1"
            ],
            [
              "3 × 3 conv",
              "Field 3, jump 1"
            ],
            [
              "2 × 2 pool",
              "Field 4, jump 2"
            ],
            [
              "3 × 3 conv",
              "Field 8, jump 2"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "A kernel of width k with dilation d spans 1 + (k−1)d positions. Each additional position contributes the current jump in input pixels. Update the field with the old jump first, then multiply the jump by stride. The final convolution adds 2 × 2 = 4 pixels."
        },
        {
          "sim": "cnn"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "cnn"
        },
        {
          "code": "# Track theoretical receptive field and cumulative stride through CNN layers\ndef trace(layers):\n    field = jump = 1\n    # Expand field by (kernel - 1) * dilation * current_jump at each layer\n    for k,stride,dilation in layers:\n        field += (k-1)*dilation*jump\n        jump *= stride\n        # Log intermediate receptive field and jump after each conv or pool layer\n        print(\"Field\",field,\"jump\",jump)\n    return field\n# Compare standard 3x3 conv vs dilated-2 conv after a stride-2 pooling layer\nprefix = [(3,1,1),(2,2,1)]\nassert trace(prefix+[(3,1,1)]) == 8\nassert trace(prefix+[(3,1,2)]) == 12",
          "lang": "python",
          "label": "lab_cnn.py",
          "out": "Field 3 jump 1\nField 4 jump 2\nField 8 jump 2\nField 3 jump 1\nField 4 jump 2\nField 12 jump 2"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The result is a theoretical span for an interior unit. Padding can replace real samples with constants near edges. Dilation can introduce holes, and learned weights may concentrate influence near the centre. An eight-pixel field cannot observe both ends of a nine-pixel pattern at once."
        },
        {
          "task": "Double the final dilation. Can one interior unit now span nine pixels?",
          "solution": "The final layer adds 2 × 2 × 2 = 8, reaching 12 pixels. Verify valid coverage and feature map size before assuming the design improves accuracy."
        },
        {
          "bridge": "cnn:2",
          "name": "Padding & Strides",
          "source": null
        }
      ],
      "mins": 14,
      "tags": [
        "Chapter lab",
        "receptive field",
        "dilation",
        "stride"
      ],
      "check": [
        "Which quantity changes immediately when only the final stride changes?",
        "Output spacing",
        "The span of a single final window",
        "Stride places consecutive windows farther apart. The width of one window depends on earlier jumps, kernel and dilation.",
        0
      ],
      "quiz": [
        "Trace the receptive field of a network",
        [
          "Transfer learning starts from previously learned features and adapts them to a new task.",
          "The receptive field is the input region that can influence a particular output location.",
          "Image tensors arrange pixel values by height, width and channel, often with a separate batch axis."
        ],
        1
      ],
      "transfer": [
        "An image side is 9 pixels. Kernel 3, stride 2, padding 1 on both sides and dilation 1. What is the output side?",
        "Count valid starts in an 11-pixel padded row.",
        5.0,
        "Starts 0,2,4,6,8 fit. floor((9+2−3)/2)+1 = 5. Changing stride changes spatial size without changing kernel parameter count."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "11": "Evaluate [(3, 1, 1), (2, 2, 1)] before assigning prefix. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "12": "The invariant is trace(prefix + [(3, 1, 1)]) == 8. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "13": "The invariant is trace(prefix + [(3, 1, 2)]) == 12. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate 1 before assigning field. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Bind (k, stride, dilation) to each item of layers. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "9": "Return field to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Update field using (k - 1) * dilation * jump. Compare before and after. Mutable objects may also change through another reference.",
          "6": "Update jump using stride. Compare before and after. Mutable objects may also change through another reference.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
