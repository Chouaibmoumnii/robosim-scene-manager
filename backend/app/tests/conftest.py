import os
import tempfile

# Use a throwaway SQLite database for the test run, never the dev database.
os.environ.setdefault("DATABASE_URL", f"sqlite:///{tempfile.mkdtemp()}/test.db")

from app import models  # noqa: E402,F401  (registers the tables)
from app.database import Base, engine  # noqa: E402

Base.metadata.create_all(bind=engine)
