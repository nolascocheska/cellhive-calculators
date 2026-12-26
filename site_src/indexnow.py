"""Tell IndexNow search engines (Bing, Yandex, Seznam, Naver…) about every URL in the sitemap.

python3 site_src/indexnow.py
"""
import json
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "config.json").read_text())
KEY = CFG["indexnow_key"]
BASE = CFG["base_url"].rstrip("/")
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}loc"
urls = [el.text for el in ET.parse(ROOT / "site" / "sitemap.xml").getroot().iter(NS)]
body = json.dumps({"host": urllib.parse.urlparse(BASE).netloc, "key": KEY, "keyLocation": f"{BASE}/{KEY}.txt", "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, method="POST",
                             headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        print(f"IndexNow: HTTP {r.status} for {len(urls)} URLs (200/202 = accepted)")
except urllib.error.HTTPError as e:
    print(f"IndexNow: HTTP {e.code} {e.reason}")
    raise SystemExit(1)
