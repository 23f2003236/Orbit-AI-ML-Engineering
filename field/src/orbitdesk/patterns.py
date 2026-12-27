"""Dependency inversion. Only the composition root chooses infrastructure."""
# Typing primitives for structural subtyping (Protocol) and generic immutable replies.
from typing import Protocol,TypeVar,Generic
from dataclasses import dataclass
from collections.abc import Callable
from .policy import answer

# Generic payload type variable for the response wrapper.
T=TypeVar("T")
@dataclass(frozen=True)
class Reply(Generic[T]):
    value:T
    version:str
# Structural interface decoupling the service layer from any concrete policy backend.
class Lookup(Protocol):
    def __call__(self,owner:str,q:str) -> tuple[str|None,str]: ...
def serve(owner:str,q:str,lookup:Lookup)->Reply[str]:
    # Delegate retrieval to the injected lookup implementation and format with a fallback message.
    key,value=lookup(owner,q)
    return Reply(f"[{key}] {value}" if key else "ask a person","v3")
if __name__=="__main__":
    # Exercise serve() with both the real policy lookup and a simulated failing stub.
    for fn in (answer,lambda owner,q:(None,"timeout")):
        print(serve("north","refund",fn))