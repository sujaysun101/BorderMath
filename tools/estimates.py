
"""Save and reopen crossing cost estimates."""
from dataclasses import dataclass, field
@dataclass
class Estimate: name:str; saved_on:str; items:list=field(default_factory=list)
    # items are (label, amount) pairs
def total(est): return round(sum(a for _,a in est.items),2)
class EstimateBook:
    def __init__(self): self._saved={}
    def save(self, est):
        if not est.name: raise ValueError("estimate needs a name")
        self._saved[est.name]=est; return est
    def reopen(self, name):
        if name not in self._saved: raise ValueError(f"no saved estimate: {name}")
        return self._saved[name]
    def list_saved(self): return [(e.name,e.saved_on,total(e)) for e in self._saved.values()]
