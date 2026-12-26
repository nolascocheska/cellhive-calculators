"""Build the static Cellhive Calculators site into ../site (no dependencies besides Python 3 and Node for the worked examples).

python3 site_src/build.py
"""
import datetime as dt
import html
import json
import subprocess
from pathlib import Path

from pages import PAGES

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CFG = json.loads((ROOT / "config.json").read_text())
BASE = CFG["base_url"].rstrip("/")
TODAY = dt.date.today().isoformat()

MARK = ('<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 89.8,27 89.8,73 50,96 10.2,73 10.2,27" fill="#F5B52E" stroke="#F5B52E" stroke-width="6" stroke-linejoin="round"/>'
        '<rect x="28" y="28" width="19.5" height="19.5" rx="3.5" fill="#fff"/><rect x="52.5" y="28" width="19.5" height="19.5" rx="3.5" fill="#fff"/>'
        '<rect x="28" y="52.5" width="19.5" height="19.5" rx="3.5" fill="#fff"/><rect x="52.5" y="52.5" width="19.5" height="19.5" rx="3.5" fill="#1F2A37"/></svg>')

CSS = """
:root{--ink:#1F2A37;--honey:#F5B52E;--honey-deep:#B7790A;--cream:#FFFBF0;--muted:#5B6472;--line:#E5E7EB;--green:#1E8E5A}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Avenir Next','Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:var(--ink);background:#fff;line-height:1.55}
a{color:var(--ink)}a:hover{color:var(--honey-deep)}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header.site{border-bottom:1px solid var(--line);background:#fff}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:700;font-size:20px;letter-spacing:-.3px}
.brand .mark{width:30px;height:30px}.brand b{color:var(--honey-deep);font-weight:700}
.hdr-right{display:flex;align-items:center;gap:14px;font-size:14px}
select#currency{font:inherit;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:#fff}
.crumbs{font-size:13px;color:var(--muted);margin:18px 0 4px}.crumbs a{color:var(--muted)}
h1{font-size:clamp(28px,4.4vw,42px);line-height:1.1;letter-spacing:-.8px;margin:6px 0 10px}
.lede{font-size:18px;color:#374151;max-width:760px;margin:0 0 22px}
section.calc{display:grid;grid-template-columns:1.25fr 1fr;gap:22px;background:var(--cream);border:1px solid #F3E3B5;border-radius:16px;padding:22px;margin-bottom:26px}
.fields{display:grid;grid-template-columns:1fr 1fr;gap:12px 14px}
.field label{display:block;font-size:13px;font-weight:600;margin-bottom:4px}
.field .in{display:flex;align-items:center;background:#fff;border:1px solid #E7D9AE;border-radius:9px;overflow:hidden}
.field .in:focus-within{border-color:var(--honey);box-shadow:0 0 0 3px rgba(245,181,46,.25)}
.field input{flex:1;min-width:0;border:0;padding:9px 10px;font:inherit;font-size:16px;background:transparent;color:var(--ink)}
.field input:focus{outline:none}
.field .pre,.field .suf{color:var(--muted);font-size:14px;padding:0 8px}
.field .hint{font-size:12px;color:var(--muted);margin-top:3px}
.results{background:#fff;border-radius:12px;padding:18px;border:1px solid var(--line);align-self:start}
.results .big{background:var(--ink);color:#fff;border-radius:10px;padding:14px 16px;margin-bottom:12px}
.results .big .k{font-size:13px;color:#F8D88A;font-weight:600}.results .big .v{font-size:34px;font-weight:800;letter-spacing:-.5px}
.results dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:8px 12px;font-size:15px}
.results dt{color:#374151}.results dd{margin:0;font-weight:700;text-align:right}
.reset{display:inline-block;margin-top:12px;font-size:13px;color:var(--muted)}
.cta{display:flex;gap:18px;align-items:center;background:var(--ink);color:#fff;border-radius:16px;padding:20px 22px;margin:8px 0 30px}
.cta .mark{width:52px;height:52px;flex:0 0 52px}.cta p{margin:0 0 6px;font-size:16px}.cta strong{color:var(--honey)}
.btn{display:inline-block;background:var(--honey);color:var(--ink);font-weight:700;text-decoration:none;padding:10px 18px;border-radius:999px;white-space:nowrap}
.btn:hover{color:var(--ink);filter:brightness(1.05)}
article h2,.faq h2,.related h2{font-size:24px;letter-spacing:-.3px;margin:30px 0 10px}
article p,article li{font-size:16.5px;color:#273142}
.example{background:#F8FAFC;border-left:4px solid var(--honey);padding:12px 16px;border-radius:6px}
.faq details{border-bottom:1px solid var(--line);padding:12px 0}.faq summary{font-weight:700;cursor:pointer;font-size:16.5px}
.faq p{margin:8px 0 0;color:#273142}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.card{display:block;text-decoration:none;border:1px solid var(--line);border-radius:14px;padding:16px;background:#fff}
.card:hover{border-color:var(--honey);box-shadow:0 6px 18px rgba(31,42,55,.08)}
.card .t{font-weight:700;font-size:17px}.card .d{font-size:14px;color:var(--muted);margin-top:4px}
.hero{background:var(--cream);border-bottom:1px solid #F3E3B5;padding:46px 0 34px}
.hero h1{font-size:clamp(32px,5vw,52px)}
.group{font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--honey-deep);margin:28px 0 10px}
footer.site{border-top:1px solid var(--line);margin-top:40px;padding:24px 0 40px;font-size:13px;color:var(--muted)}
footer.site a{color:var(--muted)}
.note{font-size:13px;color:var(--muted)}
@media (max-width:760px){section.calc{grid-template-columns:1fr}.results{order:-1;position:sticky;top:0;z-index:2;box-shadow:0 6px 16px rgba(31,42,55,.12)}.results dl{display:none}.results .reset{display:none}.fields{grid-template-columns:1fr 1fr}.cta{flex-direction:column;align-items:flex-start}}
@media (max-width:420px){.fields{grid-template-columns:1fr}}
"""


