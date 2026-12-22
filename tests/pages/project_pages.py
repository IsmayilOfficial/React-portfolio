"""Page Objects for all 23 standalone React portfolio applications."""

from tests.pages.base_page import BasePage


class BirthdayReminderPage(BasePage):
    SLUG = "1-birthday-reminder"

    def open(self) -> None:
        self.open_project(self.SLUG)
        self.page.locator("h3").wait_for(state="visible")

    def heading_text(self) -> str:
        return self.page.locator("h3").inner_text()

    def clear_all(self) -> None:
        self.page.get_by_role("button", name="clear all").click()


class ToursPage(BasePage):
    SLUG = "2-tours"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def tour_cards(self):
        return self.page.locator("article.single-tour")

    def remove_first_tour(self) -> None:
        self.page.locator(".delete-btn").first.click()

    def refresh_tours(self) -> None:
        self.page.get_by_role("button", name="refresh").click()

    def retry(self) -> None:
        self.page.get_by_role("button", name="try again").click()


class ReviewsPage(BasePage):
    SLUG = "3-reviews"

    def open(self) -> None:
        self.open_project(self.SLUG)
        self.page.locator(".author").wait_for(state="visible")

    def author(self) -> str:
        return self.page.locator(".author").inner_text()

    def next_review(self) -> None:
        self.page.get_by_role("button", name="Next review").click()

    def prev_review(self) -> None:
        self.page.get_by_role("button", name="Previous review").click()

    def surprise_me(self) -> None:
        self.page.get_by_role("button", name="surprise me").click()


class AccordionPage(BasePage):
    SLUG = "4-accordion"

    def open(self) -> None:
        self.open_project(self.SLUG)
        self.page.locator("article.question").first.wait_for(state="visible")

    def toggle_question(self, index: int = 0) -> None:
        self.page.locator("article.question button.btn").nth(index).click()

    def answer_paragraphs(self):
        return self.page.locator("article.question p")


class MenuPage(BasePage):
    SLUG = "5-menu"

    def open(self) -> None:
        self.open_project(self.SLUG)
        self.page.locator("article.menu-item").first.wait_for(state="visible")

    def select_category(self, category: str) -> None:
        self.page.get_by_role("button", name=category, exact=True).click()

    def items(self):
        return self.page.locator("article.menu-item")


class TabsPage(BasePage):
    SLUG = "6-tabs"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def select_company(self, company: str) -> None:
        self.page.get_by_role("button", name=company).click()

    def job_title(self) -> str:
        return self.page.locator(".job-info h3").inner_text()


class SliderPage(BasePage):
    SLUG = "7-slider"

    def open(self) -> None:
        self.open_project(self.SLUG)
        self.page.locator("article.activeSlide").wait_for(state="visible")

    def active_name(self) -> str:
        return self.page.locator("article.activeSlide h4").inner_text()

    def next_slide(self) -> None:
        self.page.get_by_role("button", name="Next slide").click()

    def prev_slide(self) -> None:
        self.page.get_by_role("button", name="Previous slide").click()


class LoremIpsumPage(BasePage):
    SLUG = "8-lorem-ipsum"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def generate(self, amount: int) -> None:
        self.page.locator("#amount").fill(str(amount))
        self.page.get_by_role("button", name="generate").click()

    def paragraphs(self):
        return self.page.locator("article.lorem-text p")


class ColorGeneratorPage(BasePage):
    SLUG = "9-color-generator"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def submit_color(self, value: str) -> None:
        self.page.get_by_label("Color hex value").fill(value)
        self.page.get_by_role("button", name="submit").click()

    def input_has_error(self) -> bool:
        cls = self.page.get_by_label("Color hex value").get_attribute("class") or ""
        return "error" in cls.split()

    def swatches(self):
        return self.page.locator("section.colors article.color")


class GroceryBudPage(BasePage):
    SLUG = "10-grocery-bud"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def add_item(self, name: str) -> None:
        self.page.get_by_label("Grocery item").fill(name)
        self.page.locator("button.submit-btn").click()

    def edit_item(self, old_name: str, new_name: str) -> None:
        self.page.get_by_role("button", name=f"Edit {old_name}").click()
        self.page.get_by_label("Grocery item").fill(new_name)
        self.page.locator("button.submit-btn").click()

    def delete_item(self, name: str) -> None:
        self.page.get_by_role("button", name=f"Delete {name}").click()

    def items(self):
        return self.page.locator("article.grocery-item")


