"""
WhatsApp Chat Parser
Supports both Android and iOS export formats.

Android: DD/MM/YYYY, HH:MM - Sender: message
iOS:     [DD/MM/YYYY, HH:MM:SS] Sender: message
"""

import re
import unicodedata
from datetime import datetime
from dataclasses import dataclass, field
from typing import Optional

# ── Regex patterns ──────────────────────────────────────────────────────────

# Accept normal spaces and common WhatsApp export whitespace variants
TIME_PART = r'\d{1,2}:\d{2}(?::\d{2})?(?:[\s\u00A0\u202F\u2009\u2007]?[AP]M)?'

# Android: 01/12/2023, 14:35 - Alice: Hey!
ANDROID_PATTERN = re.compile(
    rf'^(\d{{1,2}}[\/\-\.]\d{{1,2}}[\/\-\.]\d{{2,4}}),?\s+({TIME_PART})\s*-\s+([^:]+):\s(.*)$',
    re.MULTILINE,
)

# iOS: [01/12/2023, 14:35:22] Alice: Hey!
IOS_PATTERN = re.compile(
    rf'^\[(\d{{1,2}}[\/\-\.]\d{{1,2}}[\/\-\.]\d{{2,4}}),\s+({TIME_PART})\]\s+([^:]+):\s(.*)$',
    re.MULTILINE,
)

def _normalize_whitespace(text: str) -> str:
    text = text.replace("â€¯", " ")
    text = text.replace("\u00C2\u00A0", " ")
    text = unicodedata.normalize("NFKC", text)
    text = text.replace("\u20AC\u0304", " ")
    text = text.replace("\u202F", " ")
    text = text.replace("\u00A0", " ")
    text = text.replace("\u2009", " ")
    text = text.replace("\u2007", " ")
    text = text.replace("\u200B", "")
    text = text.replace("\ufeff", "")
    return re.sub(r"[ \t\f\v\u00A0\u202F\u2009\u2007]+", " ", text)

OMITTED_PATTERNS = {
    'image': re.compile(r'<Media omitted>|image omitted|\.(jpg|jpeg|png|gif|webp|heic)', re.I),
    'video': re.compile(r'video omitted|\.(mp4|mov|avi|mkv)', re.I),
    'audio': re.compile(r'audio omitted|voice note|\.(mp3|ogg|opus|m4a)', re.I),
    'documents': re.compile(r'document omitted|\.(pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar)', re.I),
    'links': re.compile(r'https?://\S+'),
}

SYSTEM_MESSAGES = re.compile(
    r'Messages and calls are end-to-end encrypted|'
    r'changed the subject|'
    r'added|removed|left|joined|'
    r'changed the group|'
    r'This message was deleted|'
    r'You deleted this message',
    re.I,
)


@dataclass
class ChatMessage:
    timestamp: datetime
    sender: str
    content: str
    is_media: bool = False
    media_type: Optional[str] = None
    has_link: bool = False


@dataclass
class ParsedChat:
    messages: list = field(default_factory=list)
    participants: set = field(default_factory=set)
    raw_count: int = 0
    format: str = 'unknown'


def _parse_datetime(date_str: str, time_str: str) -> Optional[datetime]:
    """Try multiple date formats."""
    time_str = time_str.strip()
    combined = f"{date_str} {time_str}"

    formats = [
        '%d/%m/%Y %H:%M:%S', '%d/%m/%Y %H:%M',
        '%d/%m/%y %H:%M:%S', '%d/%m/%y %H:%M',
        '%m/%d/%Y %H:%M:%S', '%m/%d/%Y %H:%M',
        '%d-%m-%Y %H:%M:%S', '%d-%m-%Y %H:%M',
        '%d.%m.%Y %H:%M:%S', '%d.%m.%Y %H:%M',
        '%d/%m/%Y %I:%M:%S %p', '%d/%m/%Y %I:%M %p',
        '%m/%d/%y %I:%M %p', '%m/%d/%y %H:%M',
    ]
    for fmt in formats:
        try:
            return datetime.strptime(combined, fmt)
        except ValueError:
            continue
    return None


def _classify_media(content: str) -> tuple[bool, Optional[str]]:
    for media_type, pattern in OMITTED_PATTERNS.items():
        if media_type != 'links' and pattern.search(content):
            return True, media_type
    return False, None


def parse_chat(raw_text: str) -> ParsedChat:
    """Parse a WhatsApp export text file into structured messages."""
    raw_text = _normalize_whitespace(raw_text)
    result = ParsedChat()

    # Detect format
    if IOS_PATTERN.search(raw_text):
        pattern = IOS_PATTERN
        result.format = 'ios'
    elif ANDROID_PATTERN.search(raw_text):
        pattern = ANDROID_PATTERN
        result.format = 'android'
    else:
        raise ValueError(
            "Could not detect WhatsApp format. Please export without media and ensure the file is a valid WhatsApp export."
        )

    matches = list(pattern.finditer(raw_text))
    result.raw_count = len(matches)

    if not matches:
        raise ValueError("No messages found in the file. Please check the file format.")

    for m in matches:
        date_str, time_str, sender, content = m.groups()
        sender = sender.strip()
        content = content.strip()

        # Skip system messages
        if SYSTEM_MESSAGES.search(content) or SYSTEM_MESSAGES.search(sender):
            continue

        ts = _parse_datetime(date_str, time_str)
        if ts is None:
            continue

        is_media, media_type = _classify_media(content)
        has_link = bool(OMITTED_PATTERNS['links'].search(content))

        result.messages.append(ChatMessage(
            timestamp=ts,
            sender=sender,
            content=content,
            is_media=is_media,
            media_type=media_type,
            has_link=has_link,
        ))
        result.participants.add(sender)

    if not result.messages:
        raise ValueError("File parsed but no valid messages found. The chat may be empty or all system messages.")

    return result
