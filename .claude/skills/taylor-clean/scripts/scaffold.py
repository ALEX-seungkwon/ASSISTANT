"""Scaffold a hexagonal + clean + DDD feature package into an existing folder.

Based on the titanic / seoul hexagonal + clean + DDD structure and alex-clean reference.
Every folder gets an __init__.py, and each generated module gets a PascalCase class skeleton
with a default __init__(self) constructor (e.g. abc_dto.py -> class AbcDto).
Existing files are never modified.
"""

from __future__ import annotations

import argparse
import ast
import keyword
import sys
from pathlib import Path

# Modules created under the target; "{name}" is the target folder name.
MODULES: tuple[str, ...] = (
    # Inbound adapters: agent and HTTP API (v1)
    "adapter/inbound/agent/{name}_agent_controller.py",
    "adapter/inbound/agent/{name}_agent_presenter.py",
    "adapter/inbound/api/v1/router/{name}_router.py",
    "adapter/inbound/api/v1/presenter/{name}_presenter.py",
    "adapter/inbound/api/v1/schema/{name}_schema.py",
    "adapter/inbound/api/v1/view_model/{name}_view_model.py",
    # Outbound adapters: persistence & external integration
    "adapter/outbound/mappers/{name}_mapper.py",
    "adapter/outbound/orm/{name}_orm.py",
    "adapter/outbound/repositories/{name}_repository.py",
    # Domain (DDD)
    "domain/entities/{name}_entity.py",
    "domain/vos/{name}_vo.py",
    "domain/constants/{name}_constants.py",
    # Use cases (Clean Architecture): ports, interactors, DTOs
    "use_cases/ports/{name}_input_port.py",
    "use_cases/ports/{name}_output_port.py",
    "use_cases/ports/{name}_repository_port.py",
    "use_cases/interactors/{name}_interactor.py",
    "use_cases/dtos/{name}_input_dto.py",
    "use_cases/dtos/{name}_output_dto.py",
)

# Package folders created with __init__.py only (populated only when needed).
EMPTY_PACKAGES: tuple[str, ...] = (
    "use_cases/services",
)

SKIPPED_DIRS = {".git", ".venv", "venv", "__pycache__", "node_modules"}


def is_link(path: Path) -> bool:
    """Symlinks and Windows junctions are refused so writes never escape the project."""
    is_junction = getattr(path, "is_junction", None)
    return path.is_symlink() or bool(is_junction and is_junction())


def project_root() -> Path:
    """Walk up from this script to the nearest folder that contains .git."""
    for candidate in Path(__file__).resolve().parents:
        if (candidate / ".git").exists():
            return candidate
    raise ValueError("Project root (.git) not found; pass --root.")


def _normalize_target_arg(root: Path, raw_target: str) -> Path:
    """Support relative paths, workspace-prefixed paths (e.g. assistant/...), and absolute paths."""
    cleaned = raw_target.strip().strip('"').strip("'")
    if not cleaned:
        raise ValueError("Target path must not be empty.")
    candidate = Path(cleaned)
    if candidate.is_absolute():
        return candidate
    parts = candidate.parts
    if parts and parts[0].lower() == root.name.lower() and len(parts) > 1:
        trimmed = root.joinpath(*parts[1:])
        if trimmed.is_dir():
            return trimmed
    return root / candidate


def resolve_target(root: Path, target: str) -> Path:
    """Accept an existing project-relative/absolute folder path, or a unique folder name."""
    direct = _normalize_target_arg(root, target)
    if direct.is_dir():
        candidates = [direct]
    else:
        cleaned = target.strip().strip('"').strip("'")
        # Only fall back to unique-name search when a bare folder name is given.
        if "/" in cleaned or "\\" in cleaned:
            candidates = []
        else:
            candidates = [
                path
                for path in root.rglob(cleaned)
                if path.is_dir() and not SKIPPED_DIRS.intersection(path.relative_to(root).parts)
            ]
    if not candidates:
        raise ValueError(
            f"Target folder not found: {target} (create the feature folder first before running /taylor-clean)"
        )
    if len(candidates) > 1:
        listed = ", ".join(str(path.relative_to(root)) for path in candidates)
        raise ValueError(f"Target name is ambiguous ({listed}); pass a project-relative path.")
    resolved = candidates[0].resolve(strict=True)
    if is_link(candidates[0]) or not resolved.is_relative_to(root):
        raise ValueError(f"Target must be a real folder inside the project: {target}")
    return resolved


def to_class_name(stem: str) -> str:
    """Convert snake_case stem to PascalCase (e.g. abc_dto -> AbcDto, abc_input_dto -> AbcInputDto)."""
    return "".join(part[:1].upper() + part[1:] for part in stem.split("_") if part)


def class_source(stem: str) -> str:
    """Generate a default class skeleton with an __init__(self) constructor."""
    return f"class {to_class_name(stem)}:\n\n    def __init__(self):\n        pass\n"


def scaffold(target: Path) -> tuple[list[Path], list[Path]]:
    created: list[Path] = []
    skipped: list[Path] = []

    name = target.name
    if not name.isidentifier() or keyword.iskeyword(name) or name != name.lower():
        raise ValueError(f"Feature folder name must be a lowercase snake_case identifier: {name}")

    modules = [target / relative.format(name=name) for relative in MODULES]

    # Collect every package directory from target down to each leaf (parents first).
    directories: list[Path] = [target]
    for leaf in [module.parent for module in modules] + [target / relative for relative in EMPTY_PACKAGES]:
        current = target
        for part in leaf.relative_to(target).parts:
            current = current / part
            if current not in directories:
                directories.append(current)

    plan: dict[Path, str] = {directory / "__init__.py": "" for directory in directories}
    plan.update({module: class_source(module.stem) for module in modules})

    # Validate everything before touching the filesystem.
    for directory in directories:
        if is_link(directory) or (directory.exists() and not directory.is_dir()):
            raise ValueError(f"Directory conflict: {directory}")
    for path, source in plan.items():
        if is_link(path) or (path.exists() and not path.is_file()):
            raise ValueError(f"File conflict: {path}")
        ast.parse(source, filename=str(path))

    for directory in directories:
        directory.mkdir(exist_ok=True)
    for path, source in plan.items():
        if path.exists():
            skipped.append(path)
            continue
        # Exclusive creation: never overwrite or truncate an existing file.
        try:
            with path.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(source)
            created.append(path)
        except FileExistsError:
            if is_link(path) or not path.is_file():
                raise ValueError(f"File conflict: {path}")
            skipped.append(path)
    return created, skipped


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--target",
        required=True,
        help="Existing project-relative path (e.g. backend/spokes/abc), absolute path, or unique folder name",
    )
    parser.add_argument("--root", type=Path, help="Explicit project root (optional for standalone testing)")
    args = parser.parse_args()
    try:
        root = (args.root if args.root is not None else project_root()).resolve(strict=True)
        if not root.is_dir():
            raise ValueError("Project root must be a directory.")
        target = resolve_target(root, args.target)
        created, skipped = scaffold(target)
        print(f"Target: {target.relative_to(root)}")
        for path in created:
            print(f"CREATED  {path.relative_to(root)}")
        for path in skipped:
            print(f"SKIPPED  {path.relative_to(root)} (existing file preserved)")
        print(f"Done: {len(created)} created, {len(skipped)} preserved.")
        return 0
    except (ValueError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
