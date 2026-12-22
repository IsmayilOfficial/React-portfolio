"""Capture deterministic Playwright screenshots of the gallery and all 23 apps."""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from urllib.parse import quote, parse_qs, urlparse

from playwright.sync_api import Page, Route, sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from tests import mocks  # noqa: E402

OUT_DIR = ROOT_DIR / "docs" / "screenshots"
CONTAINER_CHROMIUM = "/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell"
PROJECTS_TS = ROOT_DIR / "src" / "data" / "projects.ts"


def _svg_data_uri(svg_markup: str) -> str:
    return f"data:image/svg+xml;utf8,{quote(svg_markup)}"


def _poster_svg(title: str, subtitle: str, bg1: str, bg2: str, accent: str) -> str:
    return _svg_data_uri(
        f"<svg xmlns='http://www.w3.org/2000/svg' width='400' height='560' viewBox='0 0 400 560'>"
        f"<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
        f"<stop offset='0%' stop-color='{bg1}'/><stop offset='100%' stop-color='{bg2}'/>"
        f"</linearGradient></defs>"
        f"<rect width='400' height='560' fill='url(#g)'/>"
        f"<circle cx='200' cy='210' r='92' fill='{accent}' fill-opacity='0.22'/>"
        f"<polygon points='178,165 250,210 178,255' fill='{accent}'/>"
        f"<text x='36' y='430' fill='#ffffff' font-family='sans-serif' font-size='28' font-weight='700'>{title}</text>"
        f"<text x='36' y='468' fill='#cbd5e1' font-family='sans-serif' font-size='18'>{subtitle}</text>"
        f"</svg>"
    )


def _photo_svg(title: str, bg1: str, bg2: str, hill1: str, hill2: str, sun: str) -> str:
    return _svg_data_uri(
        f"<svg xmlns='http://www.w3.org/2000/svg' width='640' height='420' viewBox='0 0 640 420'>"
        f"<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>"
        f"<stop offset='0%' stop-color='{bg1}'/><stop offset='100%' stop-color='{bg2}'/>"
        f"</linearGradient></defs>"
        f"<rect width='640' height='420' fill='url(#sky)'/>"
        f"<circle cx='490' cy='105' r='44' fill='{sun}' fill-opacity='0.9'/>"
        f"<path d='M0 320 L180 185 L350 295 L500 170 L640 280 L640 420 L0 420 Z' fill='{hill1}'/>"
        f"<path d='M0 355 L140 265 L290 340 L455 245 L640 345 L640 420 L0 420 Z' fill='{hill2}'/>"
        f"<text x='28' y='44' fill='#ffffff' fill-opacity='0.85' font-family='sans-serif' font-size='18' font-weight='600'>{title}</text>"
        f"</svg>"
    )


def _avatar_svg(initials: str, bg: str, fg: str = "#ffffff") -> str:
    return _svg_data_uri(
        f"<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'>"
        f"<rect width='200' height='200' fill='{bg}'/>"
        f"<circle cx='100' cy='76' r='34' fill='{fg}' fill-opacity='0.28'/>"
        f"<path d='M36 188 C42 138 158 138 164 188 Z' fill='{fg}' fill-opacity='0.28'/>"
        f"<text x='100' y='112' text-anchor='middle' fill='{fg}' font-family='sans-serif' font-size='44' font-weight='700'>{initials}</text>"
        f"</svg>"
    )


def _cocktail_svg(name: str, bg1: str, bg2: str, drink: str) -> str:
    return _svg_data_uri(
        f"<svg xmlns='http://www.w3.org/2000/svg' width='480' height='340' viewBox='0 0 480 340'>"
        f"<defs><linearGradient id='cbg' x1='0' y1='0' x2='1' y2='1'>"
        f"<stop offset='0%' stop-color='{bg1}'/><stop offset='100%' stop-color='{bg2}'/>"
        f"</linearGradient></defs>"
        f"<rect width='480' height='340' fill='url(#cbg)'/>"
        f"<polygon points='175,90 305,90 240,185' fill='{drink}' stroke='#ffffff' stroke-width='4'/>"
        f"<line x1='240' y1='185' x2='240' y2='258' stroke='#ffffff' stroke-width='5'/>"
        f"<line x1='205' y1='258' x2='275' y2='258' stroke='#ffffff' stroke-width='5' stroke-linecap='round'/>"
        f"<circle cx='286' cy='86' r='14' fill='#bef264'/>"
        f"<text x='240' y='305' text-anchor='middle' fill='#ffffff' font-family='sans-serif' font-size='22' font-weight='700'>{name}</text>"
        f"</svg>"
    )


def _json_fulfill(route: Route, payload: object, status: int = 200) -> None:
    route.fulfill(
        status=status,
        content_type="application/json",
        body=json.dumps(payload),
    )


