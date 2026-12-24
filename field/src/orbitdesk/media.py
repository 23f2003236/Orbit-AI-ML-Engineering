"""Optional local speech transcription, text routing and page retrieval."""
def voice(path):
    from transformers import pipeline
    from wave import open as wav_open
    import numpy as np
    with wav_open(path) as w:
        if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,16000):
            raise ValueError("need mono 16 kHz signed 16-bit PCM")
        waveform=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2").astype("float32")/32768
    transcribe=pipeline("automatic-speech-recognition",model="openai/whisper-tiny",device=-1)
    return transcribe(waveform)["text"]
def pages(query,paths):
    from transformers import CLIPModel,AutoProcessor
    from PIL import Image
    import torch
    checkpoint="openai/clip-vit-base-patch32"
    model=CLIPModel.from_pretrained(checkpoint).eval()
    proc=AutoProcessor.from_pretrained(checkpoint)
    files=[Image.open(p).convert("RGB") for p in paths]
    with torch.inference_mode():
        score=model(**proc(text=[query],images=files,return_tensors="pt",padding=True)).logits_per_text[0]
    return sorted(zip(paths,score.tolist()),key=lambda x:-x[1])
if __name__=="__main__":
    import argparse
    from .policy import answer
    p=argparse.ArgumentParser()
    p.add_argument("--wav")
    p.add_argument("--query")
    p.add_argument("--pages",nargs="+")
    a=p.parse_args()
    if a.wav:
        question=voice(a.wav)
        print(question,answer("north",question))
    elif a.pages and a.query: print(pages(a.query,a.pages))
    else: p.error("provide --wav or --query and --pages")