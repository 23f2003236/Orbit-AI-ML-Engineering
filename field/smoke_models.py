"""Dependency check without downloading checkpoints."""
from importlib.metadata import version
import torch,transformers,sentence_transformers
from transformers import AutoTokenizer,AutoModelForCausalLM,CLIPModel,pipeline
from sentence_transformers import SentenceTransformer,CrossEncoder
for p in ("torch","transformers","sentence-transformers","numpy","pillow"):
    print(p,version(p))
print("CUDA",torch.cuda.is_available(),"CPU tensor",torch.ones(2).sum().item())