"""PDF generation, outline injection and reusable Playwright browser session."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any, Callable

PDF_DATE_RE = re.compile(rb"/(CreationDate|ModDate)\s*\([^)]*\)")
PDF_ID_RE = re.compile(rb"(/ID\s*\[\s*<)([0-9A-Fa-f]+)(>\s*<)([0-9A-Fa-f]+)(>\s*\])")


def resolve_playwright_executable() -> str | None:
    """Return an explicit Chrome/Chromium binary path when configured or requested."""
    explicit = os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH", "").strip()
    if explicit and Path(explicit).is_file():
        return explicit
    if os.environ.get("PLAYWRIGHT_USE_SYSTEM_CHROME", "").strip() in {"1", "true", "yes"}:
        for command in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
            found = shutil.which(command)
            if found:
                return found
    return None


def launch_playwright_chromium(playwright: Any) -> Any:
    """Launch Chromium via Playwright, falling back to system Chrome/Edge if bundled Chromium is absent."""
    executable = resolve_playwright_executable()
    attempts: list[dict[str, Any]] = []
    seen_paths: set[str] = set()

    if executable:
        seen_paths.add(str(Path(executable).resolve()))
        attempts.append(
            {
                "headless": True,
                "executable_path": executable,
                "args": ["--no-sandbox", "--disable-dev-shm-usage"],
            }
        )

    attempts.append({"headless": True})

    for candidate in browser_candidates():
        resolved = str(candidate.resolve())
        if resolved in seen_paths:
            continue
        seen_paths.add(resolved)
        attempts.append(
            {
                "headless": True,
                "executable_path": str(candidate),
                "args": ["--no-sandbox", "--disable-dev-shm-usage"],
            }
        )

    last_exc: Exception | None = None
    for kwargs in attempts:
        try:
            return playwright.chromium.launch(**kwargs)
        except Exception as exc:
            last_exc = exc
    if last_exc is not None:
        raise last_exc
    return playwright.chromium.launch(headless=True)


def browser_candidates() -> list[Path]:
    candidates: list[Path] = []
    explicit = resolve_playwright_executable()
    if explicit:
        candidates.append(Path(explicit))
    for command in ("google-chrome", "chrome", "msedge", "chromium", "chromium-browser"):
        resolved = shutil.which(command)
        if resolved:
            path = Path(resolved)
            if path not in candidates:
                candidates.append(path)
    candidates.extend(
        [
            Path(os.environ.get("PROGRAMFILES", "")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("PROGRAMFILES(X86)", ""))
            / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("PROGRAMFILES", ""))
            / "Microsoft/Edge/Application/msedge.exe",
        ]
    )
    return [path for path in candidates if path.is_file()]


def verify_pdf(path: Path, error_cls: type[Exception] = RuntimeError) -> None:
    if not path.is_file() or path.stat().st_size < 100:
        raise error_cls(f"PDF não foi produzido: {path}")
    if path.read_bytes()[:5] != b"%PDF-":
        raise error_cls(f"arquivo produzido não é um PDF válido: {path}")


class PdfBrowserSession:
    """Lazy, reusable Playwright Chromium session for multi-study PDF builds."""

    def __init__(self) -> None:
        self._cm: Any = None
        self._playwright: Any = None
        self._browser: Any = None
        self._unavailable = False

    def __enter__(self) -> "PdfBrowserSession":
        return self

    def __exit__(self, _exc_type: Any, _exc: Any, _tb: Any) -> None:
        self.close()

    def _ensure_browser(self) -> Any:
        if self._browser is not None:
            return self._browser
        if self._unavailable:
            return None
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            self._unavailable = True
            return None
        try:
            self._cm = sync_playwright()
            self._playwright = self._cm.__enter__()
            self._browser = launch_playwright_chromium(self._playwright)
            return self._browser
        except Exception:
            self.close()
            self._unavailable = True
            return None

    def render(self, html_path: Path, pdf_path: Path) -> bool:
        browser = self._ensure_browser()
        if browser is None:
            return False
        page = None
        try:
            page = browser.new_page()
            page.emulate_media(media="print", color_scheme="light")
            page.goto(html_path.as_uri(), wait_until="load", timeout=60_000)
            page.wait_for_timeout(300)
            page.evaluate(
                """() => {
                    document.documentElement.setAttribute("data-theme", "light");
                    document.querySelectorAll("details.lex-drawer").forEach((drawer) => {
                        drawer.open = true;
                    });
                }"""
            )
            page.pdf(
                path=str(pdf_path),
                format="A4",
                print_background=True,
                prefer_css_page_size=True,
                outline=False,
                tagged=True,
                margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
            )
            return True
        except Exception:
            if pdf_path.exists():
                pdf_path.unlink()
            return False
        finally:
            if page is not None:
                try:
                    page.close()
                except Exception:
                    pass

    def close(self) -> None:
        if self._browser is not None:
            try:
                self._browser.close()
            except Exception:
                pass
            self._browser = None
        if self._cm is not None:
            try:
                self._cm.__exit__(None, None, None)
            except Exception:
                pass
            self._cm = None
            self._playwright = None


def render_pdf_with_playwright(
    html_path: Path,
    pdf_path: Path,
    session: PdfBrowserSession | None = None,
) -> bool:
    if session is not None:
        return session.render(html_path, pdf_path)
    with PdfBrowserSession() as local_session:
        return local_session.render(html_path, pdf_path)


def render_pdf_with_chromium(
    html_path: Path,
    pdf_path: Path,
    error_cls: type[Exception] = RuntimeError,
) -> None:
    candidates = browser_candidates()
    if not candidates:
        raise error_cls(
            "Nenhum Chromium/Chrome/Edge foi encontrado para gerar PDF. "
            "Instale as dependências e execute 'python -m playwright install chromium'."
        )

    print_html_path: Path | None = None
    try:
        print_html = (
            html_path.read_text(encoding="utf-8")
            .replace('<details class="lex-drawer">', '<details class="lex-drawer" open>')
            .replace(
                "</head>",
                '<script>document.documentElement.setAttribute("data-theme","light");</script></head>',
                1,
            )
        )
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            suffix=".html",
            prefix=f".{html_path.stem}-print-",
            dir=html_path.parent,
            delete=False,
        ) as print_file:
            print_file.write(print_html)
            print_html_path = Path(print_file.name)

        with tempfile.TemporaryDirectory(prefix="estudos-pdf-") as profile:
            command = [
                str(candidates[0]),
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--no-pdf-header-footer",
                f"--user-data-dir={profile}",
                f"--print-to-pdf={pdf_path.resolve()}",
                print_html_path.as_uri(),
            ]
            result = subprocess.run(command, capture_output=True, text=True, timeout=120)
            if result.returncode != 0:
                detail = (result.stderr or result.stdout).strip()
                raise error_cls(f"Chromium não conseguiu gerar {pdf_path}: {detail}")
    finally:
        if print_html_path is not None:
            for attempt in range(5):
                try:
                    print_html_path.unlink(missing_ok=True)
                    break
                except OSError:
                    if attempt == 4:
                        raise
                    time.sleep(0.15)


def inject_pdf_outlines(
    pdf_path: Path,
    toc_entries: list[dict[str, Any]],
    strip_html_fn: Callable[[str], str],
    has_glossary: bool = False,
    has_bibliography: bool = False,
) -> None:
    """Inject hierarchical PDF outlines (bookmarks) using Chromium's named destinations."""
    try:
        from pypdf import PdfReader, PdfWriter
        from pypdf.generic import Fit
    except ImportError:
        return

    reader = PdfReader(str(pdf_path))
    if not reader.pages:
        return

    named = reader.named_destinations or {}

    def lookup_dest(anchor_id: str) -> tuple[int, Any] | None:
        dest = named.get(f"/{anchor_id}") or named.get(anchor_id)
        if dest is None:
            return None
        try:
            page_idx = reader.get_destination_page_number(dest)
        except Exception:
            return None
        if page_idx is None or page_idx < 0 or page_idx >= len(reader.pages):
            return None
        top = getattr(dest, "top", None)
        fit = Fit.xyz(top=top) if top is not None else Fit.fit()
        return page_idx, fit

    writer = PdfWriter(clone_from=reader)
    writer._root_object.pop("/Outlines", None)
    writer.page_mode = "/UseOutlines"
    writer.add_metadata(
        {
            "/CreationDate": "D:20000101000000+00'00'",
            "/ModDate": "D:20000101000000+00'00'",
        }
    )

    outline_added = False
    if toc_entries or has_glossary or has_bibliography:
        sumario_dest = lookup_dest("pdf-sumario")
        if sumario_dest is not None:
            writer.add_outline_item(
                title="Sumário",
                page_number=sumario_dest[0],
                fit=sumario_dest[1],
            )
            outline_added = True

    current_h2_bookmark = None
    for entry in toc_entries:
        target = lookup_dest(entry["id"])
        if target is None:
            continue
        page_idx, fit = target
        label = strip_html_fn(entry["name"])
        badge = strip_html_fn(entry.get("badge", ""))
        if entry.get("badge_type") == "verse" and badge:
            title = f"{badge} — {label}"
        else:
            title = label
        if entry.get("level", 2) <= 2 or not entry.get("is_subitem"):
            current_h2_bookmark = writer.add_outline_item(
                title=title,
                page_number=page_idx,
                fit=fit,
            )
        else:
            writer.add_outline_item(
                title=title,
                page_number=page_idx,
                parent=current_h2_bookmark,
                fit=fit,
            )
        outline_added = True

    if has_glossary:
        target = lookup_dest("apendice-glossario") or lookup_dest("apendice-glossario-heading")
        if target is not None:
            writer.add_outline_item(
                title="Glossário Lexical",
                page_number=target[0],
                fit=target[1],
            )
            outline_added = True

    if has_bibliography:
        target = lookup_dest("apendice-referencias") or lookup_dest("apendice-referencias-heading")
        if target is not None:
            writer.add_outline_item(
                title="Referências Bibliográficas",
                page_number=target[0],
                fit=target[1],
            )
            outline_added = True

    if not outline_added:
        return

    tmp_path = pdf_path.with_suffix(".outline.tmp.pdf")
    try:
        with tmp_path.open("wb") as handle:
            writer.write(handle)
        tmp_path.replace(pdf_path)
    finally:
        tmp_path.unlink(missing_ok=True)


