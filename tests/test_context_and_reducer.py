"""Tests for Context & Reducer apps (12, 13, 14, 22, 23)."""

from playwright.sync_api import expect
from tests.mocks import mock_cart_api, mock_hacker_news_api, mock_quiz_api
from tests.pages.project_pages import (
    CartPage,
    HackerNewsPage,
    QuizPage,
    SidebarModalPage,
    StripeSubmenusPage,
)


def test_12_sidebar_modal_open_and_escape(page, app_base_url: str) -> None:
    pg, _ = page
    app = SidebarModalPage(pg, app_base_url)
    app.open()

    app.open_modal()
    expect(pg.locator(".modal-overlay")).to_have_class("modal-overlay show-modal")
    pg.keyboard.press("Escape")
    expect(pg.locator(".modal-overlay")).to_be_hidden()

    app.open_sidebar()
    expect(pg.locator("aside.sidebar")).to_have_class("sidebar show-sidebar")
    app.close_sidebar()
    expect(pg.locator("aside.sidebar")).to_have_class("sidebar")


def test_13_stripe_submenus_hover_and_mobile_sidebar(page, app_base_url: str) -> None:
    pg, _ = page
    app = StripeSubmenusPage(pg, app_base_url)
    app.open()

    app.hover_nav("products")
    expect(pg.locator("aside.submenu")).to_have_class("submenu show")
    assert app.submenu_heading().lower() == "products"

    pg.set_viewport_size({"width": 390, "height": 844})
    app.open_mobile_menu()
    expect(pg.locator(".sidebar-wrapper")).to_have_class("sidebar-wrapper show")


def test_14_cart_reducer_actions_and_error_state(page, app_base_url: str) -> None:
    pg, _ = page
    mock_cart_api(pg)
    app = CartPage(pg, app_base_url)
    app.open()

    expect(app.items()).to_have_count(2)
    expect(pg.locator(".total-amount")).to_have_text("3")

    app.increase("Mechanical Keyboard")
    expect(pg.locator(".total-amount")).to_have_text("4")

    app.clear_cart()
    expect(pg.locator(".empty-cart")).to_have_text("is currently empty")

    pg.unroute("**/api/course-api/react-useReducer-cart-project*")
    mock_cart_api(pg, fail=True)
    app.open()
    expect(pg.locator(".empty-cart")).to_have_text("Unable to load cart items.")


def test_22_hacker_news_search_empty_and_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_hacker_news_api(pg)
    app = HackerNewsPage(pg, app_base_url)
    app.open()

    expect(app.stories()).to_have_count(2)
    app.remove_first_story()
    expect(app.stories()).to_have_count(1)

    app.search("emptysearch")
    expect(pg.locator(".stories .info")).to_have_text("No stories matched your search.")
    assert app.page_indicator() == "0 of 0"
    expect(pg.get_by_role("button", name="prev")).to_be_disabled()
    expect(pg.get_by_role("button", name="next")).to_be_disabled()

    pg.unroute("https://hn.algolia.com/api/v1/search*")
    mock_hacker_news_api(pg, fail=True)
    app.open()
    expect(pg.locator(".stories .info")).to_have_text("Unable to load stories. Please try again.")


def test_23_quiz_flow_and_api_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_quiz_api(pg)
    app = QuizPage(pg, app_base_url)
    app.open()

    app.start_quiz(amount=2)
    expect(pg.locator("article.container h2")).to_be_visible()
    app.answer_first_option()
    app.answer_first_option()
    expect(app.modal()).to_have_class("modal-container isOpen")

    pg.unroute("https://opentdb.com/api.php*")
    mock_quiz_api(pg, fail=True)
    app.open()
    app.start_quiz(amount=2)
    expect(pg.locator("p.error")).to_be_visible()
