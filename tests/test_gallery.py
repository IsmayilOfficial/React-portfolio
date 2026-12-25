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

    gallery.launch_project("Birthday Reminder")
    expect(gallery.modal_title).to_have_text("Birthday Reminder")
    expect(gallery.modal_iframe().locator("h3")).to_have_text("5 birthdays today")

    gallery.click_modal_prev()
    expect(gallery.modal_title).to_have_text("Quiz")

    gallery.close_modal()
    expect(gallery.modal).to_be_hidden()


def test_gallery_qa_features_and_contact_draft(page, app_base_url: str) -> None:
    pg, _ = page
    gallery = GalleryPage(pg, app_base_url)
    gallery.open()

    # Severity filtering and suite drill-down in "How I test"
    expect(pg.get_by_test_id("bug-filter-count")).to_have_text("13 of 13 issues")
    pg.get_by_role("group", name="Filter defects by severity").get_by_role("button", name="Critical").click()
    expect(pg.get_by_test_id("bug-filter-count")).to_have_text("3 of 13 issues")

    pg.get_by_role("group", name="Filter defects by test suite").get_by_role("button", name="Hooks & State").click()
    expect(pg.get_by_test_id("suite-drilldown-panel")).to_be_visible()
    expect(pg.get_by_test_id("bug-filter-count")).to_have_text("2 of 13 issues")

    # Launch 6-tabs straight from defect row, open QA Notes drawer & switch to 390px viewport
    pg.locator("#how-i-test").get_by_role("button", name="6-tabs").click()
    expect(gallery.modal_title).to_have_text("Tabs")
    pg.get_by_role("button", name="QA Notes").click()
    expect(pg.get_by_test_id("qa-notes-drawer")).to_be_visible()
    expect(pg.get_by_test_id("qa-notes-drawer")).to_contain_text("Defects Found & Fixed (1)")
    pg.get_by_role("button", name="390px").click()
    expect(pg.get_by_test_id("runner-viewport-frame")).to_have_attribute("data-viewport-mode", "mobile")
    gallery.close_modal()

    # Recruiter contact modal validates and produces honest mailto draft
    pg.locator("header").get_by_role("button", name="Contact").click()
    pg.get_by_role("button", name="Prepare Email Draft").click()
    expect(pg.get_by_text("Name is required.")).to_be_visible()

    pg.get_by_label("Your Name").fill("Leyla Mammadova")
    pg.get_by_label("Email Address").fill("leyla@example.com")
    pg.get_by_label("Message / Role Details").fill("Interested in discussing a QA Engineer role.")
    pg.get_by_role("button", name="Prepare Email Draft").click()

    expect(pg.get_by_text("Your email draft is ready")).to_be_visible()
    mailto = pg.get_by_role("link", name="Open Email Draft").get_attribute("href") or ""
    assert mailto.startswith("mailto:ithelpdesk20132022@gmail.com")
    assert "Leyla" in mailto
    expect(pg.get_by_role("button", name="Copy Message")).to_be_visible()

