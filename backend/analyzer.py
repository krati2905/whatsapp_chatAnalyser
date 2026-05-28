"""
Chat Analyser
Computes all statistics from a ParsedChat object.
"""

import re
from collections import Counter, defaultdict
from datetime import datetime
from typing import Any

import emoji as emoji_lib

from parser import ParsedChat

# Common stop-words to filter from word cloud
STOP_WORDS = {
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'shall', 'can', 'this', 'that', 'these',
    'those', 'i', 'you', 'he', 'she', 'we', 'they', 'it', 'my', 'your',
    'his', 'her', 'our', 'their', 'its', 'me', 'him', 'us', 'them',
    'what', 'which', 'who', 'how', 'when', 'where', 'why', 'not', 'no',
    'so', 'if', 'then', 'than', 'as', 'up', 'out', 'about', 'into',
    'ok', 'okay', 'yes', 'yeah', 'ya', 'yep', 'nah', 'oh', 'ah', 'ha',
    'haha', 'lol', 'omg', 'hmm', 'hm', 'hey', 'hi', 'hello', 'bye',
    'just', 'like', 'get', 'got', 'go', 'going', 'come', 'know', 'think',
    'media', 'omitted', 'image', 'video', 'audio', 'sticker', 'gif',
}

DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']


def analyse_chat(parsed: ParsedChat) -> dict[str, Any]:
    msgs = parsed.messages
    if not msgs:
        raise ValueError("No messages to analyse.")

    total = len(msgs)
    participants = list(parsed.participants)

    # ── Date range ────────────────────────────────────────────────────────
    first_ts = msgs[0].timestamp
    last_ts = msgs[-1].timestamp
    days_span = max((last_ts - first_ts).days, 1)
    date_range = f"{first_ts.strftime('%b %d, %Y')} – {last_ts.strftime('%b %d, %Y')}"

    # ── Per-sender counts ─────────────────────────────────────────────────
    sender_counts: Counter = Counter()
    sender_chars: Counter = Counter()
    for m in msgs:
        if not m.is_media:
            sender_counts[m.sender] += 1
            sender_chars[m.sender] += len(m.content)

    top_senders = [
        {'name': s, 'count': c, 'avg_length': round(sender_chars[s] / max(c, 1))}
        for s, c in sender_counts.most_common()
    ]
    most_active_user = top_senders[0]['name'] if top_senders else 'N/A'

    # ── Temporal distributions ────────────────────────────────────────────
    hourly = [0] * 24
    day_of_week = [0] * 7       # 0=Mon ... 6=Sun
    daily_counts: Counter = Counter()

    for m in msgs:
        hourly[m.timestamp.hour] += 1
        day_of_week[m.timestamp.weekday()] += 1
        daily_counts[m.timestamp.date()] += 1

    peak_hour = hourly.index(max(hourly))
    peak_day = DAYS_OF_WEEK[day_of_week.index(max(day_of_week))]

    # Heatmap: day-of-week × hour
    heatmap: dict[int, dict[int, int]] = defaultdict(lambda: defaultdict(int))
    for m in msgs:
        heatmap[m.timestamp.weekday()][m.timestamp.hour] += 1
    heatmap_serializable = {
        d: dict(hours) for d, hours in heatmap.items()
    }

    # ── Message lengths ───────────────────────────────────────────────────
    text_msgs = [m for m in msgs if not m.is_media]
    avg_length = round(sum(len(m.content) for m in text_msgs) / max(len(text_msgs), 1), 1)

    # ── Media ─────────────────────────────────────────────────────────────
    media_msgs = [m for m in msgs if m.is_media]
    media_breakdown = Counter(m.media_type for m in media_msgs if m.media_type)
    link_count = sum(1 for m in msgs if m.has_link)
    media_breakdown['links'] = link_count

    # ── Emojis ────────────────────────────────────────────────────────────
    all_emojis: list[str] = []
    for m in msgs:
        all_emojis.extend(
            e['emoji'] for e in emoji_lib.emoji_list(m.content)
        )

    emoji_counts = Counter(all_emojis)
    top_emojis = [{'emoji': e, 'count': c} for e, c in emoji_counts.most_common(20)]
    total_emojis = len(all_emojis)

    # ── Word cloud ────────────────────────────────────────────────────────
    word_pattern = re.compile(r'\b[a-zA-Z]{3,}\b')
    all_words: list[str] = []
    for m in text_msgs:
        words = word_pattern.findall(m.content.lower())
        all_words.extend(w for w in words if w not in STOP_WORDS)

    word_counts = Counter(all_words)
    top_words = [{'word': w, 'count': c} for w, c in word_counts.most_common(60)]

    # ── Sample messages for AI context ────────────────────────────────────
    sample_size = min(300, total)
    step = max(total // sample_size, 1)
    sample_messages = [
        {'sender': msgs[i].sender, 'content': msgs[i].content, 'ts': msgs[i].timestamp.isoformat()}
        for i in range(0, total, step)
        if not msgs[i].is_media
    ][:300]

    return {
        'total_messages': total,
        'total_participants': len(participants),
        'participants': participants,
        'date_range': date_range,
        'days_span': days_span,
        'avg_messages_per_day': round(total / days_span, 1),
        'most_active_user': most_active_user,
        'top_senders': top_senders,
        'peak_hour': peak_hour,
        'peak_day': peak_day,
        'hourly_distribution': hourly,
        'day_of_week_distribution': day_of_week,
        'activity_heatmap': heatmap_serializable,
        'avg_message_length': avg_length,
        'media_count': len(media_msgs),
        'media_breakdown': dict(media_breakdown),
        'total_emojis': total_emojis,
        'unique_emojis': len(emoji_counts),
        'top_emojis': top_emojis,
        'top_words': top_words,
        '_sample_messages': sample_messages,
    }
