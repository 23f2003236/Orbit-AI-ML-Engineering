"""Dependency inversion. Only the composition root chooses infrastructure."""
from typing import Protocol,TypeVar,Generic
from dataclasses import dataclass
from collections.abc import Callable
from .policy import answer

T=TypeVar("T")
@dataclass(frozen=True)
class Reply(Generic[T]):
    value:T
    version:str
class Lookup(Protocol):
    def __call__(self,owner:str,q:str) -> tuple[str|None,str]: ...
def serve(owner:str,q:str,lookup:Lookup)->Reply[str]:
    key,value=lookup(owner,q)
    return Reply(f"[{key}] {value}" if key else "ask a person","v3")
if __name__=="__main__":
    for fn in (answer,lambda owner,q:(None,"timeout")):
        print(serve("north","refund",fn))