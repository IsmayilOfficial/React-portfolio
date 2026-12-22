"""Tests for Hooks & State apps (01, 02, 03, 04, 05, 06, 07, 17, 20)."""

import re
from playwright.sync_api import expect
from tests.mocks import mock_random_person_api, mock_tabs_api, mock_tours_api
from tests.pages.project_pages import (
    AccordionPage,
    BirthdayReminderPage,
    DarkModePage,
    MenuPage,
    RandomPersonPage,
    ReviewsPage,
    SliderPage,
    TabsPage,
    ToursPage,
)


def test_01_birthday_reminder_clears_list(page, app_base_url: str) -> None:
    pg, _ = page
    app = BirthdayReminderPage(pg, app_base_url)
    app.open()

    assert app.heading_text().lower() == "5 birthdays today"
    app.clear_all()
    assert app.heading_text().lower() == "0 birthdays today"


def test_02_tours_remove_refresh_and_error_state(page, app_base_url: str) -> None:
    pg, _ = page
    mock_tours_api(pg)
    app = ToursPage(pg, app_base_url)
    app.open()

    expect(app.tour_cards()).to_have_count(2)
    app.remove_first_tour()
    expect(app.tour_cards()).to_have_count(1)
    app.remove_first_tour()
    expect(pg.get_by_role("heading", name="no tours left")).to_be_visible()
    app.refresh_tours()
    expect(app.tour_cards()).to_have_count(2)

    pg.unroute("**/api/course-api/react-tours-project*")
    mock_tours_api(pg, fail=True)
    app.open()
    expect(pg.get_by_role("heading", name="Unable to load tours. Please try again.")).to_be_visible()


def test_03_reviews_navigation(page, app_base_url: str) -> None:
    pg, _ = page
    app = ReviewsPage(pg, app_base_url)
    app.open()

    first_author = app.author()
    app.next_review()
    second_author = app.author()
    assert second_author != first_author

    app.prev_review()
    assert app.author() == first_author

    app.surprise_me()
    assert app.author() != ""


def test_04_accordion_toggle(page, app_base_url: str) -> None:
    pg, _ = page
    app = AccordionPage(pg, app_base_url)
    app.open()

    expect(app.answer_paragraphs()).to_have_count(0)
    app.toggle_question(0)
    expect(app.answer_paragraphs()).to_have_count(1)
    app.toggle_question(0)
    expect(app.answer_paragraphs()).to_have_count(0)


def test_05_menu_category_filtering(page, app_base_url: str) -> None:
    pg, _ = page
    app = MenuPage(pg, app_base_url)
    app.open()

    total_count = app.items().count()
    assert total_count == 9
    app.select_category("breakfast")
    assert 0 < app.items().count() < total_count
    app.select_category("all")
    expect(app.items()).to_have_count(total_count)


def test_06_tabs_switch_and_api_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_tabs_api(pg)
    app = TabsPage(pg, app_base_url)
    app.open()

    expect(pg.locator(".job-info h3")).to_have_text("QA Automation Engineer")
    app.select_company("CASPIAN LABS")
    expect(pg.locator(".job-info h3")).to_have_text("Manual QA Specialist")

    pg.unroute("**/api/course-api/react-tabs-project*")
    mock_tabs_api(pg, fail=True)
    app.open()
    expect(pg.get_by_role("heading", name="Unable to load experience data.")).to_be_visible()


def test_07_slider_controls(page, app_base_url: str) -> None:
    pg, _ = page
    app = SliderPage(pg, app_base_url)
    app.open()

    first_name = app.active_name()
    app.next_slide()
    assert app.active_name() != first_name
    app.prev_slide()
    assert app.active_name() == first_name


def test_17_random_person_svg_hover_and_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_random_person_api(pg)
    app = RandomPersonPage(pg, app_base_url)
    app.open()

    expected_emails = {
        "Aysel Mammadova": "aysel.mammadova@example.com",
        "Kamran Aliyev": "kamran.aliyev@example.com",
    }
    expect(pg.locator(".user-value")).to_have_text(
        re.compile(r"Aysel Mammadova|Kamran Aliyev")
    )
    initial_name = app.user_value()

    app.hover_field_icon("email")
    expect(pg.locator(".user-value")).to_have_text(expected_emails[initial_name])

    pg.get_by_role("button", name="random user").click()
    next_name = (
        "Kamran Aliyev" if initial_name == "Aysel Mammadova" else "Aysel Mammadova"
    )
    expect(pg.locator(".user-value")).to_have_text(next_name)

    pg.unroute("https://randomuser.me/api/**")
    mock_random_person_api(pg, fail=True)
    app.open()
    expect(pg.locator(".user-value")).to_have_text("Unable to load user profile.")


def test_20_dark_mode_toggle_persists(page, app_base_url: str) -> None:
    pg, _ = page
    app = DarkModePage(pg, app_base_url)
    app.open()

    initial = app.html_class()
    app.toggle()
    toggled = app.html_class()
    assert toggled != initial
    pg.reload()
    assert app.html_class() == toggled
