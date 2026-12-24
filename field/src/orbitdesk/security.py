"""Decisions use trusted host state. Never take grant lists from generated text."""
from dataclasses import dataclass
@dataclass
class Draft:
    text:str
    principal:str
    versions:dict[str,int]

def release(draft,principal,allowed):
    if not draft.versions or draft.principal!=principal:return "discard"
    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return "discard"
    return draft.text

def safe_event(event):
    outcome=event.get("outcome")
    if outcome not in ("ok","review","denied"):outcome="unknown"
    return {"outcome":outcome}

if __name__=="__main__":
    x=Draft("30 days","a",{"r":2})
    for grants in [{"r":2},{"r":3},{}]:
        print(release(x,"a",grants))
    print(safe_event({"outcome":"ok","raw":"private fixture"}))