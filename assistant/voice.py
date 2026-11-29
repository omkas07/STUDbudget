"""Голос через OpenAI: распознавание записи из браузера и озвучка ответа ассистента."""

import os

from openai import OpenAI

DEFAULT_TRANSCRIBE_MODEL = "gpt-4o-mini-transcribe"
DEFAULT_SPEECH_MODEL = "gpt-4o-mini-tts"
DEFAULT_SPEECH_VOICE = "alloy"
SPEECH_LIMIT = 2000


def create_client():
    """Создаёт клиент OpenAI; без ключа сразу сообщает об этом."""
    if not os.getenv("OPENAI_API_KEY"):
        raise ValueError("для голоса нужен OPENAI_API_KEY в assistant/.env")
    return OpenAI(timeout=90)


def to_spoken(text):
    """Заменяет знаки, которые синтезатор речи может пропустить, на слова."""
    return text.replace("₸", " тенге").replace("−", "минус ")[:SPEECH_LIMIT]


def speak(text):
    """Озвучивает текст и возвращает байты файла MP3."""
    return create_client().audio.speech.create(
        model=os.getenv("SPEECH_MODEL") or DEFAULT_SPEECH_MODEL,
        voice=os.getenv("SPEECH_VOICE") or DEFAULT_SPEECH_VOICE,
        input=to_spoken(text),
        response_format="mp3",
    ).content


def transcribe(audio, content_type):
    """Возвращает текст, произнесённый в записи (audio — байты файла)."""
    extension = content_type.split("/")[1]
    result = create_client().audio.transcriptions.create(
        model=os.getenv("TRANSCRIBE_MODEL") or DEFAULT_TRANSCRIBE_MODEL,
        file=(f"voice.{extension}", audio, content_type),
        language="ru",
    )
    return result.text.strip()
