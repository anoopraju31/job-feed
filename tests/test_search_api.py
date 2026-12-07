from fastapi.testclient import TestClient

from jobfeed.api import app
from jobfeed.feed import is_fresher, load, search


SAMPLE_JOBS = [
    {
        "id": "1",
        "title": "Data Analyst",
        "company": "Acme Labs",
        "city": "pune",
        "experience": "0-2 yrs",
        "posted_on": "2026-11-10",
        "url": "https://x/1",
    },
    {
        "id": "2",
        "title": "DATA ANALYST",
        "company": "Acme Labs",
        "city": "Pune",
        "experience": "0-2 yrs",
        "posted_on": "2026-11-10",
        "url": "https://x/1?utm_source=feed",
    },
    {
        "id": "3",
        "title": "Senior Data Analyst",
        "company": "Beta Corp",
        "city": "Pune",
        "experience": "3-5 years",
        "posted_on": "2026-11-25",
        "url": "https://x/3",
    },
    {
        "id": "4",
        "title": "Junior Business Analyst",
        "company": "Gamma Tech",
        "city": "bangalore",
        "experience": "Fresher",
        "posted_on": "2026-11-20",
        "url": "https://x/4",
    },
    {
        "id": "5",
        "title": "Backend Engineer",
        "company": "Delta Systems",
        "city": "Pune",
        "experience": "1-3 years",
        "posted_on": "2026-11-22",
        "url": "https://x/5",
    },
]


def test_search_filters_and_sorts_newest_first():
    res = search(SAMPLE_JOBS)
    assert [j["id"] for j in res] == ["5", "4", "1"]
    assert res[1]["city"] == "Bengaluru"
    assert res[2]["city"] == "Pune"


def test_search_city_alias_and_role_contains():
    res = search(SAMPLE_JOBS, city="Bengaluru", role_contains="analyst")
    assert [j["id"] for j in res] == ["4"]

    res_alias = search(SAMPLE_JOBS, city="bangalore", role_contains="ANALYST")
    assert [j["id"] for j in res_alias] == ["4"]


def test_search_fresher_only_false_includes_senior_roles():
    res = search(SAMPLE_JOBS, city="Pune", role_contains="analyst", fresher_only=False)
    assert [j["id"] for j in res] == ["3", "1"]


def test_get_jobs_endpoint():
    client = TestClient(app)
    resp = client.get("/jobs", params={"city": "Pune", "q": "analyst"})
    assert resp.status_code == 200
    payload = resp.json()
    data = payload["jobs"]
    assert payload["page"] == 1
    assert payload["limit"] == 25
    assert payload["total_jobs"] == len(data) > 0
    assert all(j["city"] == "Pune" for j in data)
    assert all("analyst" in j["title"].lower() for j in data)
    assert all(is_fresher(j) for j in data)
    dates = [j["posted_on"] for j in data]
    assert dates == sorted(dates, reverse=True)


def test_get_jobs_endpoint_fresher_only_false():
    client = TestClient(app)
    all_pune = client.get("/jobs", params={"city": "Pune", "fresher_only": "false"}).json()
    fresher_pune = client.get("/jobs", params={"city": "Pune", "fresher_only": "true"}).json()
    assert all_pune["total_jobs"] > fresher_pune["total_jobs"]
    assert all_pune["total_jobs"] <= len(load())
    assert len(all_pune["jobs"]) == 25
    assert len(fresher_pune["jobs"]) == 25


def test_get_jobs_pagination_and_limit():
    client = TestClient(app)
    default_page = client.get("/jobs").json()
    assert default_page["page"] == 1
    assert default_page["limit"] == 25
    assert len(default_page["jobs"]) == 25

    page1 = client.get("/jobs", params={"page": 1, "limit": 10}).json()
    page2 = client.get("/jobs", params={"page": 2, "limit": 10}).json()
    assert len(page1["jobs"]) == 10
    assert len(page2["jobs"]) == 10
    assert page1["total_jobs"] == page2["total_jobs"]
    assert page1["total_pages"] >= 2
    assert {j["id"] for j in page1["jobs"]}.isdisjoint({j["id"] for j in page2["jobs"]})

    beyond = client.get("/jobs", params={"page": 999, "limit": 25}).json()
    assert beyond["jobs"] == []
    assert beyond["total_jobs"] == default_page["total_jobs"]

    assert client.get("/jobs", params={"page": 0}).status_code == 422
    assert client.get("/jobs", params={"limit": 0}).status_code == 422
