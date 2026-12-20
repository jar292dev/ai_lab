# -*- coding: utf-8 -*-
"""
Tests del backup selectivo de Antigravity (agy).

Comportamiento requerido:
- No copiar recursivamente ~/.gemini ni ~/.gemini/antigravity-cli completo.
- Respaldar únicamente configuración declarada: settings.json, settings.local.json,
  keybindings.json, AGENTS.md, GEMINI.md, rules/, agents/, config.json,
  mcp_config.json, hooks.json, hooks/, skills.json, plugins.json, skills/, plugins/.
- Respaldar skills de usuario desde ~/.agents.
- No incluir brain/, builtin/, cache/, sessions/, telemetry/, logs/ ni auth/tokens.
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

CONF = PROJECT / "agy" / "sources.conf"

UNDESIRED = (
    "brain",
    "builtin",
    "cache",
    "sessions",
    "telemetry",
    "logs",
    "auth",
    "token",
    "state",
    "credentials",
)


def read_sources():
    """Lee agy/sources.conf igual que backup.py y devuelve lista de (src, dest)."""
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
    gemini_cli = fake_home / ".gemini" / "antigravity-cli"
    gemini_cfg = fake_home / ".gemini" / "config"
    agents = fake_home / ".agents"

    (gemini_cli).mkdir(parents=True)
    (gemini_cfg / "rules").mkdir(parents=True)
    (gemini_cfg / "agents").mkdir(parents=True)
    (gemini_cfg / "hooks").mkdir(parents=True)
    (gemini_cfg / "skills" / "my-skill").mkdir(parents=True)
    (gemini_cfg / "plugins" / "my-plugin").mkdir(parents=True)
    (agents / "skills" / "shared-skill").mkdir(parents=True)

    # Elementos declarados
    (gemini_cli / "settings.json").write_text('{"model": "auto"}\n', encoding="utf-8")
    (gemini_cli / "settings.local.json").write_text('{"theme": "dark"}\n', encoding="utf-8")
    (gemini_cli / "keybindings.json").write_text('[]\n', encoding="utf-8")

    (gemini_cfg / "AGENTS.md").write_text("# Global instructions\n", encoding="utf-8")
    (gemini_cfg / "GEMINI.md").write_text("# Assistant guidelines\n", encoding="utf-8")
    (gemini_cfg / "rules" / "style.md").write_text("Rule content\n", encoding="utf-8")
    (gemini_cfg / "agents" / "planner.json").write_text('{"name": "planner"}\n', encoding="utf-8")
    (gemini_cfg / "config.json").write_text('{"plugins": {}}\n', encoding="utf-8")
    (gemini_cfg / "mcp_config.json").write_text('{"mcpServers": {}}\n', encoding="utf-8")
    (gemini_cfg / "hooks.json").write_text('{"hooks": {}}\n', encoding="utf-8")
    (gemini_cfg / "hooks" / "post_commit.sh").write_text("#!/bin/sh\n", encoding="utf-8")
    (gemini_cfg / "skills.json").write_text('{"entries": []}\n', encoding="utf-8")
    (gemini_cfg / "plugins.json").write_text('{"entries": []}\n', encoding="utf-8")
    (gemini_cfg / "skills" / "my-skill" / "SKILL.md").write_text("---\nname: my-skill\n---\n", encoding="utf-8")
    (gemini_cfg / "plugins" / "my-plugin" / "plugin.json").write_text('{"name": "my-plugin"}\n', encoding="utf-8")
    (agents / ".skill-lock.json").write_text('{}\n', encoding="utf-8")
    (agents / "skills" / "shared-skill" / "SKILL.md").write_text("---\nname: shared-skill\n---\n", encoding="utf-8")

    # No declarados / efímeros / confidenciales (deben quedar fuera del backup)
    (gemini_cli / "brain" / "conv-123").mkdir(parents=True)
    (gemini_cli / "brain" / "conv-123" / "transcript.jsonl").write_text('{"step": 1}\n', encoding="utf-8")
    (gemini_cli / "builtin" / "skills" / "builtin-skill").mkdir(parents=True)
    (gemini_cli / "builtin" / "skills" / "builtin-skill" / "SKILL.md").write_text("builtin", encoding="utf-8")
    (gemini_cli / "cache").mkdir(parents=True)
    (gemini_cli / "cache" / "cache_data.bin").write_text("x", encoding="utf-8")
    (gemini_cli / "sessions").mkdir(parents=True)
    (gemini_cli / "sessions" / "session.json").write_text("x", encoding="utf-8")
    (gemini_cli / "logs").mkdir(parents=True)
    (gemini_cli / "logs" / "agy.log").write_text("x", encoding="utf-8")
    (gemini_cli / "telemetry").mkdir(parents=True)
    (gemini_cli / "telemetry" / "events.json").write_text("x", encoding="utf-8")
    (gemini_cli / "auth.json").write_text('{"token": "secret"}\n', encoding="utf-8")
    (gemini_cli / "state.sqlite").write_text("x", encoding="utf-8")


def patch_expanduser(fake_home: Path):
    """Redirige Path.expanduser para que '~' resuelva contra un home simulado."""
    orig = Path.expanduser

    def fake_expanduser(self):
        parts = self.parts
        if parts and parts[0] == "~":
            return fake_home.joinpath(*parts[1:])
        return orig(self)

    return mock.patch.object(Path, "expanduser", fake_expanduser)


class AgySelectiveBackupTests(unittest.TestCase):
    def test_a_no_full_gemini_dir_copy(self):
        """Ninguna sección copia ~/.gemini o ~/.gemini/antigravity-cli completo."""
        sources = read_sources()
        self.assertTrue(sources, "sources.conf debe tener secciones [source.*]")
        for src, _ in sources:
            self.assertNotEqual(
                src,
                "~/.gemini",
                "no debe existir una sección que copie ~/.gemini completo",
            )
            self.assertNotEqual(
                src,
                "~/.gemini/antigravity-cli",
                "no debe existir una sección que copie ~/.gemini/antigravity-cli completo",
            )
            self.assertNotEqual(
                src,
                "~/.gemini/config",
                "no debe existir una sección que copie ~/.gemini/config completo sin allowlist",
            )

    def test_b_required_agy_sources_declared(self):
        """Configuración, instrucciones, agentes, skills, hooks, plugins y MCP declarados."""
        paths = {src for src, _ in read_sources()}
        for expected in (
            "~/.gemini/antigravity-cli/settings.json",
            "~/.gemini/antigravity-cli/settings.local.json",
            "~/.gemini/antigravity-cli/keybindings.json",
            "~/.gemini/config/AGENTS.md",
            "~/.gemini/config/GEMINI.md",
            "~/.gemini/config/rules",
            "~/.gemini/config/agents",
            "~/.gemini/config/config.json",
            "~/.gemini/config/mcp_config.json",
            "~/.gemini/config/hooks.json",
            "~/.gemini/config/hooks",
            "~/.gemini/config/skills.json",
            "~/.gemini/config/plugins.json",
            "~/.gemini/config/skills",
            "~/.gemini/config/plugins",
            "~/.agents",
        ):
            self.assertIn(expected, paths)

    def test_c_no_undesired_elements_declared(self):
        """Ningún path declarado apunta a elementos efímeros o confidenciales."""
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
            tool_dir = root / "agy"
            tool_dir.mkdir()
            make_fake_home(fake_home)
            shutil.copy2(CONF, tool_dir / "sources.conf")

            with patch_expanduser(fake_home):
                rc = backup_mod.run_backup(tool_dir)
            self.assertEqual(rc, 0, "backup debe completarse sin errores")

            latest = tool_dir / "backups" / "latest"

            for rel in (
                "cli/settings.json",
                "cli/settings.local.json",
                "cli/keybindings.json",
                "global/AGENTS.md",
                "global/GEMINI.md",
                "global/rules/style.md",
                "global/agents/planner.json",
                "global/config.json",
                "global/mcp_config.json",
                "global/hooks.json",
                "global/hooks/post_commit.sh",
                "global/skills.json",
                "global/plugins.json",
                "global/skills/my-skill/SKILL.md",
                "global/plugins/my-plugin/plugin.json",
                "agents/.skill-lock.json",
                "agents/skills/shared-skill/SKILL.md",
            ):
                self.assertTrue((latest / rel).exists(), f"el backup debe incluir {rel}")

            for bad in (
                "brain",
                "builtin",
                "cache",
                "sessions",
                "logs",
                "telemetry",
                "auth.json",
                "state.sqlite",
            ):
                self.assertFalse(
                    (latest / "cli" / bad).exists(),
                    f"el backup no debe incluir cli/{bad}",
                )
                self.assertFalse(
                    (latest / "global" / bad).exists(),
                    f"el backup no debe incluir global/{bad}",
                )

            with patch_expanduser(fake_home):
                rc = restore_mod.run_restore(tool_dir, "latest", assume_yes=True)
            self.assertEqual(rc, 0, "restore debe completarse sin errores")
            self.assertTrue((fake_home / ".gemini" / "antigravity-cli" / "settings.json").is_file())
            self.assertTrue((fake_home / ".gemini" / "config" / "AGENTS.md").is_file())
            self.assertTrue((fake_home / ".gemini" / "config" / "mcp_config.json").is_file())
            self.assertTrue((fake_home / ".gemini" / "config" / "skills" / "my-skill" / "SKILL.md").is_file())
            self.assertTrue((fake_home / ".agents" / "skills" / "shared-skill" / "SKILL.md").is_file())


if __name__ == "__main__":
    unittest.main()
