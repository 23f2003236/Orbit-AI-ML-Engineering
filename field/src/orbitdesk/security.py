"""Decisions use trusted host state. Never take grant lists from generated text."""
from dataclasses import dataclass
# Generated draft bound to the requesting principal and exact source revisions used.
@dataclass
class Draft:
    text:str
    principal:str
    versions:dict[str,int]

def release(draft,principal,allowed):
    # Reject drafts with empty provenance or belonging to a different caller principal.
    if not draft.versions or draft.principal!=principal:return "discard"
    # Verify every cited source still matches the trusted host's active allowed revision.
    if any(allowed.get(k)!=v for k,v in draft.versions.items()):return "discard"
    return draft.text

def safe_event(event):
    # Whitelist only coarse outcome labels when logging events so raw private data never leaks.
    outcome=event.get("outcome")
    if outcome not in ("ok","review","denied"):outcome="unknown"
    return {"outcome":outcome}

if __name__=="__main__":
    # Verify release() against matching, stale, and revoked grants, plus safe_event() redaction.
    x=Draft("30 days","a",{"r":2})
    for grants in [{"r":2},{"r":3},{}]:
        print(release(x,"a",grants))
    print(safe_event({"outcome":"ok","raw":"private fixture"}))