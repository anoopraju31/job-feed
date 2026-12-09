"""FastAPI endpoint exposing the fresher job feed."""
import math
import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from jobfeed.feed import load, search

# Settings can come from a .env file in the project root (see .env.example).
# Variables already set in the environment (for example in the Render
# dashboard) take precedence over the file.
load_dotenv(Path(__file__).resolve().parent.parent / ".env", override=False)

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "jobs.json"

DEFAULT_CORS_ALLOW_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"


def parse_cors_allow_origins(raw: str | None) -> list[str]:
    """Turns CORS_ALLOW_ORIGINS into a list of origins.

    Comma-separated, spaces and trailing slashes ignored (a browser's Origin
    header never has one). Unset or blank falls back to the local frontend.
    "*" allows any origin.
    """
    value = raw if raw and raw.strip() else DEFAULT_CORS_ALLOW_ORIGINS
    return [o.strip().rstrip("/") for o in value.split(",") if o.strip()]


app = FastAPI(title="Job Feed API")

# The frontend calls the API from the browser, so its origins must be allowed.
# Set CORS_ALLOW_ORIGINS to a comma-separated list in each deployment, e.g.
# CORS_ALLOW_ORIGINS=http://localhost:3000,https://job-feed.vercel.app
CORS_ALLOW_ORIGINS = parse_cors_allow_origins(os.environ.get("CORS_ALLOW_ORIGINS"))
app.add_middleware(CORSMiddleware, allow_origins=CORS_ALLOW_ORIGINS, allow_methods=["GET"])


@app.get("/jobs")
def get_jobs(
    city: list[str] | None = Query(default=None),
    q: str | None = Query(default=None),
    text: str | None = Query(default=None),
    fresher_only: bool = Query(default=True),
    experience: list[str] | None = Query(default=None),
    role: list[str] | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=25, ge=1, le=100),
):
    """Return paginated matching jobs as JSON sorted newest first.

    `city`, `experience` and `role` can be repeated (?city=Pune&city=Remote);
    a job matches if it matches any of the given values. `role` matches job
    titles that contain it (?role=Data Analyst). `q` searches titles;
    `text` searches titles and company names.
    """

    jobs = load(DATA_PATH)
    results = search(
        jobs,
        city=city,
        role_contains=q,
        fresher_only=fresher_only,
        experience=experience,
        role=role,
        text=text,
    )
    total = len(results)
    start = (page - 1) * limit
    total_pages = math.ceil(total / limit) if total else 0

    return {
        "jobs": results[start : start + limit],
        "total_jobs": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
    }
