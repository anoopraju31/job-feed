"""Multi-value city and experience filters, text search and CORS, for the web frontend."""
from fastapi.testclient import TestClient

from jobfeed.api import app
from jobfeed.feed import search

JOBS = [
    {"id": "1", "title": "Data Analyst", "company": "A", "city": "Pune", "experience": "Fresher", "posted_on": "2026-11-05", "url": "https://x/1"},
    {"id": "2", "title": "QA Engineer", "company": "B", "city": "gurgaon", "experience": "0-1 years", "posted_on": "2026-11-04", "url": "https://x/2"},
    {"id": "3", "title": "Designer", "company": "C", "city": "Remote", "experience": "Internship", "posted_on": "2026-11-03", "url": "https://x/3"},
    {"id": "4", "title": "Support Analyst", "company": "D", "city": "Pune", "experience": "Internship", "posted_on": "2026-11-02", "url": "https://x/4"},
]

client = TestClient(app)


def ids(jobs):
    return [j["id"] for j in jobs]


def test_search_city_accepts_a_list_and_aliases():
    assert ids(search(JOBS, city=["Pune", "Gurugram"])) == ["1", "2", "4"]
    assert ids(search(JOBS, city=["gurgaon"])) == ["2"]


def test_search_city_string_still_works():
    assert ids(search(JOBS, city="Pune")) == ["1", "4"]


def test_search_experience_one_or_many_case_insensitive():
    assert ids(search(JOBS, experience="internship")) == ["3", "4"]
    assert ids(search(JOBS, experience=["Fresher", "internship"])) == ["1", "3", "4"]


RANGE_JOBS = [
    {"id": str(i), "title": "Role", "company": "Co", "city": "Pune", "experience": exp, "posted_on": f"2026-11-{30 - i:02d}", "url": f"https://x/r{i}"}
    for i, exp in enumerate(
        ["Fresher", "Internship", "0-1 years", "0 to 1 year", "1-3 years", "2+ years", "3-5 years", "5-10 years", "10+ years", "12 years", "Not specified"]
    )
]


def test_experience_range_parses_ranges_and_at_least():
    from jobfeed.feed import experience_range

    assert experience_range("0 - 1 years") == (0, 1)
    assert experience_range("0-1 years") == (0, 1)
    assert experience_range("1 to 3 yrs") == (1, 3)
    assert experience_range("10+ years") == (10, None)
    assert experience_range("10+") == (10, None)
    assert experience_range("3 years") == (3, 3)
    assert experience_range("Internship") is None
    assert experience_range("Fresher") is None


def test_search_experience_range_matches_the_fewest_years_a_post_accepts():
    # 0 or 1 years: freshers and internships count as 0.
    assert ids(search(RANGE_JOBS, experience="0 - 1 years", fresher_only=False)) == ["0", "1", "2", "3", "4"]
    # 1 to 3 years: posts asking for at least 1, 2 or 3 years.
    assert ids(search(RANGE_JOBS, experience="1 - 3 years", fresher_only=False)) == ["4", "5", "6"]


def test_search_experience_at_least_matches_that_many_years_or_more():
    assert ids(search(RANGE_JOBS, experience="10+ years", fresher_only=False)) == ["8", "9"]
    assert ids(search(RANGE_JOBS, experience="5+ years", fresher_only=False)) == ["7", "8", "9"]


def test_search_experience_ranges_and_text_combine_as_any():
    assert ids(search(RANGE_JOBS, experience=["10+ years", "Not specified"], fresher_only=False)) == ["8", "9", "10"]
    assert ids(search(RANGE_JOBS, experience=["0 - 1 years", "10+ years"], fresher_only=False)) == ["0", "1", "2", "3", "4", "8", "9"]


def test_endpoint_experience_ranges():
    junior = client.get("/jobs", params={"experience": "0 - 1 years", "fresher_only": "false", "limit": 100}).json()
    assert junior["total_jobs"] > 0
    senior = client.get("/jobs", params={"experience": "10+ years", "fresher_only": "false", "limit": 100}).json()
    from jobfeed.feed import min_years

    assert all(min_years(j["experience"]) <= 1 for j in junior["jobs"])
    assert all(min_years(j["experience"]) >= 10 for j in senior["jobs"])


