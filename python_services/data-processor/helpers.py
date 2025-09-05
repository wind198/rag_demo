"""
Helper utilities for data processing.
"""

from typing import Dict, Any


def remove_none_fields(metadata: Dict[str, Any]) -> Dict[str, Any]:
    """
    Remove all None fields from a metadata dictionary.
    
    Args:
        metadata: Dictionary that may contain None values
        
    Returns:
        Dictionary with all None fields removed
        
    Example:
        >>> metadata = {"name": "test", "age": None, "city": "NYC", "country": None}
        >>> remove_none_fields(metadata)
        {"name": "test", "city": "NYC"}
    """
    if not isinstance(metadata, dict):
        return metadata
    
    return {key: value for key, value in metadata.items() if value is not None}
