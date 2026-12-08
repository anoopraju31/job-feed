from fastapi.testclient import TestClient

from jobfeed.api import CORS_ALLOW_ORIGINS, app, parse_cors_allow_origins


def test_parse_splits_trims_and_drops_trailing_slashes():
    assert parse_cors_allow_origins(" http://a.test , https://b.test/ ,, ") == [
        "http://a.test",
        "https://b.test",
    ]


def test_parse_falls_back_to_the_local_frontend_when_unset_or_blank():
    expected = ["http://localhost:3000", "http://127.0.0.1:3000"]
    assert parse_cors_allow_origins(None) == expected
    assert parse_cors_allow_origins("   ") == expected


def test_allowed_origin_gets_the_cors_header():
    client = TestClient(app)
    origin = CORS_ALLOW_ORIGINS[0]
    response = client.get("/jobs", headers={"Origin": origin})
    assert response.headers["access-control-allow-origin"] == origin


def test_other_origin_gets_no_cors_header():
    client = TestClient(app)
    response = client.get("/jobs", headers={"Origin": "https://evil.test"})
    assert "access-control-allow-origin" not in response.headers