def test_search_blank_filters_are_ignored():
    assert ids(search(JOBS, city=["", " "], experience=[])) == ["1", "2", "3", "4"]


def test_search_combines_city_experience_and_query():
    assert ids(search(JOBS, city=["Pune", "Remote"], experience=["Internship"], role_contains="analyst")) == ["4"]


def test_endpoint_repeated_city_matches_any():
    data = client.get("/jobs", params=[("city", "Pune"), ("city", "Remote"), ("limit", 100)]).json()
    cities = {j["city"] for j in data["jobs"]}
    assert cities == {"Pune", "Remote"}
    pune = client.get("/jobs", params={"city": "Pune", "limit": 100}).json()["total_jobs"]
    remote = client.get("/jobs", params={"city": "Remote", "limit": 100}).json()["total_jobs"]
    assert data["total_jobs"] == pune + remote


def test_endpoint_repeated_experience_matches_any():
    data = client.get("/jobs", params=[("experience", "Internship"), ("experience", "Fresher"), ("limit", 100)]).json()
    assert data["total_jobs"] > 0
    assert {j["experience"] for j in data["jobs"]} == {"Internship", "Fresher"}


def test_endpoint_without_filters_is_unchanged():
    assert client.get("/jobs", params={"limit": 100}).json()["total_jobs"] == 206


def test_cors_allows_the_frontend_origin():
    resp = client.get("/jobs", headers={"Origin": "http://localhost:3000"})
    assert resp.headers["access-control-allow-origin"] == "http://localhost:3000"


def test_cors_does_not_allow_other_origins():
    resp = client.get("/jobs", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in resp.headers


def test_search_text_matches_title_or_company():
    assert ids(search(JOBS, text="analyst")) == ["1", "4"]
    assert ids(search(JOBS, text=" b ")) == ["2"]  # company "B"


def test_search_role_contains_still_matches_title_only():
    assert ids(search(JOBS, role_contains="b")) == []


def test_endpoint_text_matches_company_but_q_does_not():
    by_text = client.get("/jobs", params={"text": "acme", "limit": 100}).json()
    assert by_text["total_jobs"] > 0
    assert all("acme" in (j["title"] + j["company"]).lower() for j in by_text["jobs"])
    assert client.get("/jobs", params={"q": "acme"}).json()["total_jobs"] == 0


ROLE_JOBS = [
    {"id": "1", "title": "Software Engineer Intern", "company": "A", "city": "Pune", "experience": "Internship", "posted_on": "2026-11-05", "url": "https://x/r1"},
    {"id": "2", "title": "Senior  Software Engineer", "company": "B", "city": "Pune", "experience": "5+ years", "posted_on": "2026-11-04", "url": "https://x/r2"},
    {"id": "3", "title": "DATA ANALYST", "company": "C", "city": "Pune", "experience": "Fresher", "posted_on": "2026-11-03", "url": "https://x/r3"},
    {"id": "4", "title": "Sales Executive", "company": "D", "city": "Pune", "experience": "Fresher", "posted_on": "2026-11-02", "url": "https://x/r4"},
]


def test_search_role_matches_titles_containing_it():
    assert ids(search(ROLE_JOBS, role="software engineer", fresher_only=False)) == ["1", "2"]
    assert ids(search(ROLE_JOBS, role="Data Analyst", fresher_only=False)) == ["3"]


def test_search_role_accepts_a_list_and_ignores_blanks():
    assert ids(search(ROLE_JOBS, role=["Data Analyst", "Sales Executive", " "], fresher_only=False)) == ["3", "4"]
    assert ids(search(ROLE_JOBS, role=["", " "], fresher_only=False)) == ["1", "2", "3", "4"]


def test_search_role_combines_with_other_filters():
    assert ids(search(ROLE_JOBS, role="software engineer")) == ["1"]  # fresher only by default
    assert ids(search(ROLE_JOBS, role="software engineer", experience="5+ years", fresher_only=False)) == ["2"]


def test_endpoint_repeated_role_matches_any():
    params = [("role", "Data Analyst"), ("role", "Sales Executive"), ("fresher_only", "false"), ("limit", 100)]
    data = client.get("/jobs", params=params).json()
    assert data["total_jobs"] > 0
    assert all(
        "data analyst" in j["title"].lower() or "sales executive" in j["title"].lower()
        for j in data["jobs"]
    )
