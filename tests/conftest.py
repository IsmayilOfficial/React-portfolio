"""Shared Pytest + Playwright fixtures for portfolio gallery and 23 app tests."""

import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import Iterator

import pytest
from playwright.sync_api import Browser, BrowserContext, Page, sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTAINER_CHROMIUM = "/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell"


def _is_url_reachable(url: str) -> bool:
    try:
        with urllib.request.urlopen(url, timeout=1.5) as response:
            return response.status < 500
    except Exception:
        return False


@pytest.fixture(scope="session")
def app_base_url() -> Iterator[str]:
    env_url = os.environ.get("APP_BASE_URL")
    if env_url:
        yield env_url.rstrip("/")
        return

    default_url = "http://127.0.0.1:3000"
    if _is_url_reachable(default_url):
        yield default_url
        return

    dist_dir = ROOT_DIR / "dist"
    if not dist_dir.exists():
        subprocess.run(["npm", "run", "build"], cwd=ROOT_DIR, check=True)

    port = os.environ.get("TEST_PORT", "4173")
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", port, "--directory", str(dist_dir)],
        cwd=ROOT_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    served_url = f"http://127.0.0.1:{port}"
    try:
        for _ in range(30):
            if _is_url_reachable(served_url):
                break
            time.sleep(0.2)
        else:
            raise RuntimeError(f"Static test server did not start on {served_url}")
        yield served_url
    finally:
        server.terminate()
        server.wait(timeout=5)


@pytest.fixture(scope="session")
def browser_instance() -> Iterator[Browser]:
    with sync_playwright() as p:
        launch_kwargs: dict[str, object] = {"headless": True}
        if Path(CONTAINER_CHROMIUM).exists():
            launch_kwargs["executable_path"] = CONTAINER_CHROMIUM
        browser = p.chromium.launch(**launch_kwargs)
        yield browser
        browser.close()


@pytest.fixture()
def context(browser_instance: Browser) -> Iterator[BrowserContext]:
    ctx = browser_instance.new_context(viewport={"width": 1280, "height": 860})
    yield ctx
    ctx.close()


@pytest.fixture()
def page(context: BrowserContext) -> Iterator[tuple[Page, list[str]]]:
    pg = context.new_page()
    page_errors: list[str] = []
    pg.on("pageerror", lambda err: page_errors.append(str(err)))
    yield pg, page_errors
    assert not page_errors, f"Uncaught page errors: {page_errors}"
