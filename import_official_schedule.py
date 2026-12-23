"""Import the official classroom/street timetable PDFs into schedule.json.

The source spreadsheets repeat a ten-minute act across adjacent grid rows and
use a green cell fill for official breaks. This importer merges both while
leaving ordinary empty/"なし" rows unpublished so the UI can render them as
generic gaps.
"""

from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict, deque
from pathlib import Path

import pdfplumber


ROOT = Path(__file__).resolve().parent
SOURCES = {
    "classroom": ROOT / "src" / "教室本タイスケ1031.pdf",
    "street": ROOT / "src" / "ストライ本タイスケ1031.pdf",
}
TIME_RE = re.compile(r"^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$")

# These two long labels overflowed into the first member cell in the source
# spreadsheet. Keep the complete official label and the intended first member.
LONG_LABELS = {
    "末永く愛される芸術をカジュアル": "末永く愛される芸術をカジュアルに",
    "よーへーにAyumu Imazuを歌わせ": "よーへーにAyumu Imazuを歌わせたい",
}
APPROVED_BAND_NAMES = {
    "ミセス（仮）": "ミセス",
    "ミセス (仮)": "ミセス",
    "KICK BACK(仮)": "KICK BACK",
    "KICK BACK (仮)": "KICK BACK",
}
MEMBER_OVERRIDES = {
    "KICK BACK": ["吉田 遥晴", "Laokulwanich Pheerawich", "富﨑 晴菜", "赤木 雪麗菜", "井芹 俊太", "神田 凌輔"],
    # The updated classroom PDF contains a broken spreadsheet expression
    # ("武田 彩+F43" / "音木須 駿介") across these two member cells.
    "glass vase": ["武田 彩音", "木須 駿介", "大塚 飛輝", "塘田 慧士", "森田航凪", "簾 耕五"],
    "tomato": ["富﨑 晴菜", "赤木 雪麗菜", "山河 千鶴", "Laokulwanich Pheerawich", "甲斐 愛梨"],
    "ピーチ🍑": ["原 菜々子", "Laokulwanich Pheerawich", "亀田 陽海歌", "内 晶矢", "濵田", "武藤 陽菜子"],
}


def clean(value: object) -> str:
    return re.sub(r"\s+", " ", str(value or "").replace("\n", " ")).strip()


def hhmm(minutes: int) -> str:
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def parse_time_range(value: str) -> tuple[str, str] | None:
    match = TIME_RE.match(clean(value))
    if not match:
        return None
    sh, sm, eh, em = map(int, match.groups())
    start = sh * 60 + sm
    end = eh * 60 + em
    # One source cell reads 10:55-10:00 although the next row begins at 11:00.
    # All source grid cells are at least five minutes, so repair the endpoint.
    if end <= start:
        end = start + 5
    return hhmm(start), hhmm(end)


def is_green_break(page: pdfplumber.page.Page, row_bbox: tuple[float, ...]) -> bool:
    center = (row_bbox[1] + row_bbox[3]) / 2
    for rect in page.rects:
        color = rect.get("non_stroking_color")
        if not isinstance(color, tuple) or len(color) < 3:
            continue
        red, green, blue = color[:3]
        if green > 0.7 and red < 0.7 and blue < 0.6 and rect["top"] <= center <= rect["bottom"]:
            return True
    return False


def canonical_band_and_members(band: str, members: list[str]) -> tuple[str, list[str]]:
    band = APPROVED_BAND_NAMES.get(band, band)
    for prefix, full_name in LONG_LABELS.items():
        if band.startswith(prefix):
            band = full_name
            # The overflowed tail was extracted as part of the first member.
            if prefix.startswith("末永く"):
                members[0:1] = ["池田亮太郎"]
            else:
                members[0:1] = ["有村 麻亞利"]
            break
    return band, members


def extract_source(path: Path, venue: str) -> list[dict]:
    raw: list[dict] = []
    current_day = 1
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            for table in page.find_tables():
                values = table.extract()
                for position, table_row in enumerate(table.rows):
                    cells = [clean(cell) for cell in values[position]]
                    if len(cells) < 5:
                        continue
                    time_range = parse_time_range(cells[2])
                    if not time_range:
                        continue
                    if cells[0] in {"1", "2"}:
                        current_day = int(cells[0])
                    start, end = time_range
                    break_row = "休憩" in cells[4] or is_green_break(page, table_row.bbox)
                    if break_row:
                        raw.append({
                            "day": current_day,
                            "venue": venue,
                            "start": start,
                            "end": end,
                            "type": "break",
                            "band": "休憩",
                            "members": [],
                        })
                        continue
                    band = cells[4]
                    if not band or band == "なし":
                        continue
                    members = [member for member in cells[5:11] if member and member != "無"]
                    band, members = canonical_band_and_members(band, members)
                    raw.append({
                        "day": current_day,
                        "venue": venue,
                        "start": start,
                        "end": end,
                        "band": band,
                        "members": members,
                    })

    merged: list[dict] = []
    for row in raw:
        previous = merged[-1] if merged else None
        same_break = previous and row.get("type") == previous.get("type") == "break"
        same_act = previous and not row.get("type") and not previous.get("type") and row["band"] == previous["band"]
        if previous and previous["day"] == row["day"] and previous["end"] == row["start"] and (same_break or same_act):
            previous["end"] = row["end"]
            continue
        merged.append(row)
    return merged


