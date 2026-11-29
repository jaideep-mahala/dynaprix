from io import StringIO

from backend.app.services.csv_importer import validate_booking_csv


def test_valid_booking_csv_is_accepted() -> None:
    result = validate_booking_csv(
        StringIO("booking_reference,room_type_id,arrival_date,departure_date\nB-1,2,2026-12-01,2026-12-03\n")
    )
    assert result.valid
    assert result.row_count == 1


def test_missing_required_column_is_reported() -> None:
    result = validate_booking_csv(StringIO("booking_reference,arrival_date\nB-1,2026-12-01\n"))
    assert not result.valid
    assert "room_type_id" in result.errors[0]


def test_blank_required_value_is_reported() -> None:
    result = validate_booking_csv(
        StringIO("booking_reference,room_type_id,arrival_date,departure_date\nB-1,,2026-12-01,2026-12-03\n")
    )
    assert not result.valid
    assert "Row 2" in result.errors[0]
