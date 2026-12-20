#!/usr/bin/env python3
# ---------------------------------------------------------------------------
# backup.py — Backup genérico y agnóstico de configuración de herramientas de IA
#
# Uso:
#   python backup.py <herramienta>   # backup de una herramienta (ej: opencode)
#   python backup.py --all           # backup de todas las herramientas
#   python backup.py --help          # ayuda y lista de herramientas
#
# Sin dependencias externas (stdlib únicamente).
# ---------------------------------------------------------------------------
import argparse
import configparser
import datetime
import os
import shutil
import sys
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
    """Lee sources.conf y devuelve lista de {path, dest, excludes} por sección."""
    parser = configparser.ConfigParser(interpolation=None)
    parser.read(conf_file, encoding="utf-8")

    sources = []
    for section in parser.sections():
        if not section.startswith("source"):
            continue
        src_path = parser.get(section, "path", fallback="").strip()
        dest = parser.get(section, "dest", fallback="").strip()
        excludes = parser.get(section, "exclude", fallback="").split()
        if not src_path or not dest:
            log_warn(f"[{conf_file.name}:{section}] faltan 'path' o 'dest', se omite")
            continue
        sources.append({"path": src_path, "dest": dest, "excludes": excludes})
    return sources


def sync_dir(src: Path, dest: Path, excludes: list[str]) -> None:
    """Copia el contenido de src a dest replicando --delete y los excludes."""
    if dest.exists():
        shutil.rmtree(dest)
    ignore = shutil.ignore_patterns(*excludes) if excludes else None
    shutil.copytree(src, dest, ignore=ignore, symlinks=True)


def run_backup(tool_dir: Path) -> int:
    display = display_name(tool_dir.name)
    conf_file = tool_dir / "sources.conf"

    if not conf_file.is_file():
        log_error(f"No se encuentra sources.conf en {tool_dir}")
        return 1

    sources = parse_sources(conf_file)
    if not sources:
        log_warn("No hay secciones [source.*] válidas en sources.conf")
        return 1

    ts = datetime.datetime.now().strftime("%Y-%m-%d-%H-%M")
    base_dir = tool_dir / "backups"
    dated_dir = base_dir / ts
    latest_dir = base_dir / "latest"

    log_info(f"=== Backup de {display} ===")
    log_info(f"Timestamp: {ts}")
    log_info(f"Destino versionado: {dated_dir}")
    log_info(f"Destino latest:     {latest_dir}")

    dated_dir.mkdir(parents=True, exist_ok=True)
    latest_dir.mkdir(parents=True, exist_ok=True)

    errors = 0
    for index, source in enumerate(sources, start=1):
        src = Path(source["path"]).expanduser()
        dest = source["dest"]
        excludes = source["excludes"]

        if not src.exists():
            log_warn(f"[{index}] Origen no encontrado, se omite: {source['path']}")
            continue

        dated_target = dated_dir / dest
        latest_target = latest_dir / dest

        try:
            if src.is_dir():
                sync_dir(src, dated_target, excludes)
                sync_dir(src, latest_target, excludes)
            else:
                dated_target.parent.mkdir(parents=True, exist_ok=True)
                latest_target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dated_target)
                shutil.copy2(src, latest_target)
            log_success(f"[{index}] {source['path']} -> {dest}")
        except Exception as exc:  # noqa: BLE001 - reportar y continuar con las demás
            log_error(f"[{index}] Error copiando {source['path']}: {exc}")
            errors += 1

    log_success(f"=== Backup completado: {len(sources)} fuentes, {errors} errores ===")
    return 1 if errors else 0


def main(argv: list[str] | None = None) -> int:
    project = project_dir()
    tools = discover_tools(project)
    available = ", ".join(tool.name for tool in tools) if tools else "ninguna"

    parser = argparse.ArgumentParser(
        prog="backup.py",
        description="Backup genérico de configuraciones de herramientas de IA.",
        epilog=f"Herramientas disponibles: {available}",
    )
    parser.add_argument(
        "tool",
        nargs="?",
        help="Nombre de carpeta de la herramienta (ej: opencode)",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Backup de todas las herramientas disponibles",
    )
    args = parser.parse_args(argv)

    if not tools:
        log_error("No hay herramientas configuradas (carpetas con sources.conf)")
        return 1

    if args.all:
        errors = 0
        for tool in tools:
            log_info(f"--- {display_name(tool.name)} ---")
            if run_backup(tool) != 0:
                errors += 1
            print()
        log_success(f"=== Backup global: {len(tools)} herramientas, {errors} errores ===")
        return 1 if errors else 0

    if args.tool:
        tool_dir = project / args.tool
        if not tool_dir.is_dir() or not (tool_dir / "sources.conf").is_file():
            log_error(f"No se encuentra la herramienta '{args.tool}'. Disponibles: {available}")
            return 1
        return run_backup(tool_dir)

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
