"""Resolve a dynamically named JSON input across room modules."""
from functools import lru_cache
from pathlib import Path

@lru_cache(None)
def component_path(name):
    if Path(name).name != name or not name.endswith('.json'):
        raise ValueError(name)
    matches = list((Path(__file__).resolve().parents[1] / 'src').rglob(name))
    if len(matches) != 1:
        raise ValueError(f'Expected a single module file for {name}: {matches}')
    return matches[0]
