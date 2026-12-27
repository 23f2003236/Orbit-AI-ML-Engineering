"""Dependency check without downloading checkpoints."""
# Import distribution metadata and core ML libraries to verify environment wiring.
from importlib.metadata import version
import torch,transformers,sentence_transformers
from transformers import AutoTokenizer,AutoModelForCausalLM,CLIPModel,pipeline
from sentence_transformers import SentenceTransformer,CrossEncoder
# Print installed package versions for reproducibility checks.
for p in ("torch","transformers","sentence-transformers","numpy","pillow"):
    print(p,version(p))
# Confirm GPU visibility and basic CPU tensor arithmetic without loading weights.
print("CUDA",torch.cuda.is_available(),"CPU tensor",torch.ones(2).sum().item())