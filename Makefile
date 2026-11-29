.PHONY: install api test migrate

install:
	python -m pip install -r requirements.txt

api:
	python -m uvicorn backend.app.main:app --reload

test:
	python -m pytest backend/tests ml/tests

migrate:
	python -m alembic -c backend/alembic.ini upgrade head
