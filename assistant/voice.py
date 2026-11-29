"""Распознавание речи через OpenAI: запись из браузера превращается в текст."""

import os

from openai import OpenAI

DEFAULT_TRANSCRIBE_MODEL = "gpt-4o-mini-transcribe"


def transcribe(audio, content_type):
    """Возвращает текст, произнесённый в записи (audio — байты файла)."""
    if not os.getenv("OPENAI_API_KEY"):
        raise ValueError("для голосового ввода нужен OPENAI_API_KEY в assistant/.env")
    extension = content_type.split("/")[1]
    result = OpenAI(timeout=90).audio.transcriptions.create(
        model=os.getenv("TRANSCRIBE_MODEL") or DEFAULT_TRANSCRIBE_MODEL,
        file=(f"voice.{extension}", audio, content_type),
        language="ru",
    )
    return result.text.strip()