def _is_url_reachable(url: str) -> bool:
    try:
        with urllib.request.urlopen(url, timeout=1.5) as response:
            return response.status < 500
    except Exception:
        return False


def _load_projects() -> list[tuple[int, str]]:
    text = PROJECTS_TS.read_text(encoding="utf-8")
    matches = re.findall(r"number:\s*(\d+),\s*slug:\s*'([^']+)'", text)
    if len(matches) != 23:
        raise RuntimeError(f"Expected 23 projects in {PROJECTS_TS}, found {len(matches)}")
    return [(int(num), slug) for num, slug in matches]


def _screenshot_filename(number: int, slug: str) -> str:
    short_slug = slug.split("-", 1)[1] if "-" in slug else slug
    return f"{number:02d}-{short_slug}.png"


def _attach_external_mocks(page: Page) -> None:
    cocktails = [
        {
            **mocks.MOCK_COCKTAILS[0],
            "strDrinkThumb": _cocktail_svg("Margarita", "#134e4a", "#0f766e", "#a3e635"),
        },
        {
            **mocks.MOCK_COCKTAILS[1],
            "strDrinkThumb": _cocktail_svg("Daiquiri", "#312e81", "#4338ca", "#fda4af"),
        },
        {
            "idDrink": "11001",
            "strDrink": "Paloma",
            "strDrinkThumb": _cocktail_svg("Paloma", "#7c2d12", "#c2410c", "#fb7185"),
            "strAlcoholic": "Alcoholic",
            "strCategory": "Ordinary Drink",
            "strGlass": "Highball glass",
            "strInstructions": "Mix tequila with grapefruit soda over ice.",
            "strIngredient1": "Tequila",
            "strIngredient2": "Grapefruit soda",
            "strIngredient3": "Lime",
        },
    ]

    def cocktails_handler(route: Route) -> None:
        parsed = urlparse(route.request.url)
        params = parse_qs(parsed.query)
        if "lookup.php" in parsed.path:
            drink_id = params.get("i", [""])[0]
            matches = [d for d in cocktails if d["idDrink"] == drink_id]
            _json_fulfill(route, {"drinks": matches or None})
            return
        _json_fulfill(route, {"drinks": cocktails})

    page.route("https://www.thecocktaildb.com/api/json/v1/1/**", cocktails_handler)

    random_user = {
        **mocks.MOCK_RANDOM_USERS[0],
        "picture": {"large": _avatar_svg("AM", "#1d4ed8")},
    }
    page.route(
        "https://randomuser.me/api/**",
        lambda route: _json_fulfill(route, {"results": [random_user]}),
    )

    avatar_palette = ["#1d4ed8", "#0f766e", "#7c3aed", "#be123c", "#b45309", "#0369a1", "#4338ca", "#047857"]
    followers = [
        {
            **item,
            "avatar_url": _avatar_svg(f"F{idx + 1}", avatar_palette[idx % len(avatar_palette)]),
        }
        for idx, item in enumerate(mocks.MOCK_FOLLOWERS)
    ]
    page.route(
        "https://api.github.com/users/john-smilga/followers*",
        lambda route: _json_fulfill(route, followers),
    )

    photo_items = [
        {
            "id": "sc-1",
            "urls": {"regular": _photo_svg("Caucasus Dawn", "#1e3a8a", "#f97316", "#1e293b", "#0f172a", "#fde047")},
            "alt_description": "Caucasus mountains at dawn",
            "likes": 148,
            "user": {
                "name": "Nigar Huseynova",
                "portfolio_url": "https://example.com",
                "profile_image": {"medium": _avatar_svg("NH", "#0f766e")},
            },
        },
        {
            "id": "sc-2",
            "urls": {"regular": _photo_svg("Caspian Dusk", "#0f172a", "#0284c7", "#0369a1", "#0c4a6e", "#38bdf8")},
            "alt_description": "Caspian coast twilight",
            "likes": 96,
            "user": {
                "name": "Tural Mammadov",
                "portfolio_url": "https://example.com",
                "profile_image": {"medium": _avatar_svg("TM", "#1d4ed8")},
            },
        },
        {
            "id": "sc-3",
            "urls": {"regular": _photo_svg("Goygol Mist", "#064e3b", "#34d399", "#065f46", "#022c22", "#fef08a")},
            "alt_description": "Forest valley morning fog",
            "likes": 212,
            "user": {
                "name": "Leyla Aliyeva",
                "portfolio_url": "https://example.com",
                "profile_image": {"medium": _avatar_svg("LA", "#047857")},
            },
        },
        {
            "id": "sc-4",
            "urls": {"regular": _photo_svg("Baku Skyline", "#3b0764", "#ec4899", "#312e81", "#1e1b4b", "#f472b6")},
            "alt_description": "City lights evening gradient",
            "likes": 175,
            "user": {
                "name": "Rauf Karimov",
                "portfolio_url": "https://example.com",
                "profile_image": {"medium": _avatar_svg("RK", "#7c3aed")},
            },
        },
    ]
    page.route(
        "https://api.unsplash.com/**",
        lambda route: _json_fulfill(route, photo_items),
    )

    movies = [
        {
            "imdbID": "tt0468569",
            "Title": "The Dark Knight",
            "Year": "2008",
            "Poster": _poster_svg("THE DARK KNIGHT", "2008 · Action", "#0f172a", "#1e293b", "#38bdf8"),
        },
        {
            "imdbID": "tt0372784",
            "Title": "Batman Begins",
            "Year": "2005",
            "Poster": _poster_svg("BATMAN BEGINS", "2005 · Crime", "#1c1917", "#44403c", "#f59e0b"),
        },
        {
            "imdbID": "tt1375666",
            "Title": "Batman: Gotham",
            "Year": "2010",
            "Poster": _poster_svg("GOTHAM KNIGHT", "2010 · Sci-Fi", "#172554", "#1e3a8a", "#60a5fa"),
        },
        {
            "imdbID": "tt1877830",
            "Title": "The Batman",
            "Year": "2022",
            "Poster": _poster_svg("THE BATMAN", "2022 · Mystery", "#450a0a", "#7f1d1d", "#f87171"),
        },
    ]
    page.route(
        "https://www.omdbapi.com/**",
        lambda route: _json_fulfill(route, {"Response": "True", "Search": movies}),
    )

    mocks.mock_hacker_news_api(page)
    mocks.mock_quiz_api(page)


