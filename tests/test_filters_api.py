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
    assert ids(search(JOBS, experience=["Fresher", "0-1 years"])) == ["1", "2"]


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
