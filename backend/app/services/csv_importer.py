import csv
from dataclasses import dataclass
from io import TextIOBase
from typing import TextIO


REQUIRED_COLUMNS = {"booking_reference", "room_type_id", "arrival_date", "departure_date"}


@dataclass(frozen=True)
class CSVValidation:
    columns: list[str]
    row_count: int
    errors: list[str]

    @property
    def valid(self) -> bool:
        return not self.errors


def validate_booking_csv(file: TextIO | TextIOBase) -> CSVValidation:
    """Validate the header and required values of a booking CSV."""
    reader = csv.DictReader(file)
    columns = reader.fieldnames or []
    errors: list[str] = []
    missing = sorted(REQUIRED_COLUMNS.difference(columns))
    if missing:
        errors.append(f"Missing required columns: {', '.join(missing)}")
        return CSVValidation(columns=columns, row_count=0, errors=errors)

    row_count = 0
    for row_number, row in enumerate(reader, start=2):
        row_count += 1
        if any(not (row.get(column) or "").strip() for column in REQUIRED_COLUMNS):
            errors.append(f"Row {row_number}: required values cannot be blank")
    if row_count == 0:
        errors.append("CSV contains no booking rows")
    return CSVValidation(columns=columns, row_count=row_count, errors=errors)
