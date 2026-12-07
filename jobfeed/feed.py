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

def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter, dedupe, normalize cities, and sort matching jobs newest first."""
    target_city = normalize_city(city) if city and city.strip() else None
    query = role_contains.strip().lower() if role_contains and role_contains.strip() else None

    results = []
    for j in dedupe(jobs):
        if fresher_only and not is_fresher(j):
            continue
        norm_city = normalize_city(j.get("city", ""))
        if target_city and norm_city != target_city:
            continue
        if query and query not in j.get("title", "").lower():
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
