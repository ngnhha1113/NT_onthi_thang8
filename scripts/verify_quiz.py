"""Verify the generated data/questions.js matches the Excel workbook."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
XLSX_PATH = ROOT / "Bo_cau_hoi_Tong_hop_Tu_vung.xlsx"
OUT_PATH = ROOT / "data" / "questions.js"

VALID_ANSWERS = {"A", "B", "C", "D"}


def fail(msg: str) -> None:
    print(f"[FAIL] {msg}", file=sys.stderr)
    sys.exit(1)


def load_questions_js(path: Path):
    text = path.read_text(encoding="utf-8")
    if "window.QUESTIONS" not in text:
        fail("Khong thay window.QUESTIONS trong file sinh ra.")
    payload = text.split("window.QUESTIONS", 1)[1]
    payload = payload.lstrip(" =")
    payload = payload.rstrip().rstrip(";").strip()
    return json.loads(payload)


def main() -> None:
    if not OUT_PATH.exists():
        fail(f"Chua co file sinh ra: {OUT_PATH}. Hay chay build_quiz.py truoc.")

    records = load_questions_js(OUT_PATH)
    if not isinstance(records, list):
        fail("Cau truc khong hop le (khong phai list).")

    wb = load_workbook(XLSX_PATH, data_only=True, read_only=True)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    header = [str(h).strip() if h is not None else "" for h in rows[0]]
    header = [h for h in header if h != ""]
    data_rows = [r for r in rows[1:] if r is not None and any(c not in (None, "") for c in r)]

    print(f"Excel rows : {len(data_rows)}")
    print(f"JS records : {len(records)}")
    if len(records) != len(data_rows):
        fail("So luong cau khong khop.")

    for idx, (row, rec) in enumerate(zip(data_rows, records), start=2):
        stt = int(row[0])
        if rec["stt"] != stt:
            fail(f"Excel row {idx}: STT khong khop (excel={stt}, js={rec['stt']}).")
        if rec["topic"] != str(row[1]).strip():
            fail(f"STT {stt}: topic khong khop.")
        if rec["q"] != str(row[2]).strip():
            fail(f"STT {stt}: cau hoi khong khop.")
        expected_opts = [str(row[3]).strip(), str(row[4]).strip(), str(row[5]).strip(), str(row[6]).strip()]
        if rec["opts"] != expected_opts:
            fail(f"STT {stt}: lua chon khong khop.")
        if rec["a"] not in VALID_ANSWERS or rec["a"] != str(row[7]).strip().upper():
            fail(f"STT {stt}: dap an khong khop.")
        if rec["mean"] != str(row[8]).strip():
            fail(f"STT {stt}: y nghia khong khop.")

    stts = [rec["stt"] for rec in records]
    if stts != list(range(1, len(records) + 1)):
        fail("STT khong lien tuc tu 1..N.")

    answers = [rec["a"] for rec in records]
    bad = [a for a in answers if a not in VALID_ANSWERS]
    if bad:
        fail(f"Co dap an khong hop le: {bad[:5]}")

    print(f"[OK] {len(records)} cau khop 100% voi Excel.")


if __name__ == "__main__":
    main()
