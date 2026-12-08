"""FastAPI endpoint exposing the fresher job feed."""
import math
import os
from pathlib import Path
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from jobfeed.feed import load, search

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "jobs.json"

app = FastAPI(title="Job Feed API")

# The frontend calls the API from the browser, so its origins must be allowed.
# Set CORS_ALLOW_ORIGINS to a comma-separated list in each deployment.
CORS_ALLOW_ORIGINS = [
    o.strip()
    for o in os.environ.get("CORS_ALLOW_ORIGINS", "http://localhost:3000").split(",")
    if o.strip()
]
app.add_middleware(CORSMiddleware, allow_origins=CORS_ALLOW_ORIGINS, allow_methods=["GET"])


@app.get("/jobs")
def get_jobs(
    city: list[str] | None = Query(default=None),
    q: str | None = Query(default=None),
    text: str | None = Query(default=None),
    fresher_only: bool = Query(default=True),
    experience: list[str] | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=25, ge=1, le=100),
):
    """Return paginated matching jobs as JSON sorted newest first.

    `city` and `experience` can be repeated (?city=Pune&city=Remote); a job
    matches if it matches any of the given values. `q` searches titles;
    `text` searches titles and company names.
    """

    jobs = load(DATA_PATH)
    results = search(
        jobs,
        city=city,
        role_contains=q,
        fresher_only=fresher_only,
        experience=experience,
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
