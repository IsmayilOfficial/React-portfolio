"""Deterministic API mock payloads and route helpers for Playwright tests."""

import json
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import Page, Route

TINY_IMG = (
    "data:image/svg+xml;utf8,"
    "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'>"
    "<rect width='64' height='64' fill='%232563eb'/>"
    "</svg>"
)

MOCK_TOURS = [
    {
        "id": "tour-1",
        "name": "Best of Baku Old City Tour",
        "info": "Explore Icherisheher, Maiden Tower, and Flame Towers across a curated walking route. " * 4,
        "image": TINY_IMG,
        "price": "1,295",
    },
    {
        "id": "tour-2",
        "name": "Sheki & Caucasus Mountains Tour",
        "info": "Discover the Palace of Sheki Khans and alpine passes in northern Azerbaijan. " * 4,
        "image": TINY_IMG,
        "price": "1,890",
    },
]

MOCK_JOBS = [
    {
        "id": "job-1",
        "order": 3,
        "title": "QA Automation Engineer",
        "dates": "January 2023 - Present",
        "company": "BAKU TECH",
        "duties": [
            "Built end-to-end Playwright and Pytest suites for React applications.",
            "Integrated CI reporting with deterministic API mocking.",
        ],
    },
    {
        "id": "job-2",
        "order": 2,
        "title": "Manual QA Specialist",
        "dates": "March 2021 - December 2022",
        "company": "CASPIAN LABS",
        "duties": [
            "Executed regression, accessibility, and mobile viewport test plans.",
            "Logged reproducible defect reports with network traces.",
        ],
    },
]

MOCK_CART_ITEMS = [
    {
        "id": "cart-1",
        "title": "Mechanical Keyboard",
        "price": "100.00",
        "img": TINY_IMG,
        "amount": 1,
    },
    {
        "id": "cart-2",
        "title": "USB-C Dock",
        "price": "50.00",
        "img": TINY_IMG,
        "amount": 2,
    },
]

MOCK_COCKTAILS = [
    {
        "idDrink": "11007",
        "strDrink": "Margarita",
        "strDrinkThumb": TINY_IMG,
        "strAlcoholic": "Alcoholic",
        "strCategory": "Ordinary Drink",
        "strGlass": "Cocktail glass",
        "strInstructions": "Rub the rim of the glass with the lime slice.",
        "strIngredient1": "Tequila",
        "strIngredient2": "Triple sec",
        "strIngredient3": "Lime juice",
        "strIngredient4": None,
        "strIngredient5": None,
    },
    {
        "idDrink": "11000",
        "strDrink": "Daiquiri",
        "strDrinkThumb": TINY_IMG,
        "strAlcoholic": "Alcoholic",
        "strCategory": "Ordinary Drink",
        "strGlass": "Cocktail glass",
        "strInstructions": "Pour all ingredients into shaker with ice cubes.",
        "strIngredient1": "Light rum",
        "strIngredient2": "Lime",
        "strIngredient3": "Powdered sugar",
        "strIngredient4": None,
        "strIngredient5": None,
    },
]

MOCK_RANDOM_USERS = [
    {
        "name": {"first": "Aysel", "last": "Mammadova"},
        "email": "aysel.mammadova@example.com",
        "dob": {"age": 28},
        "location": {"street": {"number": 42, "name": "Nizami Street"}},
        "phone": "+994-50-555-0101",
        "login": {"password": "qa-mock-pass-1"},
        "picture": {"large": TINY_IMG},
    },
    {
        "name": {"first": "Kamran", "last": "Aliyev"},
        "email": "kamran.aliyev@example.com",
        "dob": {"age": 31},
        "location": {"street": {"number": 15, "name": "Istiglaliyyat Ave"}},
        "phone": "+994-50-555-0202",
        "login": {"password": "qa-mock-pass-2"},
        "picture": {"large": TINY_IMG},
    },
]

MOCK_FOLLOWERS = [
    {
        "id": idx + 1,
        "login": f"follower-{idx + 1}",
        "avatar_url": TINY_IMG,
        "html_url": f"https://github.com/follower-{idx + 1}",
    }
    for idx in range(25)
]

MOCK_QUIZ_QUESTIONS = [
    {
        "question": "Which HTTP status code indicates Not Found?",
        "correct_answer": "404",
        "incorrect_answers": ["200", "301", "500"],
    },
    {
        "question": "Which React hook manages reducer state?",
        "correct_answer": "useReducer",
        "incorrect_answers": ["useRef", "useMemo", "useId"],
    },
]


def _json_fulfill(route: Route, payload: object, status: int = 200) -> None:
    route.fulfill(
        status=status,
        content_type="application/json",
        body=json.dumps(payload),
    )


def mock_tours_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"error": "Server error"}, status=500)
        else:
            _json_fulfill(route, MOCK_TOURS)

    page.route("**/api/course-api/react-tours-project*", handler)


def mock_tabs_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"error": "Server error"}, status=500)
        else:
            _json_fulfill(route, MOCK_JOBS)

    page.route("**/api/course-api/react-tabs-project*", handler)


def mock_cart_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"error": "Server error"}, status=500)
        else:
            _json_fulfill(route, MOCK_CART_ITEMS)

    page.route("**/api/course-api/react-useReducer-cart-project*", handler)


def mock_cocktails_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"error": "Upstream error"}, status=500)
            return
        parsed = urlparse(route.request.url)
        params = parse_qs(parsed.query)
        if "lookup.php" in parsed.path:
            drink_id = params.get("i", [""])[0]
            matches = [d for d in MOCK_COCKTAILS if d["idDrink"] == drink_id]
            _json_fulfill(route, {"drinks": matches or None})
            return
        query = params.get("s", [""])[0].lower()
        if query == "zzz":
            _json_fulfill(route, {"drinks": None})
            return
        matches = [d for d in MOCK_COCKTAILS if query in d["strDrink"].lower()] or MOCK_COCKTAILS
        _json_fulfill(route, {"drinks": matches})

    page.route("https://www.thecocktaildb.com/api/json/v1/1/**", handler)


