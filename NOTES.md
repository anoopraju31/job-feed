Test Issues:

- **City normalization (`normalize_city`):** Only stripped whitespace without lowercasing, so capitalized inputs like `"Bangalore"` missed `CITY_ALIASES`; fixed by using `city.strip().lower()` before the alias lookup.
- **Experience parsing (`min_years`):** Returned `int(nums[-1])` (the highest number in ranges like `"0-2 yrs"`), dropping freshers; fixed by returning `min(int(n) for n in nums) if nums else None`.
- **Deduplication (`dedupe`):** Keyed on raw `company`, `title`, and `city` without case normalization or URL cleaning; fixed by lowercasing/stripping those fields and stripping `utm_*` query params via `_clean_url`.
