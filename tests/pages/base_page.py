"""Base Page Object shared across gallery and standalone app page objects."""

from playwright.sync_api import Page


class BasePage:
    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url.rstrip("/")

    def open_path(self, path: str = "/") -> None:
        target = f"{self.base_url}{path}"
        self.page.goto(target, wait_until="domcontentloaded")

    def open_project(self, slug: str) -> None:
        self.open_path(f"/projects/{slug}/index.html")

    def has_horizontal_overflow(self) -> bool:
        return bool(
            self.page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
        )