def mock_random_person_api(page: Page, *, fail: bool = False) -> None:
    call_count = {"n": 0}

    def handler(route: Route) -> None:
        parsed = urlparse(route.request.url)
        if "/portraits/" in parsed.path:
            route.fulfill(
                status=200,
                content_type="image/svg+xml",
                body="<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'/>",
            )
            return
        if fail:
            _json_fulfill(route, {"error": "Service unavailable"}, status=503)
            return
        user = MOCK_RANDOM_USERS[call_count["n"] % len(MOCK_RANDOM_USERS)]
        call_count["n"] += 1
        _json_fulfill(route, {"results": [user]})

    page.route("https://randomuser.me/api/**", handler)


def mock_pagination_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"message": "API rate limit exceeded"}, status=403)
        else:
            _json_fulfill(route, MOCK_FOLLOWERS)

    page.route("https://api.github.com/users/john-smilga/followers*", handler)


def mock_stock_photos_api(page: Page, *, missing_key_401: bool = False) -> list[str]:
    requested_urls: list[str] = []

    def handler(route: Route) -> None:
        url = route.request.url
        requested_urls.append(url)
        if missing_key_401:
            _json_fulfill(
                route,
                {"errors": ["OAuth error: The access token is invalid"]},
                status=401,
            )
            return
        parsed = urlparse(url)
        params = parse_qs(parsed.query)
        q = params.get("query", [""])[0]
        if "/search/photos" in parsed.path:
            items = [
                {
                    "id": f"{q}-{i}",
                    "urls": {"regular": TINY_IMG},
                    "alt_description": f"{q} sample photo {i}",
                    "likes": 10 + i,
                    "user": {
                        "name": f"Photographer {q}",
                        "portfolio_url": "https://example.com",
                        "profile_image": {"medium": TINY_IMG},
                    },
                }
                for i in range(1, 3)
            ]
            _json_fulfill(route, {"results": items})
        else:
            items = [
                {
                    "id": f"feed-{i}",
                    "urls": {"regular": TINY_IMG},
                    "alt_description": f"Feed photo {i}",
                    "likes": 42 + i,
                    "user": {
                        "name": "Ismayil Feed",
                        "portfolio_url": "https://example.com",
                        "profile_image": {"medium": TINY_IMG},
                    },
                }
                for i in range(1, 3)
            ]
            _json_fulfill(route, items)

    page.route("https://api.unsplash.com/**", handler)
    return requested_urls


def mock_movie_db_api(page: Page, *, missing_key_401: bool = False) -> None:
    def handler(route: Route) -> None:
        if missing_key_401:
            _json_fulfill(
                route,
                {"Response": "False", "Error": "No API Key Provided."},
                status=401,
            )
            return
        parsed = urlparse(route.request.url)
        params = parse_qs(parsed.query)
        if "i" in params:
            _json_fulfill(
                route,
                {
                    "Response": "True",
                    "imdbID": params["i"][0],
                    "Title": "The Dark Knight",
                    "Year": "2008",
                    "Plot": "Batman raises the stakes in his war on crime.",
                    "Poster": TINY_IMG,
                },
            )
            return
        query = params.get("s", [""])[0]
        if query.lower() == "none":
            _json_fulfill(route, {"Response": "False", "Error": "Movie not found!"})
            return
        _json_fulfill(
            route,
            {
                "Response": "True",
                "Search": [
                    {
                        "imdbID": "tt0468569",
                        "Title": "The Dark Knight",
                        "Year": "2008",
                        "Poster": TINY_IMG,
                    },
                    {
                        "imdbID": "tt0372784",
                        "Title": "Batman Begins",
                        "Year": "2005",
                        "Poster": TINY_IMG,
                    },
                ],
            },
        )

    page.route("https://www.omdbapi.com/**", handler)


def mock_hacker_news_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"error": "Upstream error"}, status=500)
            return
        parsed = urlparse(route.request.url)
        params = parse_qs(parsed.query)
        query = params.get("query", ["react"])[0]
        page_num = int(params.get("page", ["0"])[0])
        if query == "emptysearch":
            _json_fulfill(route, {"hits": [], "nbPages": 0})
            return
        _json_fulfill(
            route,
            {
                "nbPages": 5,
                "hits": [
                    {
                        "objectID": f"{query}-{page_num}-1",
                        "title": f"{query.title()} Testing Guide Page {page_num + 1}",
                        "url": "https://example.com/hn-1",
                        "author": "ismayil",
                        "points": 120,
                        "num_comments": 14,
                    },
                    {
                        "objectID": f"{query}-{page_num}-2",
                        "title": f"{query.title()} Release Notes Page {page_num + 1}",
                        "url": "https://example.com/hn-2",
                        "author": "qa_eng",
                        "points": 85,
                        "num_comments": 6,
                    },
                ],
            },
        )

    page.route("https://hn.algolia.com/api/v1/search*", handler)


def mock_quiz_api(page: Page, *, fail: bool = False) -> None:
    def handler(route: Route) -> None:
        if fail:
            _json_fulfill(route, {"response_code": 5, "results": []}, status=500)
        else:
            _json_fulfill(
                route,
                {"response_code": 0, "results": MOCK_QUIZ_QUESTIONS},
            )

    page.route("https://opentdb.com/api.php*", handler)
