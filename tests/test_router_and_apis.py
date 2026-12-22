"""Tests for Router & External API apps (15, 18, 19, 21)."""

from playwright.sync_api import expect
from tests.mocks import (
    mock_cocktails_api,
    mock_movie_db_api,
    mock_pagination_api,
    mock_stock_photos_api,
)
from tests.pages.project_pages import (
    CocktailsPage,
    MovieDbPage,
    PaginationPage,
    StockPhotosPage,
)


def test_15_cocktails_search_detail_and_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_cocktails_api(pg)
    app = CocktailsPage(pg, app_base_url)
    app.open()

    expect(app.cocktail_cards()).to_have_count(2)
    app.open_first_details()
    expect(pg.locator("h2.section-title")).to_have_text("Margarita")

    app.open()
    app.search("zzz")
    expect(pg.locator("h2.section-title")).to_have_text("no cocktails matched your search criteria")

    pg.unroute("https://www.thecocktaildb.com/api/json/v1/1/**")
    mock_cocktails_api(pg, fail=True)
    app.open()
    expect(pg.locator("h2.section-title")).to_have_text("Unable to load cocktails. Please try again.")


def test_18_pagination_pages_and_rate_limit_error(page, app_base_url: str) -> None:
    pg, _ = page
    mock_pagination_api(pg)
    app = PaginationPage(pg, app_base_url)
    app.open()

    expect(app.cards()).to_have_count(10)
    app.go_to_page(3)
    expect(app.cards()).to_have_count(5)

    pg.unroute("https://api.github.com/users/john-smilga/followers*")
    mock_pagination_api(pg, fail=True)
    app.open()
    expect(pg.locator("section.followers")).to_contain_text("Unable to load followers")


def test_19_stock_photos_repeated_search_and_missing_key(page, app_base_url: str) -> None:
    pg, _ = page
    calls = mock_stock_photos_api(pg)
    app = StockPhotosPage(pg, app_base_url)
    app.open()

    expect(app.photos().first).to_be_visible()
    app.search("cats")
    expect(pg.locator("article.photo img").first).to_have_attribute("alt", "cats sample photo 1")
    app.search("dogs")
    expect(pg.locator("article.photo img").first).to_have_attribute("alt", "dogs sample photo 1")
    assert any("query=dogs" in url for url in calls)

    pg.unroute("https://api.unsplash.com/**")
    mock_stock_photos_api(pg, missing_key_401=True)
    app.open()
    expect(pg.locator("section.photos h3")).to_contain_text("access token is invalid")


def test_21_movie_db_search_detail_and_missing_key(page, app_base_url: str) -> None:
    pg, _ = page
    mock_movie_db_api(pg)
    app = MovieDbPage(pg, app_base_url)
    app.open()

    expect(app.movies()).to_have_count(2)
    app.movies().first.click()
    expect(pg.locator(".single-movie-info h2")).to_have_text("The Dark Knight")

    pg.unroute("https://www.omdbapi.com/**")
    mock_movie_db_api(pg, missing_key_401=True)
    app.open()
    expect(pg.locator("div.error")).to_have_text("No API Key Provided.")
