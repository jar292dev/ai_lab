#!/usr/bin/env python3
# ---------------------------------------------------------------------------
# restore.py — Restaura configuraciones de herramientas de IA desde un backup
#
# Uso:
#   python restore.py <herramienta> <backup>   # restaura desde un backup concreto
#   python restore.py <herramienta> latest     # restaura desde latest
#   python restore.py <herramienta> --list     # lista backups disponibles
#   python restore.py <herramienta> <backup> --yes  # sin prompt (scripts)
#
# Sin dependencias externas (stdlib únicamente).
# ---------------------------------------------------------------------------
import argparse
import configparser
import datetime
import os
import shutil
import sys
import tempfile
from pathlib import Path

_USE_COLOR = (
    hasattr(sys.stdout, "isatty")
    and sys.stdout.isatty()
    and os.environ.get("NO_COLOR") is None
)


def _ts() -> str:
    return datetime.datetime.now().strftime("%H:%M:%S")


def _c(code: str, text: str) -> str:
    return f"\033[{code}m{text}\033[0m" if _USE_COLOR else text


def log_info(msg: str) -> None:
    print(_c("36", f"[{_ts()}] {msg}"))


def log_warn(msg: str) -> None:
    print(_c("33", f"[{_ts()}] WARN {msg}"))


def log_error(msg: str) -> None:
    print(_c("31", f"[{_ts()}] ERROR {msg}"))


def log_success(msg: str) -> None:
    print(_c("32", f"[{_ts()}] {msg}"))


def project_dir() -> Path:
    return Path(__file__).resolve().parent


def discover_tools(project: Path) -> list[Path]:
    """Carpetas con sources.conf, excluyendo directorios internos."""
    skip = {"lib", "scripts", "backups", ".git", ".venv", "__pycache__"}
    tools = []
    for child in sorted(project.iterdir()):
        if child.is_dir() and child.name not in skip and (child / "sources.conf").is_file():
            tools.append(child)
    return tools


def display_name(folder_name: str) -> str:
    """opencode -> Opencode, claude-code -> Claude Code"""
    return " ".join(word.capitalize() for word in folder_name.replace("-", " ").split())


def parse_sources(conf_file: Path) -> list[dict]:
    """Lee sources.conf y devuelve lista de {path, dest} por sección."""
    parser = configparser.ConfigParser(interpolation=None)
    parser.read(conf_file, encoding="utf-8")

    sources = []
    for section in parser.sections():
        if not section.startswith("source"):
            continue
        src_path = parser.get(section, "path", fallback="").strip()
        dest = parser.get(section, "dest", fallback="").strip()
        if not src_path or not dest:
            log_warn(f"[{conf_file.name}:{section}] faltan 'path' o 'dest', se omite")
            continue
        sources.append({"path": src_path, "dest": dest})
    return sources


def list_backups(tool_dir: Path) -> list[str]:
    """Subcarpetas de <tool>/backups/ (latest primero, luego timestamps desc)."""
    base = tool_dir / "backups"
    if not base.is_dir():
        return []
    names = sorted(
        (child.name for child in base.iterdir() if child.is_dir()),
        reverse=True,
    )
    if "latest" in names:
        names.remove("latest")
        names.insert(0, "latest")
    return names


def restore_single(backup_src: Path, live: Path) -> None:
    """Prepara el reemplazo y conserva el original si falla la instalación."""
    source = backup_src.resolve()
    destination = live.parent.resolve() / live.name
    if (
        live.name in {"", ".."}
        or destination == source
        or destination in source.parents
        or source in destination.parents
    ):
        raise ValueError(f"El origen y el destino deben estar separados: {backup_src}, {live}")

    live.parent.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=".restore-", dir=live.parent))
    replacement = staging / "replacement"
    previous = staging / "previous"
    keep_previous = False
    try:
        if backup_src.is_dir():
            shutil.copytree(backup_src, replacement, symlinks=True)
        else:
            shutil.copy2(backup_src, replacement)

        try:
            if os.path.lexists(live):
                live.rename(previous)
            replacement.rename(live)
        except (OSError, KeyboardInterrupt):
            if os.path.lexists(previous):
                keep_previous = True
                if os.path.lexists(live):
                    log_warn(f"El original se conserva en {previous}")
                    raise
                try:
                    previous.rename(live)
                except (OSError, KeyboardInterrupt) as exc:
                    raise OSError(f"No se pudo recuperar el destino; el original está en {previous}") from exc
                keep_previous = False
            raise
    finally:
        if not keep_previous:
            try:
                shutil.rmtree(staging)
            except OSError as exc:
                log_warn(f"No se pudo limpiar la carpeta temporal {staging}: {exc}")


