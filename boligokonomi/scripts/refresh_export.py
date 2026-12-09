#!/usr/bin/env python3
"""Refresh Excel Power Query and write local JSON snapshots; no business calculations live here."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import tempfile
import time
from datetime import date, datetime, timezone
from pathlib import Path


EXPORTS = {
    "fakturaer.json": ("Godkendte fakturaer", ["LeverandorID", "Leverandor", "Kategori", "Fakturanummer", "Fakturadato", "PeriodeStart", "PeriodeSlut", "Maengde", "Enhed", "BelobExMoms", "BelobInklMoms", "Aconto", "Gebyrer", "Efterregulering", "BelobTilAnalyse"]),
    "forbrug.json": ("Forbrug", ["Maaned", "Kategori", "Enhed", "Belob", "Maengde", "AntalFakturaer"]),
    "beboere.json": ("Beboerdata", ["BeboerID", "Navn", "Indflytningsdato", "Fraflytningsdato", "Fordelingsandel", "AktivNu"]),
    "fordeling.json": ("Fordeling", ["Maaned", "Kategori", "BeboerID", "Navn", "Dage", "BelobFordelt", "Fordelingsstatus"]),
    "budget.json": ("BudgetData", ["BudgetID", "Maaned", "Kategori", "Budgetbelob"]),
}


def as_matrix(value):
    if value is None:
        return []
    if isinstance(value, tuple):
        if not value:
            return []
        if isinstance(value[0], tuple):
            return [list(row) for row in value]
        return [list(value)]
    return [[value]]


def json_value(value):
    if value is None:
        return None
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, float) and (value != value or abs(value) == float("inf")):
        return None
    if hasattr(value, "item"):
        try:
            return value.item()
        except Exception:
            pass
    return value


def parameter(book, key, fallback):
    try:
        table = book.Worksheets("Indstillinger").ListObjects("tblParametre")
        values = as_matrix(table.DataBodyRange.Value)
        for row in values:
            if len(row) >= 2 and str(row[0]).strip().casefold() == key.casefold() and row[1]:
                return str(row[1])
    except Exception:
        pass
    return fallback


def duplicate_hashes(folder: Path):
    if not folder.exists():
        return []
    seen: dict[str, Path] = {}
    duplicates: list[tuple[Path, Path]] = []
    for path in folder.rglob("*.pdf"):
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in seen:
            duplicates.append((seen[digest], path))
        else:
            seen[digest] = path
    return duplicates


def table_records(sheet, allowed_columns):
    list_objects = sheet.ListObjects
    if list_objects.Count < 1:
        raise RuntimeError(f"Ingen Power Query-resultattabel på fanen {sheet.Name}. Installer forespørgslerne først.")
    table = list_objects.Item(1)
    headers = [str(x) if x is not None else "" for x in as_matrix(table.HeaderRowRange.Value)[0]]
    indices = [headers.index(col) if col in headers else None for col in allowed_columns]
    body = table.DataBodyRange
    rows = [] if body is None else as_matrix(body.Value)
    records = []
    for row in rows:
        if not row:
            continue
        record = {}
        for col, idx in zip(allowed_columns, indices):
            if idx is not None and idx < len(row):
                value = json_value(row[idx])
                if value != "":
                    record[col] = value
        if record:
            records.append(record)
    return records


def atomic_json(path: Path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    handle, tmp = tempfile.mkstemp(prefix=path.name + ".", suffix=".tmp", dir=path.parent)
    try:
        with os.fdopen(handle, "w", encoding="utf-8", newline="\n") as stream:
            json.dump(payload, stream, ensure_ascii=False, indent=2, allow_nan=False)
            stream.write("\n")
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def main():
    parser = argparse.ArgumentParser(description="Opdatér Power Query og eksportér JSON lokalt.")
    parser.add_argument("--workbook", type=Path, default=Path(__file__).resolve().parents[1] / "Excel" / "Boligokonomi.xlsx")
    parser.add_argument("--invoice-dir", type=Path, help="Overstyr fakturamappen fra tblParametre.")
    parser.add_argument("--export-dir", type=Path, help="Overstyr eksportmappen fra tblParametre.")
    args = parser.parse_args()
    workbook_path = args.workbook.resolve()
    if not workbook_path.is_file():
        raise SystemExit(f"Excel-filen findes ikke: {workbook_path}")

    try:
        import pythoncom
        import win32com.client
    except ImportError as exc:
        raise SystemExit("Installér Windows-afhængigheden med: py -m pip install pywin32") from exc

    pythoncom.CoInitialize()
    excel = None
    book = None
    try:
        excel = win32com.client.DispatchEx("Excel.Application")
        excel.Visible = False
        excel.DisplayAlerts = False
        book = excel.Workbooks.Open(str(workbook_path))
        invoice_dir = args.invoice_dir or Path(parameter(book, "InvoiceFolder", r"C:\Boligøkonomi\Fakturaer"))
        export_dir = args.export_dir or Path(parameter(book, "ExportFolder", r"C:\Boligøkonomi\Eksport"))
        duplicates = duplicate_hashes(invoice_dir)
        if duplicates:
            details = "\n".join(f"- {a} ↔ {b}" for a, b in duplicates)
            raise SystemExit("Identiske PDF-filer blev fundet; eksport stoppet for at undgå dobbeltregistrering:\n" + details)

        book.RefreshAll()
        try:
            excel.CalculateUntilAsyncQueriesDone()
        except Exception:
            deadline = time.time() + 900
            while time.time() < deadline:
                refreshing = False
                for connection in book.Connections:
                    try:
                        if connection.OLEDBConnection.Refreshing:
                            refreshing = True
                    except Exception:
                        pass
                if not refreshing:
                    break
                time.sleep(2)
            else:
                raise TimeoutError("Power Query opdaterede ikke færdigt inden for 15 minutter.")
        book.Save()

        generated = datetime.now(timezone.utc).isoformat(timespec="seconds")
        for filename, (sheet_name, columns) in EXPORTS.items():
            records = table_records(book.Worksheets(sheet_name), columns)
            atomic_json(export_dir / filename, {"schemaVersion": 1, "exportedAt": generated, "records": records})
            print(f"{filename}: {len(records)} rækker")
        print(f"Lokal eksport færdig: {export_dir}")
    finally:
        if book is not None:
            try:
                book.Close(SaveChanges=True)
            except Exception:
                pass
        if excel is not None:
            try:
                excel.Quit()
            except Exception:
                pass
        pythoncom.CoUninitialize()


if __name__ == "__main__":
    main()
