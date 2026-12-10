"""Consent-aware task validation for future local AI audio models.

This module deliberately does not clone or imitate a person's voice. A real
model backend must be added separately and must verify explicit permission
before processing a voice that belongs to another person.
"""
from dataclasses import dataclass
from pathlib import Path

@dataclass(frozen=True)
class AudioTask:
    source: Path
    consent_confirmed: bool
    task: str = "enhance"

def validate_task(task: AudioTask) -> None:
    if not task.source.exists() or not task.source.is_file():
        raise FileNotFoundError("Audio source file does not exist")
    if task.source.suffix.lower() not in {".wav", ".mp3", ".flac", ".ogg", ".m4a"}:
        raise ValueError("Unsupported audio format")
    if not task.consent_confirmed:
        raise PermissionError("Explicit voice-owner permission is required")
    if task.task not in {"enhance", "denoise", "voice-conversion"}:
        raise ValueError("Unknown audio task")

def describe_backend() -> dict[str, str]:
    return {
        "status": "not-configured",
        "message": "Connect and test a local inference runtime before enabling AI tasks.",
    }