def run_restore(tool_dir: Path, backup_name: str, assume_yes: bool) -> int:
    display = display_name(tool_dir.name)
    conf_file = tool_dir / "sources.conf"

    if not conf_file.is_file():
        log_error(f"No se encuentra sources.conf en {tool_dir}")
        return 1

    sources = parse_sources(conf_file)
    if not sources:
        log_warn("No hay secciones [source.*] válidas en sources.conf")
        return 1

    backup_root = tool_dir / "backups" / backup_name
    if not backup_root.is_dir():
        available = ", ".join(list_backups(tool_dir)) or "ninguno"
        log_error(
            f"No se encuentra el backup '{backup_name}' en {tool_dir}/backups/. "
            f"Disponibles: {available}"
        )
        return 1

    log_info(f"=== Restauración de {display} desde '{backup_name}' ===")
    log_info(f"Origen: {backup_root}")

    if not assume_yes:
        answer = input(
            f"¿Restaurar la configuración de {display} desde '{backup_name}'? "
            "Reemplazará los destinos presentes en la copia y eliminará los archivos adicionales "
            "dentro de esas carpetas. [y/N] "
        ).strip().lower()
        if answer != "y" and answer != "yes":
            log_warn("Restauración cancelada.")
            return 1

    errors = 0
    for index, source in enumerate(sources, start=1):
        backup_src = backup_root / source["dest"]
        live = Path(source["path"]).expanduser()

        if not backup_src.exists():
            log_warn(f"[{index}] Backup de {source['dest']} no encontrado, se omite")
            continue

        try:
            restore_single(backup_src, live)
            log_success(f"[{index}] {source['dest']} -> {source['path']}")
        except Exception as exc:  # noqa: BLE001 - reportar y continuar con las demás
            log_error(f"[{index}] Error restaurando {source['dest']}: {exc}")
            errors += 1

    log_success(f"=== Restauración completada: {len(sources)} fuentes, {errors} errores ===")
    return 1 if errors else 0


def main(argv: list[str] | None = None) -> int:
    project = project_dir()
    tools = discover_tools(project)
    available = ", ".join(tool.name for tool in tools) if tools else "ninguna"

    parser = argparse.ArgumentParser(
        prog="restore.py",
        description="Restaura configuraciones de herramientas de IA desde un backup.",
        epilog=f"Herramientas disponibles: {available}",
    )
    parser.add_argument(
        "tool",
        nargs="?",
        help="Nombre de carpeta de la herramienta (ej: opencode)",
    )
    parser.add_argument(
        "backup",
        nargs="?",
        help="Backup a restaurar: 'latest' o un timestamp (ej: 2026-08-08-20-24)",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="Lista los backups disponibles de la herramienta",
    )
    parser.add_argument(
        "--yes",
        "-y",
        action="store_true",
        help="No pedir confirmación antes de reemplazar los destinos",
    )
    args = parser.parse_args(argv)

    if not tools:
        log_error("No hay herramientas configuradas (carpetas con sources.conf)")
        return 1

    if not args.tool:
        parser.print_help()
        return 0

    tool_dir = project / args.tool
    if not tool_dir.is_dir() or not (tool_dir / "sources.conf").is_file():
        log_error(f"No se encuentra la herramienta '{args.tool}'. Disponibles: {available}")
        return 1

    if args.list:
        backups = list_backups(tool_dir)
        if not backups:
            log_info(f"No hay backups de {display_name(tool_dir.name)} todavía.")
            return 0
        log_info(f"Backups disponibles de {display_name(tool_dir.name)}:")
        for name in backups:
            marker = " (latest)" if name == "latest" else ""
            print(f"  {name}{marker}")
        return 0

    if not args.backup:
        log_error(f"Indica el backup a restaurar (latest o un timestamp). Usa --list para verlos.")
        return 1

    return run_restore(tool_dir, args.backup, args.yes)


if __name__ == "__main__":
    sys.exit(main())
