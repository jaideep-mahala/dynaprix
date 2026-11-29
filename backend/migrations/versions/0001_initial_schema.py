"""Create the initial Dynaprix tables.

Revision ID: 0001_initial_schema
Revises:
"""
from alembic import op

from backend.app.db import Base
from backend.app import models  # noqa: F401 - register model metadata

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    Base.metadata.create_all(bind=op.get_bind())


def downgrade() -> None:
    Base.metadata.drop_all(bind=op.get_bind())
