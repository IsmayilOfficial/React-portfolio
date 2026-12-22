"""Tests for Forms & Refs apps (08, 09, 10, 11, 16)."""

from playwright.sync_api import expect
from tests.pages.project_pages import (
    ColorGeneratorPage,
    GroceryBudPage,
    LoremIpsumPage,
    MarkdownPreviewPage,
    NavbarPage,
)


def test_08_lorem_ipsum_clamps_paragraph_count(page, app_base_url: str) -> None:
    pg, _ = page
    app = LoremIpsumPage(pg, app_base_url)
    app.open()

    app.generate(3)
    expect(app.paragraphs()).to_have_count(3)

    app.generate(25)
    expect(app.paragraphs()).to_have_count(8)


def test_09_color_generator_error_resets_on_valid_hex(page, app_base_url: str) -> None:
    pg, _ = page
    app = ColorGeneratorPage(pg, app_base_url)
    app.open()

    app.submit_color("not-a-hex")
    assert app.input_has_error()

    app.submit_color("#2563eb")
    assert not app.input_has_error()
    expect(app.swatches()).to_have_count(21)


def test_10_grocery_bud_crud_and_persistence(page, app_base_url: str) -> None:
    pg, _ = page
    app = GroceryBudPage(pg, app_base_url)
    app.open()

    app.add_item("bread")
    expect(app.items()).to_have_count(1)

    app.edit_item("bread", "sourdough bread")
    expect(pg.locator("article.grocery-item .title")).to_have_text("sourdough bread")

    pg.reload()
    expect(pg.locator("article.grocery-item .title")).to_have_text("sourdough bread")

    app.delete_item("sourdough bread")
    expect(app.items()).to_have_count(0)


def test_11_navbar_mobile_drawer_toggle(page, app_base_url: str) -> None:
    pg, _ = page
    pg.set_viewport_size({"width": 390, "height": 844})
    app = NavbarPage(pg, app_base_url)
    app.open()

    toggle = app.toggle_button()
    expect(toggle).to_have_attribute("aria-expanded", "false")
    toggle.click()
    expect(toggle).to_have_attribute("aria-expanded", "true")


def test_16_markdown_preview_renders_live_html(page, app_base_url: str) -> None:
    pg, _ = page
    app = MarkdownPreviewPage(pg, app_base_url)
    app.open()

    app.set_markdown("## QA Report\n\n- Verified item")
    expect(app.preview().locator("h2")).to_have_text("QA Report")
    expect(app.preview().locator("li")).to_have_text("Verified item")