class NavbarPage(BasePage):
    SLUG = "11-navbar"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def toggle_button(self):
        return self.page.get_by_role("button", name="Toggle navigation")


class SidebarModalPage(BasePage):
    SLUG = "12-sidebar-modal"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def open_sidebar(self) -> None:
        self.page.get_by_role("button", name="Open sidebar").click(force=True)

    def close_sidebar(self) -> None:
        self.page.get_by_role("button", name="Close sidebar").click()

    def open_modal(self) -> None:
        self.page.get_by_role("button", name="show modal").click()

    def close_modal(self) -> None:
        self.page.get_by_role("button", name="Close modal").click()


class StripeSubmenusPage(BasePage):
    SLUG = "13-stripe-submenus"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def hover_nav(self, label: str) -> None:
        self.page.locator("button.link-btn", has_text=label).hover()

    def submenu_heading(self) -> str:
        return self.page.locator("aside.submenu.show h4").inner_text()

    def open_mobile_menu(self) -> None:
        self.page.get_by_role("button", name="Open navigation").click()


class CartPage(BasePage):
    SLUG = "14-cart"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def items(self):
        return self.page.locator("article.cart-item")

    def increase(self, title: str) -> None:
        self.page.get_by_role("button", name=f"Increase {title} quantity").click()

    def total_badge(self) -> str:
        return self.page.locator(".total-amount").inner_text()

    def clear_cart(self) -> None:
        self.page.get_by_role("button", name="clear cart").click()


class CocktailsPage(BasePage):
    SLUG = "15-cocktails"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def search(self, term: str) -> None:
        self.page.get_by_label("search your favorite cocktail").fill(term)

    def cocktail_cards(self):
        return self.page.locator("article.cocktail")

    def open_first_details(self) -> None:
        self.page.locator("article.cocktail a", has_text="details").first.click()


class MarkdownPreviewPage(BasePage):
    SLUG = "16-markdown-preview"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def set_markdown(self, content: str) -> None:
        self.page.get_by_label("Markdown editor").fill(content)

    def preview(self):
        return self.page.locator("article.result")


class RandomPersonPage(BasePage):
    SLUG = "17-random-person"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def hover_field_icon(self, field: str) -> None:
        self.page.locator(f"button[data-label='{field}'] svg").hover()

    def user_value(self) -> str:
        return self.page.locator(".user-value").inner_text()


class PaginationPage(BasePage):
    SLUG = "18-pagination"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def cards(self):
        return self.page.locator("article.card")

    def go_to_page(self, number: int) -> None:
        self.page.locator("button.page-btn", has_text=str(number)).click()


class StockPhotosPage(BasePage):
    SLUG = "19-stock-photos"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def search(self, query: str) -> None:
        self.page.get_by_label("Search photos").fill(query)
        self.page.get_by_role("button", name="Search").click()

    def photos(self):
        return self.page.locator("article.photo")


class DarkModePage(BasePage):
    SLUG = "20-dark-mode"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def toggle(self) -> None:
        self.page.get_by_role("button", name="toggle").click()

    def html_class(self) -> str:
        return self.page.locator("html").get_attribute("class") or ""


class MovieDbPage(BasePage):
    SLUG = "21-movie-db"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def search(self, query: str) -> None:
        self.page.get_by_label("Search movies").fill(query)

    def movies(self):
        return self.page.locator("section.movies a.movie")


class HackerNewsPage(BasePage):
    SLUG = "22-hacker-news"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def search(self, query: str) -> None:
        self.page.get_by_label("Search Hacker News").fill(query)

    def stories(self):
        return self.page.locator("article.story")

    def remove_first_story(self) -> None:
        self.page.locator("article.story button.remove-btn").first.click()

    def page_indicator(self) -> str:
        return self.page.locator(".btn-container p").inner_text()


class QuizPage(BasePage):
    SLUG = "23-quiz"

    def open(self) -> None:
        self.open_project(self.SLUG)

    def start_quiz(self, amount: int = 2) -> None:
        self.page.locator("#amount").fill(str(amount))
        self.page.get_by_role("button", name="start").click()

    def answer_first_option(self) -> None:
        self.page.locator("button.answer-btn").first.click()

    def modal(self):
        return self.page.locator("div.modal-container")
