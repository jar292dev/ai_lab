# -*- coding: utf-8 -*-
"""
Tests del backup selectivo de Claude Code.

Comportamiento requerido:
- No copiar recursivamente ~/.claude completo mediante exclusiones.
- Respaldar únicamente elementos declarados explícitamente en
  claude-code/sources.conf: settings.json, settings.local.json (si existe),
  CLAUDE.md, y los directorios extensibles agents/, skills/, commands/, hooks/.
- ~/.claude.json (config raíz) se mantiene por compatibilidad con la
  arquitectura actual (restore.py restaura dest=root-config).
- No incluir cache, projects, sessions, telemetry, downloads, file-history,
  backups internos, plugins, ide ni otros elementos no declarados.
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

CONF = PROJECT / "claude-code" / "sources.conf"

# Elementos que nunca deben respaldarse de ~/.claude
UNDESIRED = (
    "plugins",
    "cache",
    "projects",
    "sessions",
    "telemetry",
    "downloads",
    "file-history",
    "backups",
    ".last-cleanup",
    "ide",
)


def read_sources():
    """Lee claude-code/sources.conf igual que backup.py y devuelve (src, dest)."""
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
    claude = fake_home / ".claude"
    (claude / "agents").mkdir(parents=True)
    (claude / "skills" / "skill-a").mkdir(parents=True)
    (claude / "commands").mkdir(parents=True)
    (claude / "hooks").mkdir(parents=True)
    # No declarados (deben quedar fuera del backup)
    (claude / "plugins").mkdir(parents=True)
    (claude / "cache").mkdir(parents=True)
    (claude / "projects" / "p").mkdir(parents=True)
    (claude / "sessions" / "s").mkdir(parents=True)
    (claude / "telemetry" / "t").mkdir(parents=True)
    (claude / "downloads" / "d").mkdir(parents=True)
    (claude / "file-history" / "f").mkdir(parents=True)
    (claude / "backups" / "internal").mkdir(parents=True)
    (claude / "ide").mkdir(parents=True)

    (claude / "settings.json").write_text("{}", encoding="utf-8")
    (claude / "settings.local.json").write_text("{}", encoding="utf-8")
    (claude / "CLAUDE.md").write_text("# global instructions", encoding="utf-8")
    (claude / "agents" / "agent-a.md").write_text("agent", encoding="utf-8")
    (claude / "skills" / "skill-a" / "SKILL.md").write_text("skill", encoding="utf-8")
    (claude / "commands" / "slash.md").write_text("command", encoding="utf-8")
    (claude / "hooks" / "hook-a.js").write_text("hook", encoding="utf-8")
    (claude / "plugins" / "blocklist.json").write_text("[]", encoding="utf-8")
    (claude / "cache" / "cache-file").write_text("x", encoding="utf-8")
    (claude / "projects" / "p" / "file").write_text("x", encoding="utf-8")
    (claude / "sessions" / "s" / "file").write_text("x", encoding="utf-8")
    (claude / "telemetry" / "t" / "file").write_text("x", encoding="utf-8")
    (claude / "downloads" / "d" / "file").write_text("x", encoding="utf-8")
    (claude / "file-history" / "f" / "file").write_text("x", encoding="utf-8")
    (claude / "backups" / "internal" / "file").write_text("x", encoding="utf-8")
    (claude / ".last-cleanup").write_text("x", encoding="utf-8")
    (claude / "ide" / "ide-prefs.json").write_text("{}", encoding="utf-8")

    (fake_home / ".claude.json").write_text("{}", encoding="utf-8")


def patch_expanduser(fake_home: Path):
    """Redirige Path.expanduser para que '~' resuelva contra un home simulado."""
    orig = Path.expanduser

    def fake_expanduser(self):
        parts = self.parts
        if parts and parts[0] == "~":
            return fake_home.joinpath(*parts[1:])
        return orig(self)

    return mock.patch.object(Path, "expanduser", fake_expanduser)


class ClaudeSelectiveBackupTests(unittest.TestCase):
    def test_a_no_full_dir_copy(self):
        """Ninguna sección copia ~/.claude completo (copia selectiva, no recursiva)."""
        sources = read_sources()
        self.assertTrue(sources, "sources.conf debe tener secciones [source.*]")
        for src, _ in sources:
            self.assertNotEqual(
                src,
                "~/.claude",
                "no debe existir una sección que copie ~/.claude completo",
            )

    def test_b_settings_and_claude_md_declared(self):
        """settings.json, settings.local.json y CLAUDE.md están declarados."""
        paths = {src for src, _ in read_sources()}
        for expected in (
            "~/.claude/settings.json",
            "~/.claude/settings.local.json",
            "~/.claude/CLAUDE.md",
        ):
            self.assertIn(expected, paths)

    def test_c_extensible_dirs_declared(self):
        """agents/, skills/, commands/ y hooks/ están declarados."""
        paths = {src for src, _ in read_sources()}
        for expected in (
            "~/.claude/agents",
            "~/.claude/skills",
            "~/.claude/commands",
            "~/.claude/hooks",
        ):
            self.assertIn(expected, paths)

    def test_d_no_undesired_elements_declared(self):
        """Ningún path declarado apunta a elementos no declarados del home."""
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
            tool_dir = root / "claude-code"
            tool_dir.mkdir()
            make_fake_home(fake_home)
            shutil.copy2(CONF, tool_dir / "sources.conf")

            with patch_expanduser(fake_home):
                rc = backup_mod.run_backup(tool_dir)
            self.assertEqual(rc, 0, "backup debe completarse sin errores")

            latest = tool_dir / "backups" / "latest"

            # Inclusiones: elementos declarados
            for rel in (
                "config/settings.json",
                "config/settings.local.json",
                "config/CLAUDE.md",
                "config/agents/agent-a.md",
                "config/skills/skill-a/SKILL.md",
                "config/commands/slash.md",
                "config/hooks/hook-a.js",
                "root-config",
            ):
                self.assertTrue(
                    (latest / rel).exists(), f"el backup debe incluir {rel}"
                )

            # Exclusiones: no declarados no deben aparecer
            for bad in UNDESIRED:
                self.assertFalse(
                    (latest / "config" / bad).exists(),
                    f"el backup no debe incluir config/{bad}",
                )

            # Compatibilidad con restore.py: restaura los ficheros al home
            with patch_expanduser(fake_home):
                rc = restore_mod.run_restore(tool_dir, "latest", assume_yes=True)
            self.assertEqual(rc, 0, "restore debe completarse sin errores")
            self.assertTrue((fake_home / ".claude" / "settings.json").is_file())
            self.assertTrue((fake_home / ".claude.json").is_file())


if __name__ == "__main__":
    unittest.main()
