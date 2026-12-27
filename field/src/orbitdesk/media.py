"""Optional local speech transcription, text routing and page retrieval."""
def voice(path):
    # Lazy-import heavy ML and audio dependencies so callers not using voice pay zero cost.
    from transformers import pipeline
    from wave import open as wav_open
    import numpy as np
    # Open the WAV file and verify it matches Whisper's expected 16 kHz mono 16-bit PCM format.
    with wav_open(path) as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,16000):
            raise ValueError("need mono 16 kHz signed 16-bit PCM")
        # Convert signed little-endian 16-bit PCM samples into normalized [-1.0, 1.0] floats.
        waveform=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype("float32")/32768
    # Load the lightweight Whisper model on CPU (device=-1) and transcribe the audio array.
    transcribe=pipeline("automatic-speech-recognition",model="openai/whisper-tiny",device=-1)
    return transcribe(waveform)["text"]
def pages(query,paths):
    # Lazy-import CLIP, PIL, and PyTorch only when visual page ranking is requested.
    from transformers import CLIPModel,AutoProcessor
    from PIL import Image
    import torch
    # Load the pretrained CLIP vision-language model in evaluation mode for scoring.
    checkpoint="openai/clip-vit-base-patch32"
    model=CLIPModel.from_pretrained(checkpoint).eval()
    proc=AutoProcessor.from_pretrained(checkpoint)
    # Open each candidate page image and normalize to RGB color space for CLIP.
    files=[Image.open(p).convert("RGB") for p in paths]
    # Disable gradient tracking during inference to save memory and speed up scoring.
    with torch.inference_mode():
        score=model(**proc(text=[query],images=files,return_tensors="pt",padding=True)).logits_per_text[0]
    # Pair each image path with its similarity logit and sort highest-scoring first.
    return sorted(zip(paths,score.tolist()),key=lambda x:-x[1])
if __name__=="__main__":
    # Parse CLI arguments for either audio transcription routing or CLIP page retrieval.
    import argparse
    from .policy import answer
    p=argparse.ArgumentParser()
    p.add_argument("--wav")
    p.add_argument("--query")
    p.add_argument("--pages",nargs="+")
    a=p.parse_args()
    # Transcribe the WAV file and route the resulting question to the north policy lookup.
    if a.wav:
        question=voice(a.wav)
        print(question,answer("north",question))
    # Otherwise rank the provided page images against the text query.
    elif a.pages and a.query: print(pages(a.query,a.pages))
    else: p.error("provide --wav or --query and --pages")