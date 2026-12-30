#!/usr/bin/env python3
"""Change the address of this website in every file that contains it.

    python3 tools/set-address.py https://pentrix.example.org

The address stands in the page heads, the sitemap, robots.txt, security.txt and the 404 page.
Search engines need the right one, so run this once when the website gets its own domain.
"""
import pathlib, sys
from urllib.parse import urlparse

root = pathlib.Path(__file__).resolve().parent.parent
files = [*root.glob("*.html"), *root.glob("*/index.html"), root / "robots.txt", root / "sitemap.xml", root / ".well-known/security.txt"]
old = next(l for l in (root / "robots.txt").read_text().splitlines() if l.startswith("Sitemap: "))[9:].removesuffix("/sitemap.xml")
if len(sys.argv) != 2 or urlparse(sys.argv[1]).scheme != "https" or not urlparse(sys.argv[1]).netloc:
    sys.exit(f"Address now: {old}\nUse: python3 tools/set-address.py https://your-domain")
new = sys.argv[1].rstrip("/")
if new == old:
    sys.exit("This is already the address.")
base_old, base_new = urlparse(old).path + "/", urlparse(new).path + "/"
for f in files:
    text = f.read_text(encoding="utf-8")
    changed = text.replace(old, new)
    if f.name == "404.html":  # its links must work from every folder, so they begin with the base path
        for a in ("href", "src"):
            changed = changed.replace(f'{a}="{base_old}', f'{a}="{base_new}')
    if changed != text:
        f.write_text(changed, encoding="utf-8")
        print("changed", f.relative_to(root))
print("The address is now", new)