def normalize_pdf_metadata(pdf_path: Path) -> None:
    """Remove timestamps and random trailer IDs so repeated builds are byte-stable."""
    data = pdf_path.read_bytes()
    fixed_date = b"D:20000101000000+00'00'"
    normalized = PDF_DATE_RE.sub(
        lambda match: b"/" + match.group(1) + b" (" + fixed_date + b")",
        data,
    )
    normalized = PDF_ID_RE.sub(
        lambda m: (
            m.group(1)
            + (b"0" * len(m.group(2)))
            + m.group(3)
            + (b"0" * len(m.group(4)))
            + m.group(5)
        ),
        normalized,
    )
    if normalized != data:
        for attempt in range(5):
            try:
                pdf_path.write_bytes(normalized)
                break
            except OSError:
                if attempt == 4:
                    raise
                time.sleep(0.15)


def render_pdf(
    html_path: Path,
    pdf_path: Path,
    strip_html_fn: Callable[[str], str],
    toc_entries: list[dict[str, Any]] | None = None,
    has_glossary: bool = False,
    has_bibliography: bool = False,
    session: PdfBrowserSession | None = None,
    error_cls: type[Exception] = RuntimeError,
) -> None:
    if not render_pdf_with_playwright(html_path, pdf_path, session=session):
        render_pdf_with_chromium(html_path, pdf_path, error_cls=error_cls)
    inject_pdf_outlines(
        pdf_path,
        toc_entries=toc_entries or [],
        strip_html_fn=strip_html_fn,
        has_glossary=has_glossary,
        has_bibliography=has_bibliography,
    )
    normalize_pdf_metadata(pdf_path)
    verify_pdf(pdf_path, error_cls=error_cls)