def assign_ids(rows: list[dict], old_rows: list[dict]) -> None:
    scoped: dict[tuple, deque[str]] = defaultdict(deque)
    slot_ids: dict[tuple, deque[str]] = defaultdict(deque)
    global_ids: dict[str, deque[str]] = defaultdict(deque)
    for row in old_rows:
        if row.get("type") == "break":
            continue
        scoped[(row.get("venue"), row.get("day"), row.get("band"))].append(row["id"])
        slot_ids[(row.get("venue"), row.get("day"), row.get("start"), row.get("end"))].append(row["id"])
        global_ids[row.get("band", "")].append(row["id"])

    used: set[str] = set()
    for index, row in enumerate(rows):
        if row.get("type") == "break":
            row["id"] = f"break-{row['venue']}-d{row['day']}-{row['start'].replace(':', '')}"
            used.add(row["id"])
            continue
        candidates = scoped[(row["venue"], row["day"], row["band"])]
        while candidates and candidates[0] in used:
            candidates.popleft()
        if candidates:
            row["id"] = candidates.popleft()
        else:
            candidates = slot_ids[(row["venue"], row["day"], row["start"], row["end"])]
            while candidates and candidates[0] in used:
                candidates.popleft()
            if candidates:
                row["id"] = candidates.popleft()
            else:
                candidates = global_ids[row["band"]]
                while candidates and candidates[0] in used:
                    candidates.popleft()
                row["id"] = candidates.popleft() if candidates else f"{row['venue']}-d{row['day']}-official-{index:03d}"
        used.add(row["id"])


def harmonize_member_lists(rows: list[dict]) -> None:
    """Reuse the cleanest repeated member row when spreadsheet text overlaps."""
    choices: dict[str, list[list[str]]] = defaultdict(list)
    for row in rows:
        if row.get("type") != "break":
            choices[row["band"]].append(row["members"])

    mixed_script = re.compile(r"(?=.*[A-Za-z])(?=.*[一-龯ぁ-んァ-ン])")

    def score(members: list[str]) -> tuple[int, int, int]:
        full_roman_name = int("Laokulwanich Pheerawich" in members)
        corrupt = sum(bool(mixed_script.search(member)) for member in members)
        return full_roman_name, -corrupt, len(members)

    canonical = {
        band: MEMBER_OVERRIDES.get(band, max(member_sets, key=score))
        for band, member_sets in choices.items()
    }
    for row in rows:
        if row.get("type") != "break":
            row["members"] = canonical[row["band"]]


def validate(rows: list[dict]) -> None:
    ids = [row["id"] for row in rows]
    if len(ids) != len(set(ids)):
        raise ValueError("Generated schedule contains duplicate IDs")
    for scope in {(row["day"], row["venue"]) for row in rows}:
        scoped = sorted((row for row in rows if (row["day"], row["venue"]) == scope), key=lambda row: row["start"])
        for previous, current in zip(scoped, scoped[1:]):
            if previous["end"] > current["start"]:
                raise ValueError(f"Overlapping rows in {scope}: {previous['id']} and {current['id']}")
            if previous.get("type") == current.get("type") == "break" and previous["end"] == current["start"]:
                raise ValueError(f"Unmerged adjacent breaks in {scope} at {previous['end']}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "data" / "schedule.json")
    parser.add_argument("--existing", type=Path, default=ROOT / "data" / "schedule.json")
    args = parser.parse_args()
    old_rows = json.loads(args.existing.read_text(encoding="utf-8")) if args.existing.exists() else []
    rows = [row for venue, path in SOURCES.items() for row in extract_source(path, venue)]
    rows.sort(key=lambda row: (row["day"], 0 if row["venue"] == "classroom" else 1, row["start"]))
    harmonize_member_lists(rows)
    assign_ids(rows, old_rows)
    validate(rows)
    args.output.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    performances = sum(row.get("type") != "break" for row in rows)
    breaks = len(rows) - performances
    print(f"Wrote {len(rows)} rows: {performances} performances, {breaks} breaks")


if __name__ == "__main__":
    main()
