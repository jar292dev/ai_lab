# -*- coding: utf-8 -*-
"""
Tests del backup selectivo de Codex.

Comportamiento requerido:
- No copiar recursivamente ~/.codex completo.
- Respaldar unicamente configuracion declarada: config.toml, AGENTS.md,
  AGENTS.override.md (si existe), agents/, hooks.json, hooks/, rules/.
- Respaldar skills de usuario desde ~/.agents.
- No incluir auth, sesiones, logs, cache, bases SQLite, memorias ni otros
  elementos operativos de ~/.codex.
"""
import configparser
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

PROJECT = Path(__file__).resolve().parents[1]
if str(PROJECT) not in sys.path:
    sys.path.insert(0, str(PROJECT))

import backup as backup_mod  # noqa: E402
import restore as restore_mod  # noqa: E402

CONF = PROJECT / "codex" / "sources.conf"

UNDESIRED = (
    "auth.json",
    "sessions",
    "logs",
    "cache",
    "history",
    "memory",
    "memories",
    "sqlite",
    "state",
    "queue",
    "thread",
    "sandbox",
    "tmp",
    "models_cache",
    "session_index",
    "installation_id",
)


def read_sources():
    """Lee codex/sources.conf igual que backup.py y devuelve (src, dest)."""
    parser = configparser.ConfigParser(interpolation=None)
    parser.read(CONF, encoding="utf-8")
    sources = []
    for section in parser.sections():
        if not section.startswith("source"):
            continue
        src = parser.get(section, "path", fallback="").strip()
        dest = parser.get(section, "dest", fallback="").strip()
        if src and dest:
            sources.append((src, dest))
    return sources


def make_fake_home(fake_home: Path) -> None:
    """Construye un home simulado con elementos declarados y no declarados."""
    codex = fake_home / ".codex"
    agents = fake_home / ".agents"

    (codex / "agents").mkdir(parents=True)
    (codex / "hooks").mkdir(parents=True)
    (codex / "rules").mkdir(parents=True)
    (agents / "skills" / "skill-a").mkdir(parents=True)

    (codex / "config.toml").write_text('model = "gpt-5-codex"\n', encoding="utf-8")
    (codex / "AGENTS.md").write_text("# global instructions\n", encoding="utf-8")
    (codex / "AGENTS.override.md").write_text("# override\n", encoding="utf-8")
    (codex / "agents" / "reviewer.toml").write_text(
        'name = "reviewer"\n', encoding="utf-8"
    )
    (codex / "hooks.json").write_text('{"hooks": {}}\n', encoding="utf-8")
    (codex / "hooks" / "session_start.py").write_text("print('x')\n", encoding="utf-8")
    (codex / "rules" / "default.rules").write_text("allow\n", encoding="utf-8")
    (agents / ".skill-lock.json").write_text("{}\n", encoding="utf-8")
    (agents / "skills" / "skill-a" / "SKILL.md").write_text(
        "---\nname: skill-a\n---\n", encoding="utf-8"
    )

    # No declarados (deben quedar fuera del backup)
    for directory in (
        "sessions",
        "logs",
        "cache",
        "memories",
        "plugins",
        ".sandbox",
        ".tmp",
        "thread-writer-locks",
    ):
        (codex / directory).mkdir(parents=True)
        (codex / directory / "file").write_text("x", encoding="utf-8")
    for filename in (
        "auth.json",
        "history.jsonl",
        "logs_2.sqlite",
        "memories_1.sqlite",
        "queue_1.sqlite",
        "state_5.sqlite",
        "thread_history_1.sqlite",
        "models_cache.json",
        "session_index.jsonl",
        "installation_id",
    ):
        (codex / filename).write_text("x", encoding="utf-8")


def patch_expanduser(fake_home: Path):
    """Redirige Path.expanduser para que '~' resuelva contra un home simulado."""
    orig = Path.expanduser

    def fake_expanduser(self):
        parts = self.parts
        if parts and parts[0] == "~":
            return fake_home.joinpath(*parts[1:])
        return orig(self)

    return mock.patch.object(Path, "expanduser", fake_expanduser)


class CodexSelectiveBackupTests(unittest.TestCase):
    def test_a_no_full_codex_dir_copy(self):
        """Ninguna seccion copia ~/.codex completo."""
        sources = read_sources()
        self.assertTrue(sources, "sources.conf debe tener secciones [source.*]")
        for src, _ in sources:
            self.assertNotEqual(
                src,
                "~/.codex",
                "no debe existir una seccion que copie ~/.codex completo",
            )

    def test_b_required_codex_sources_declared(self):
        """Config, instrucciones, agentes, hooks y rules estan declarados."""
        paths = {src for src, _ in read_sources()}
        for expected in (
            "~/.codex/config.toml",
            "~/.codex/AGENTS.md",
            "~/.codex/AGENTS.override.md",
            "~/.codex/agents",
            "~/.codex/hooks.json",
            "~/.codex/hooks",
            "~/.codex/rules",
            "~/.agents",
        ):
            self.assertIn(expected, paths)

    def test_c_no_undesired_elements_declared(self):
        """Ningun path declarado apunta a elementos operativos no respaldables."""
        for src, _ in read_sources():
            lower = src.lower()
            for bad in UNDESIRED:
                self.assertNotIn(
                    bad,
                    lower,
                    f"el path declarado '{src}' incluye el elemento no deseado '{bad}'",
                )

    def test_e2e_backup_selective_and_restore(self):
        """End-to-end: backup.py solo copia lo declarado y restore.py lo restaura."""
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            fake_home = root / "home"
            tool_dir = root / "codex"
            tool_dir.mkdir()
            make_fake_home(fake_home)
            shutil.copy2(CONF, tool_dir / "sources.conf")

            with patch_expanduser(fake_home):
                rc = backup_mod.run_backup(tool_dir)
            self.assertEqual(rc, 0, "backup debe completarse sin errores")

            latest = tool_dir / "backups" / "latest"

            for rel in (
                "config/config.toml",
                "config/AGENTS.md",
                "config/AGENTS.override.md",
                "config/agents/reviewer.toml",
                "config/hooks.json",
                "config/hooks/session_start.py",
                "config/rules/default.rules",
                "agents/.skill-lock.json",
                "agents/skills/skill-a/SKILL.md",
            ):
                self.assertTrue((latest / rel).exists(), f"el backup debe incluir {rel}")

            for bad in (
                "auth.json",
                "sessions",
                "logs",
                "cache",
                "memories",
                "plugins",
                "history.jsonl",
                "logs_2.sqlite",
                "state_5.sqlite",
            ):
                self.assertFalse(
                    (latest / "config" / bad).exists(),
                    f"el backup no debe incluir config/{bad}",
                )

            with patch_expanduser(fake_home):
                rc = restore_mod.run_restore(tool_dir, "latest", assume_yes=True)
            self.assertEqual(rc, 0, "restore debe completarse sin errores")
            self.assertTrue((fake_home / ".codex" / "config.toml").is_file())
            self.assertTrue((fake_home / ".agents" / "skills" / "skill-a" / "SKILL.md").is_file())


if __name__ == "__main__":
    unittest.main()
