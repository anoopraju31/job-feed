"""FastAPI endpoint exposing the fresher job feed."""
import math
from pathlib import Path
from fastapi import FastAPI, Query

from jobfeed.feed import load, search

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "jobs.json"

app = FastAPI(title="Job Feed API")


@app.get("/jobs")
def get_jobs(
    city: str | None = Query(default=None),
    q: str | None = Query(default=None),
    fresher_only: bool = Query(default=True),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=25, ge=1, le=100),
):
    """Return paginated matching jobs as JSON sorted newest first."""
    
    jobs = load(DATA_PATH)
    results = search(jobs, city=city, role_contains=q, fresher_only=fresher_only)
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
