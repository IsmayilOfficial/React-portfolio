"""End-to-end tests for the React Portfolio gallery shell."""

from playwright.sync_api import expect
from tests.pages.gallery_page import GalleryPage


def test_gallery_renders_all_23_projects(page, app_base_url: str) -> None:
    pg, _ = page
    gallery = GalleryPage(pg, app_base_url)
    gallery.open()

    expect(gallery.heading).to_have_text("React Projects Portfolio")
    expect(gallery.project_cards).to_have_count(23)
    expect(gallery.count_badge).to_have_text("23 of 23")
    assert not gallery.has_horizontal_overflow()


def test_gallery_filtering_and_empty_reset(page, app_base_url: str) -> None:
    pg, _ = page
    gallery = GalleryPage(pg, app_base_url)
    gallery.open()

    gallery.select_topic_tab("Forms & Refs")
    expect(gallery.project_cards).to_have_count(5)
    expect(gallery.count_badge).to_have_text("5 of 23")

    gallery.search("zzzzz-not-found")
    expect(gallery.empty_state).to_be_visible()
    expect(gallery.count_badge).to_have_text("0 of 23")

    gallery.reset_button.click()
    expect(gallery.project_cards).to_have_count(23)
    expect(gallery.count_badge).to_have_text("23 of 23")


def test_gallery_modal_launch_navigation_and_mobile_layout(page, app_base_url: str) -> None:
    pg, _ = page
    pg.set_viewport_size({"width": 390, "height": 844})
    gallery = GalleryPage(pg, app_base_url)
    gallery.open()
    assert not gallery.has_horizontal_overflow()

    gallery.launch_project("Birthday Reminder")
    expect(gallery.modal_title).to_have_text("Birthday Reminder")
    expect(gallery.modal_iframe().locator("h3")).to_have_text("5 birthdays today")

    gallery.click_modal_prev()
    expect(gallery.modal_title).to_have_text("Quiz")

    gallery.close_modal()
    expect(gallery.modal).to_be_hidden()
