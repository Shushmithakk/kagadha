import tempfile
import unittest
from pathlib import Path

from server import store


class Idempotency(unittest.TestCase):
    def test_retry_creates_one_record(self):
        with tempfile.TemporaryDirectory() as d:
            db = Path(d) / "t.db"
            self.assertTrue(store(db, "k1", "{}"))
            self.assertFalse(store(db, "k1", "{}"))
            self.assertTrue(store(db, "k2", "{}"))


if __name__ == "__main__":
    unittest.main()