def fmt(v, kind, cur="$"):
    if v is None or isinstance(v, str) or v != v or v in (float("inf"), float("-inf")):
        return "—"
    neg = "-" if v < 0 else ""
    a = abs(v)
    if kind == "money":
        return f"{neg}{cur}{a:,.2f}"
    if kind == "money0":
        return f"{neg}{cur}{round(a):,}"
    if kind == "money3":
        return f"{neg}{cur}{a:.3f}"
    if kind == "pct":
        return f"{v * 100:.1f}%"
    if kind == "pct0":
        return f"{round(v * 100)}%"
    if kind == "num0":
        return f"{round(v):,}"
    if kind == "num1":
        return f"{v:.1f}"
    return str(v)


def input_text(inp):
    _id, label, default, step, pre, suf, hint = inp
    if pre == "$":
        return fmt(float(default), "money" if float(default) < 1000 else "money0")
    if suf == "%":
        return f"{default:g}%"
    return f"{default:g}"


def compute_defaults():
    jobs = [{"calc": p["calc"], "inputs": {i[0]: i[2] for i in p["inputs"]}} for p in PAGES]
    js = ("const c=require(process.argv[1]);const jobs=JSON.parse(process.argv[2]);"
          "console.log(JSON.stringify(jobs.map(j=>{const r=c.compute(j.calc,j.inputs);for(const k in r){if(!isFinite(r[k]))r[k]=null;}return r;})))")
    out = subprocess.run(["node", "-e", js, str(SITE / "assets" / "calcs.js"), json.dumps(jobs)], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


LIVE = bool(CFG.get("etsy_live"))
BASE_PATH = (__import__("urllib.parse").parse.urlparse(BASE).path or "").rstrip("/")


def shop_url(r):
    return CFG["etsy_shop_url"] if LIVE else f"{r}spreadsheets/"


def tracker_url(niche, r="../"):
    if LIVE:
        return CFG.get("tracker_links", {}).get(niche) or CFG["etsy_shop_url"]
    return f"{r}spreadsheets/#{niche}"


def head(title, desc, path, extra=""):
    url = f"{BASE}{path}"
    return f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="{rel(path)}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{rel(path)}assets/style.css">
{extra}
</head><body>
<header class="site"><div class="wrap"><a class="brand" href="{rel(path)}">{MARK}<span>cell<b>hive</b> <span style="font-weight:500;color:#5B6472">calculators</span></span></a>
<div class="hdr-right"><label for="currency" class="note">Currency</label><select id="currency" aria-label="Currency symbol"><option>$</option><option>£</option><option>€</option><option>₱</option><option>₹</option><option value="R">R</option><option value="kr">kr</option></select></div></div></header>
"""


def rel(path):
    depth = path.strip("/").count("/") + 1 if path.strip("/") else 0
    return "../" * depth


def foot(path):
    r = rel(path)
    return f"""<footer class="site"><div class="wrap">
<p><a href="{r}">All calculators</a> · <a href="{r}spreadsheets/">Spreadsheets</a> · <a href="{r}about/">About</a> · <a href="{r}privacy/">Privacy</a></p>
<p>These calculators give estimates to help you plan. They aren't tax, legal or financial advice. Fees and tax rates change; check the current rates for your platform and country.</p>
<p>© {dt.date.today().year} Cellhive</p></div></footer>
<script src="{r}assets/calcs.js"></script><script src="{r}assets/app.js"></script>
</body></html>"""


def calc_page(p, res):
    path = f"/{p['slug']}/"
    fields = []
    for _id, label, default, step, pre, suf, hint in p["inputs"]:
        pre_html = f'<span class="pre cur">{html.escape(pre)}</span>' if pre == "$" else (f'<span class="pre">{html.escape(pre)}</span>' if pre else "")
        suf_html = f'<span class="suf">{html.escape(suf)}</span>' if suf else ""
        hint_html = f'<div class="hint">{html.escape(hint)}</div>' if hint else ""
        fields.append(f'<div class="field"><label for="{_id}">{html.escape(label)}</label><div class="in">{pre_html}'
                      f'<input id="{_id}" name="{_id}" type="number" inputmode="decimal" step="{step}" value="{default:g}" data-default="{default:g}">{suf_html}</div>{hint_html}</div>')
    big = next(o for o in p["outputs"] if o[3])
    rows = "".join(f'<dt>{html.escape(lbl)}</dt><dd data-out="{oid}" data-fmt="{kind}">{fmt(res.get(oid), kind)}</dd>' for oid, lbl, kind, hi in p["outputs"] if not hi)
    results = (f'<div class="results" aria-live="polite"><div class="big"><div class="k">{html.escape(big[1])}</div><div class="v" data-out="{big[0]}" data-fmt="{big[2]}">{fmt(res.get(big[0]), big[2])}</div></div>'
               f'<dl>{rows}</dl><a href="#" class="reset" data-reset>Reset to example values</a></div>')
    vals = {i[0]: input_text(i) for i in p["inputs"]}
    vals.update({oid: fmt(res.get(oid), kind) for oid, _, kind, _ in p["outputs"]})
    example = html.escape(p["example"].format(**vals))
    how = "".join(f"<p>{html.escape(x)}</p>" for x in p["how"])
    tips = "".join(f"<li>{html.escape(x)}</li>" for x in p["tips"])
    faq = "".join(f"<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>" for q, a in p["faq"])
    by_slug = {x["slug"]: x for x in PAGES}
    related = "".join(f'<a class="card" href="../{s}/"><div class="t">{html.escape(by_slug[s]["h1"])}</div><div class="d">{html.escape(by_slug[s]["description"][:90])}…</div></a>' for s in p["related"])
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Calculators", "item": BASE + "/"},
                                                         {"@type": "ListItem", "position": 2, "name": p["h1"], "item": BASE + path}]},
        {"@type": "WebApplication", "name": p["h1"], "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "url": BASE + path,
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}]}
    extra = f'<script type="application/ld+json">{json.dumps(ld)}</script>'
    body = f"""<main class="wrap">
<nav class="crumbs"><a href="../">Calculators</a> › {html.escape(p['group'])}</nav>
<h1>{html.escape(p['h1'])}</h1>
<p class="lede">{html.escape(p['intro'])}</p>
<section class="calc" data-calc="{p['calc']}"><div class="fields">{''.join(fields)}</div>{results}</section>
<aside class="cta">{MARK}<div><p><strong>Do this every month, automatically.</strong> {html.escape(p['cta'])} Works in Excel and Google Sheets.</p>
<a class="btn" href="{html.escape(tracker_url(p['niche']))}" rel="noopener">{"See the spreadsheet on Etsy" if LIVE else "See the matching spreadsheet"} →</a></div></aside>
<article>
<h2>How this calculator works</h2>{how}
<h2>Example</h2><p class="example">{example}</p>
<h2>Tips</h2><ul>{tips}</ul>
</article>
<section class="faq"><h2>Frequently asked questions</h2>{faq}</section>
<section class="related"><h2>Related calculators</h2><div class="grid">{related}</div></section>
</main>"""
    out = SITE / p["slug"]
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(head(p["title"], p["description"], path, extra) + body + foot(path))


def home():
    path = "/"
    groups = {}
    for p in PAGES:
        groups.setdefault(p["group"], []).append(p)
    blocks = "".join(f'<div class="group">{html.escape(g)}</div><div class="grid">' +
                     "".join(f'<a class="card" href="{p["slug"]}/"><div class="t">{html.escape(p["h1"])}</div><div class="d">{html.escape(p["description"][:110])}…</div></a>' for p in ps) +
                     "</div>" for g, ps in groups.items())
    body = f"""<section class="hero"><div class="wrap">
<h1>Free pricing &amp; profit calculators for small businesses</h1>
<p class="lede">Know what to charge and what you really keep. Simple, private calculators for cleaners, bakers, makers, resellers, drivers, pet sitters, stylists, photographers and freelancers. Nothing to sign up for, and your numbers stay in your browser.</p>
</div></section>
<main class="wrap">{blocks}
<aside class="cta" style="margin-top:34px">{MARK}<div><p><strong>Want your numbers tracked all year?</strong> Cellhive bookkeeping spreadsheets log income, expenses, clients, mileage and taxes for your kind of business, in Excel or Google Sheets.</p>
<a class="btn" href="{html.escape(shop_url(""))}" rel="noopener">{"Browse the spreadsheets on Etsy" if LIVE else "Browse the spreadsheets"} →</a></div></aside></main>"""
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": CFG["site_name"], "url": BASE + "/"}
    (SITE / "index.html").write_text(head(f"{CFG['site_name']}: Free Pricing & Profit Calculators for Small Businesses",
                                          "Free calculators for small business owners: Etsy fees, cleaning prices, cake pricing, dog walking rates, reseller profit, freelance rates, rideshare earnings and more.",
                                          path, f'<script type="application/ld+json">{json.dumps(ld)}</script>') + body + foot(path))


def simple(slug, title, desc, inner):
    path = f"/{slug}/"
    out = SITE / slug
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(head(title, desc, path) + f'<main class="wrap" style="max-width:760px"><h1>{html.escape(title.split(" | ")[0])}</h1>{inner}</main>' + foot(path))


TRACKERS = [
    ("small-business", "Small Business Bookkeeping Tracker", "Income, expenses, customers, pricing, mileage and taxes for any small business."),
    ("etsy-seller", "Etsy & Handmade Shop Tracker", "Sales, fees, materials and a product price calculator with Etsy fees built in."),
    ("reseller", "Reseller Inventory & Profit Tracker", "Every flip from purchase to sale: profit, ROI and days to sell."),
    ("cleaning-business", "Cleaning Business Tracker", "Clients, jobs, supplies, a cleaning price calculator and taxes."),
    ("beauty-pro", "Hair Stylist & Beauty Pro Tracker", "Clients, services, tips, booth rent and a service price calculator."),
    ("photographer", "Photography Business Tracker", "Sessions, clients, gear and a session price calculator."),
    ("freelancer", "Freelancer Time & Bookkeeping Tracker", "Hours, invoices, clients and your real hourly rate."),
    ("driver", "Rideshare & Delivery Driver Tracker", "Shifts, earnings per hour and per mile on each app, miles and deductions."),
    ("pet-care", "Pet Sitting & Dog Walking Tracker", "Clients, visits, tips, miles and a rate calculator."),
    ("home-bakery", "Home Bakery Tracker", "Orders, ingredients and a cake and cookie price calculator."),
]


def spreadsheets_page():
    cards = []
    for key, name, hook in TRACKERS:
        img = f"../assets/img/{key}.jpg"
        link = (CFG.get("tracker_links", {}).get(key) or CFG["etsy_shop_url"]) if LIVE else None
        btn = f'<a class="btn" href="{html.escape(link)}" rel="noopener">See it on Etsy →</a>' if link else '<span class="note">Coming soon to Etsy</span>'
        cards.append(f'<div class="card" id="{key}" style="padding:0;overflow:hidden"><img src="{img}" alt="{html.escape(name)} preview" loading="lazy" style="width:100%;display:block;border-bottom:1px solid #E5E7EB">'
                     f'<div style="padding:14px 16px"><div class="t">{html.escape(name)}</div><div class="d">{html.escape(hook)}</div><div style="margin-top:10px">{btn}</div></div></div>')
    inner = ('<p class="lede">Bookkeeping spreadsheets for Excel and Google Sheets, one for each kind of small business. Type in what you earn and spend; '
             'the dashboard, profit &amp; loss and tax summary update by themselves. Each comes with a blank file, a filled example and a step-by-step guide.</p>'
             f'<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">{"".join(cards)}</div>')
    path = "/spreadsheets/"
    out = SITE / "spreadsheets"
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(head("Cellhive Bookkeeping Spreadsheets for Small Businesses", "Bookkeeping spreadsheets for Excel and Google Sheets, made for cleaners, makers, resellers, stylists, photographers, freelancers, drivers, pet sitters and bakers.", path)
                                    + f'<main class="wrap"><nav class="crumbs"><a href="../">Calculators</a> › Spreadsheets</nav><h1>Cellhive bookkeeping spreadsheets</h1>{inner}</main>' + foot(path))


def build():
    SITE.mkdir(exist_ok=True)
    (SITE / "assets").mkdir(exist_ok=True)
    (SITE / "assets" / "style.css").write_text(CSS)
    (SITE / "favicon.svg").write_text(MARK.replace('class="mark" ', 'xmlns="http://www.w3.org/2000/svg" '))
    results = compute_defaults()
    for p, r in zip(PAGES, results):
        calc_page(p, r)
    home()
    simple("about", "About Cellhive Calculators", "Who makes these free small business calculators and why.",
           "<p>Cellhive makes bookkeeping spreadsheets for small business owners: cleaners, bakers, makers, resellers, drivers, pet sitters, stylists, photographers and freelancers.</p>"
           "<p>These calculators are free. They answer the questions we hear most, like <em>what should I charge?</em> and <em>what do I really keep?</em> Every formula is shown on its page and tested with worked examples.</p>"
           f'<p>If you want the same math done every month for your whole business, see the <a href="{html.escape(shop_url("../"))}">Cellhive spreadsheets</a>.</p>')
    simple("privacy", "Privacy", "How Cellhive Calculators handles your data.",
           "<p>The calculators run entirely in your browser. The numbers you type are saved only in your own browser (local storage) so they're still there next time. They're never sent to us.</p>"
           "<p>This site doesn't use cookies, accounts or tracking scripts. If that ever changes (for example, privacy-friendly analytics or ads), this page will be updated first.</p>"
           "<p>Links to Etsy take you to Etsy, whose own privacy policy applies there.</p>")
    nf = head("Page not found", "Page not found", "/") + '<main class="wrap"><h1>Page not found</h1><p><a href="/">See all calculators</a></p></main>' + foot("/")
    bp = BASE_PATH
    for x, y in (('href="assets/', f'href="{bp}/assets/'), ('src="assets/', f'src="{bp}/assets/'), ('href="favicon.svg"', f'href="{bp}/favicon.svg"'),
                 ('href=""', f'href="{bp}/"'), ('href="/"', f'href="{bp}/"'), ('href="about/"', f'href="{bp}/about/"'),
                 ('href="privacy/"', f'href="{bp}/privacy/"'), ('href="spreadsheets/"', f'href="{bp}/spreadsheets/"')):
        nf = nf.replace(x, y)
    (SITE / "404.html").write_text(nf)
    spreadsheets_page()
    (SITE / ".nojekyll").write_text("")
    if CFG.get("indexnow_key"):
        (SITE / f"{CFG['indexnow_key']}.txt").write_text(CFG["indexnow_key"])
    urls = ["/"] + [f"/{p['slug']}/" for p in PAGES] + ["/spreadsheets/", "/about/", "/privacy/"]
    (SITE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
                                      "".join(f"  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n" for u in urls) + "</urlset>\n")
    (SITE / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    print(f"built {len(PAGES)} calculators + home/about/privacy/404 into {SITE}")


if __name__ == "__main__":
    build()
