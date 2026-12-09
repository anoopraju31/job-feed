"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json, re
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

CITY_ALIASES = {"bangalore": "Bengaluru", "gurgaon": "Gurugram", "delhi": "New Delhi", "navi mumbai": "Mumbai"}

def load(path="data/jobs.json"):
    with open(path) as f:
        return json.load(f)

def normalize_city(city):
    c = city.strip().lower()
    return CITY_ALIASES.get(c, c.title())

def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(int(n) for n in nums) if nums else None

_YEARS_RANGE = re.compile(r"^(\d+)\s*(?:-|–|to)\s*(\d+)\s*(?:years?|yrs?)?$")
_YEARS_AT_LEAST = re.compile(r"^(\d+)\s*\+\s*(?:years?|yrs?)?$")
_YEARS_EXACT = re.compile(r"^(\d+)\s*(?:years?|yrs?)$")

def experience_range(value):
    """A filter value as (low, high) years, inclusive; high is None for 'N+'.

    '0 - 1 years' -> (0, 1), '10+ years' -> (10, None), '3 years' -> (3, 3).
    Anything else (such as 'Internship') -> None: matched as exact text.
    """
    v = value.strip().lower()
    m = _YEARS_RANGE.match(v)
    if m:
        low, high = sorted((int(m.group(1)), int(m.group(2))))
        return low, high
    m = _YEARS_AT_LEAST.match(v)
    if m:
        return int(m.group(1)), None
    m = _YEARS_EXACT.match(v)
    if m:
        return int(m.group(1)), int(m.group(1))
    return None

def matches_experience(job_experience, ranges, exact):
    """Whether a job matches any experience filter.

    A range matches on the fewest years the post accepts ('Fresher' and
    'Internship' count as 0): '0 - 1 years' matches posts open to 0 or 1
    years, '10+ years' posts that need 10 or more. Other values must equal
    the job's experience text (case-insensitive).
    """
    if job_experience.strip().lower() in exact:
        return True
    years = min_years(job_experience)
    if years is None:
        return False
    return any(low <= years and (high is None or years <= high) for low, high in ranges)

def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job.get("experience", ""))
    return y is not None and y <= 1

def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city)."""
    seen, out = set(), []
    for j in jobs:
        formated_company = j.get("company", "").strip().lower()
        formated_title = j.get("title", "").strip().lower()
        formated_city = normalize_city(j.get("city", "")).lower()
        formated_url = _clean_url(j.get("url"))

        k = (formated_company, formated_title, formated_city, formated_url)
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out

def fresher_feed(jobs):
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(jobs) if is_fresher(j)]

def _as_list(value):
    """Accept one value or a list of values; drop blanks."""
    if value is None:
        return []
    values = [value] if isinstance(value, str) else list(value)
    return [v for v in values if v and v.strip()]

def search(jobs, city=None, role_contains=None, fresher_only=True, experience=None, text=None, role=None):
    """Filter, dedupe, normalize cities, and sort matching jobs newest first.

    `city` and `experience` take one value or a list; a job matches if it
    matches any of them. Experience values that are year ranges ('0 - 1 years',
    '10+ years') match on the fewest years a post accepts; other values are
    compared as text, case-insensitively (see `matches_experience`).
    `role` takes one value or a list; a job matches if its title contains any
    of them (case-insensitive, spaces collapsed), so "Software Engineer"
    matches "Software Engineer Intern" and "Senior Software Engineer".
    `role_contains` matches the title only; `text` matches the title or company.
    """
    target_cities = {normalize_city(c) for c in _as_list(city)}
    experience_values = _as_list(experience)
    target_ranges = [r for r in map(experience_range, experience_values) if r]
    target_experience = {
        e.strip().lower() for e in experience_values if experience_range(e) is None
    }
    has_experience_filter = bool(target_ranges or target_experience)
    query = role_contains.strip().lower() if role_contains and role_contains.strip() else None
    text_query = text.strip().lower() if text and text.strip() else None
    target_roles = {" ".join(r.lower().split()) for r in _as_list(role)}

    results = []
    for j in dedupe(jobs):
        if fresher_only and not is_fresher(j):
            continue
        norm_city = normalize_city(j.get("city", ""))
        if target_cities and norm_city not in target_cities:
            continue
        if has_experience_filter and not matches_experience(
            j.get("experience", ""), target_ranges, target_experience
        ):
            continue
        if query and query not in j.get("title", "").lower():
            continue
        if target_roles:
            title = " ".join(j.get("title", "").lower().split())
            if not any(r in title for r in target_roles):
                continue
        if text_query and text_query not in j.get("title", "").lower() and text_query not in j.get("company", "").lower():
            continue
        results.append(dict(j, city=norm_city))

    results.sort(key=lambda j: j.get("posted_on") or "", reverse=True)
    return results

def _clean_url(url):
    if not url:
        return ""

    parsed = urlparse(url.strip())
    params = [(k, v) for k, v in parse_qsl(parsed.query) if not k.lower().startswith("utm_")] 
    
    return urlunparse(parsed._replace(query=urlencode(params)))
