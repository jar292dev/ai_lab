import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import restore


class RestoreReplacementTests(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.root = Path(workspace.name)

    def test_restores_only_snapshot_contents_in_each_destination(self):
        tool = self.root / "tool"
        snapshot = tool / "backups" / "latest" / "config"
        snapshot.mkdir(parents=True)
        (snapshot / "saved.txt").write_text("snapshot", encoding="utf-8")
        live = self.root / "live"
        live.mkdir()
        (live / "saved.txt").write_text("current", encoding="utf-8")
        (live / "extra").mkdir()
        (live / "extra" / "nested.txt").touch()
        omitted = self.root / "omitted.txt"
        omitted.write_text("keep", encoding="utf-8")
        (tool / "sources.conf").write_text(
            f"[source.config]\npath = {live}\ndest = config\n"
            f"[source.omitted]\npath = {omitted}\ndest = missing\n",
            encoding="utf-8",
        )

        self.assertEqual(restore.run_restore(tool, "latest", assume_yes=True), 0)
        self.assertEqual({p.name for p in live.iterdir()}, {"saved.txt"})
        self.assertEqual((live / "saved.txt").read_text(encoding="utf-8"), "snapshot")
        self.assertEqual(omitted.read_text(encoding="utf-8"), "keep")

    def test_copy_failure_preserves_current_destination(self):
        snapshot = self.root / "snapshot"
        snapshot.mkdir()
        live = self.root / "live"
        live.mkdir()
        (live / "keep.txt").touch()

        def partial_copy(src, dst, *args, **kwargs):
            Path(dst).mkdir(exist_ok=True)
            (Path(dst) / "partial.txt").touch()
            raise shutil.Error("copy failed")

        with patch.object(restore.shutil, "copytree", side_effect=partial_copy):
            with self.assertRaises(shutil.Error):
                restore.restore_single(snapshot, live)
        self.assertEqual({p.name for p in live.iterdir()}, {"keep.txt"})

    def test_install_failure_puts_original_destination_back(self):
        snapshot = self.root / "snapshot.txt"
        snapshot.write_text("snapshot", encoding="utf-8")
        live = self.root / "live.txt"
        live.write_text("original", encoding="utf-8")
        rename = Path.rename

        def fail_install(path, target):
            if path.name == "replacement":
                raise OSError("install failed")
            return rename(path, target)

        with patch.object(Path, "rename", fail_install):
            with self.assertRaisesRegex(OSError, "install failed"):
                restore.restore_single(snapshot, live)
        self.assertEqual(live.read_text(encoding="utf-8"), "original")

    def test_interrupted_install_puts_original_destination_back(self):
        snapshot = self.root / "snapshot.txt"
        snapshot.write_text("snapshot", encoding="utf-8")
        live = self.root / "live.txt"
        live.write_text("original", encoding="utf-8")
        rename = Path.rename

        def interrupt_install(path, target):
            if path.name == "replacement":
                raise KeyboardInterrupt
            return rename(path, target)

        with patch.object(Path, "rename", interrupt_install):
            with self.assertRaises(KeyboardInterrupt):
                restore.restore_single(snapshot, live)
        self.assertEqual(live.read_text(encoding="utf-8"), "original")

    def test_default_confirmation_cancels_replacement(self):
        tool = self.root / "tool"
        snapshot = tool / "backups" / "latest"
        snapshot.mkdir(parents=True)
        (snapshot / "saved.txt").write_text("snapshot", encoding="utf-8")
        live = self.root / "live.txt"
        live.write_text("original", encoding="utf-8")
        (tool / "sources.conf").write_text(
            f"[source.file]\npath = {live}\ndest = saved.txt\n", encoding="utf-8"
        )

        with patch("builtins.input", return_value=""):
            self.assertEqual(restore.run_restore(tool, "latest", assume_yes=False), 1)
        self.assertEqual(live.read_text(encoding="utf-8"), "original")