def _wait_for_app_ready(page: Page) -> None:
    page.wait_for_load_state("domcontentloaded")
    try:
        page.wait_for_load_state("networkidle", timeout=5000)
    except Exception:
        pass

    loading = page.locator(".loading")
    if loading.count() > 0:
        try:
            loading.first.wait_for(state="hidden", timeout=8000)
        except Exception:
            pass

    page.evaluate(
        """async () => {
            if (document.fonts && document.fonts.ready) {
                await document.fonts.ready;
            }
            const imgs = Array.from(document.images);
            await Promise.all(
                imgs.map((img) => {
                    if (img.complete) return Promise.resolve();
                    return new Promise((resolve) => {
                        img.addEventListener('load', resolve, { once: true });
                        img.addEventListener('error', resolve, { once: true });
                        setTimeout(resolve, 4000);
                    });
                })
            );
        }"""
    )
    page.wait_for_timeout(200)


def _resolve_base_url() -> tuple[str, subprocess.Popen[bytes] | None]:
    env_url = os.environ.get("APP_BASE_URL")
    if env_url:
        return env_url.rstrip("/"), None

    default_url = "http://127.0.0.1:3000"
    if _is_url_reachable(default_url):
        return default_url, None

    dist_dir = ROOT_DIR / "dist"
    if not dist_dir.exists():
        subprocess.run(["npm", "run", "build"], cwd=ROOT_DIR, check=True)

    port = os.environ.get("SCREENSHOT_PORT", "4175")
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", port, "--directory", str(dist_dir)],
        cwd=ROOT_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    served_url = f"http://127.0.0.1:{port}"
    for _ in range(30):
        if _is_url_reachable(served_url):
            return served_url, server
        time.sleep(0.2)

    server.terminate()
    raise RuntimeError(f"Static screenshot server failed to start on {served_url}")


def capture_all() -> list[Path]:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    projects = _load_projects()
    base_url, temp_server = _resolve_base_url()
    saved: list[Path] = []

    try:
        with sync_playwright() as p:
            launch_kwargs: dict[str, object] = {"headless": True}
            if Path(CONTAINER_CHROMIUM).exists():
                launch_kwargs["executable_path"] = CONTAINER_CHROMIUM
            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(viewport={"width": 1280, "height": 800})
            page = context.new_page()
            _attach_external_mocks(page)

            gallery_path = OUT_DIR / "00-gallery.png"
            page.goto(f"{base_url}/", wait_until="load")
            _wait_for_app_ready(page)
            page.screenshot(path=str(gallery_path), full_page=False)
            saved.append(gallery_path)
            print(f"Captured {gallery_path.relative_to(ROOT_DIR)}")

            for number, slug in projects:
                target_path = OUT_DIR / _screenshot_filename(number, slug)
                page.goto(f"{base_url}/projects/{slug}/index.html", wait_until="load")
                _wait_for_app_ready(page)
                page.screenshot(path=str(target_path), full_page=False)
                saved.append(target_path)
                print(f"Captured {target_path.relative_to(ROOT_DIR)}")

            context.close()
            browser.close()
    finally:
        if temp_server is not None:
            temp_server.terminate()
            temp_server.wait(timeout=5)

    return saved


if __name__ == "__main__":
    files = capture_all()
    print(f"Saved {len(files)} screenshots to {OUT_DIR.relative_to(ROOT_DIR)}")
