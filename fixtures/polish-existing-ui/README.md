# Existing UI polish pilot

Open `index.html` directly or serve this folder with `python3 -m http.server 8000 --bind 127.0.0.1`. Compare `?view=before` and `?view=after` (default) using the same eight synthetic records. This is a **dark-only** HTML fixture: use `--theme dark` for live audits. The before state intentionally repeats metadata and uses smaller controls.

Check at 1153×773 and 440×720: filter by status, search for “kiểm”, clear search, then Tab to a long name and press Enter to inspect its full value and technical labels. Escape should return focus. Space toggles a star; removing the last pinned item in the pinned view should leave a usable empty state. “Mở” and “Tạo mới” only open simulation notices. There is no account access, launch, persistence or native OS/DPI validation.
