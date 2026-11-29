from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from backend.app.db import Base, get_db
from backend.app.main import app


@pytest.fixture
def client() -> Iterator[TestClient]:
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(test_engine)

    def override_get_db() -> Iterator[Session]:
        with Session(test_engine) as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(test_engine)
        test_engine.dispose()


def test_property_can_be_created_and_listed(client: TestClient) -> None:
    created = client.post("/api/v1/properties", json={"name": "Sample Hotel", "city": "Pune"})
    assert created.status_code == 201
    assert created.json()["name"] == "Sample Hotel"

    listed = client.get("/api/v1/properties")
    assert [property_record["id"] for property_record in listed.json()] == [created.json()["id"]]


def test_booking_upload_is_validated_without_saving(client: TestClient) -> None:
    response = client.post(
        "/api/v1/uploads/bookings/validate",
        files={
            "file": (
                "bookings.csv",
                "booking_reference,room_type_id,arrival_date,departure_date\nB1,1,2026-12-01,2026-12-02\n",
                "text/csv",
            )
        },
    )
    assert response.status_code == 200
    assert response.json()["valid"] is True
    assert response.json()["row_count"] == 1
