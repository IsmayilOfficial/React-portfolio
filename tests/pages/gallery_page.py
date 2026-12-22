"""Page Object for the main React Portfolio gallery shell."""

from playwright.sync_api import FrameLocator, Locator, Page
from tests.pages.base_page import BasePage


class GalleryPage(BasePage):
    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.heading = page.locator("#portfolio-heading")
        self.search_input = page.get_by_label("Search projects")
        self.count_badge = page.get_by_test_id("project-count")
        self.project_cards = page.locator("[data-testid^='project-card-']")
        self.empty_state = page.get_by_test_id("empty-state")
        self.reset_button = page.get_by_role("button", name="Reset filters")
        self.modal = page.get_by_role("dialog")
        self.modal_title = page.locator("#runner-project-title")

    def open(self) -> None:
        self.open_path("/")
        self.heading.wait_for(state="visible")

    def select_topic_tab(self, name: str) -> None:
        self.page.get_by_role("tab", name=name, exact=True).click()

    def search(self, text: str) -> None:
        self.search_input.fill(text)

    def launch_project(self, title: str) -> None:
        self.page.get_by_role("button", name=f"Launch {title}").click()
        self.modal.wait_for(state="visible")

    def modal_iframe(self) -> FrameLocator:
        return self.page.frame_locator("dialog iframe, [role='dialog'] iframe")

    def click_modal_next(self) -> None:
        self.page.get_by_role("button", name="Next project").click()

    def click_modal_prev(self) -> None:
        self.page.get_by_role("button", name="Previous project").click()

    def close_modal(self) -> None:
        self.page.get_by_role("button", name="Close project preview").click()

    def card_by_slug(self, slug: str) -> Locator:
        return self.page.get_by_test_id(f"project-card-{slug}")
