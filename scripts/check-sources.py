"""Retrieve references for local review. Keep fetched pages outside the release."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import html
import re
import shutil
import subprocess
import sys

scratch = Path(".source-review")
scratch.mkdir(exist_ok=True)


def fetch(row):
    key, _, url = row.split("|")
    page = scratch / key
    response = subprocess.run(
        ["curl", "--retry", "1", "--max-time", "25", "-LsS", url,
         "-o", str(page), "-w", "%{http_code}"],
        capture_output=True, text=True, check=False,
    )
    if response.returncode or response.stdout != "200":
        print(key, response.stdout, response.stderr[:100], flush=True)
        return False
    text_file = page.with_suffix(".txt")
    if page.read_bytes().startswith(b"%PDF"):
        if shutil.which("pdftotext"):
            subprocess.run(["pdftotext", str(page), str(text_file)], check=True)
        print(key, "200 PDF", flush=True)
        return True
    raw = page.read_text(errors="replace")
    body = re.sub(r"<(script|style|nav|footer)\\b.*?</\\1>", " ", raw, flags=re.S | re.I)
    body = re.sub(r"\\s+", " ", html.unescape(re.sub("<[^>]+>", " ", body))).strip()
    text_file.write_text(body)
    print(key, "200", len(body), body[:65], flush=True)
    return len(body) >= 300


rows = Path("content/sources.txt").read_text().splitlines()
if sys.argv[1:]:
    rows = [row for row in rows if row.split("|")[0] in sys.argv[1:]]
with ThreadPoolExecutor(6) as pool:
    results = list(pool.map(fetch, rows))
if not results or not all(results):
    sys.exit("Some references need manual review.")
