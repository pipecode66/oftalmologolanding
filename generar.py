"""Empaqueta src/plantilla.html y sus recursos en un HTML portátil. Python 3."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
FONTS = ROOT / "assets" / "fonts"


def read(path):
    return path.read_text(encoding="utf-8-sig")


def embed(path):
    mime = {".webp": "image/webp", ".png": "image/png",
            ".svg": "image/svg+xml", ".woff2": "font/woff2"}[path.suffix]
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def style(match):
    path = SOURCE / match[1]
    css = re.sub(r'url\("([^"]+)"\)', lambda m: 'url("' + embed(path.parent / m[1]) + '")', read(path))
    return f"<style>\n{css}\n</style>"


def build():
    html = read(SOURCE / "plantilla.html")
    html = re.sub(r'<link href="([^"]+)" rel="stylesheet"/>', style, html)
    html = re.sub(r'(src|href)="(\.\./assets/[^"]+)"',
                  lambda m: m[1] + '="' + embed(SOURCE / m[2]) + '"', html)
    html = html.replace('<script src="demo.js"></script>', '<script>\n' + read(SOURCE / "demo.js") + '\n</script>')
    licenses = sorted(FONTS.glob("*.txt")) + [SOURCE / "tailwind-LICENSE.txt"]
    notices = "\n\n".join(p.name + "\n" + read(p) for p in licenses)
    html = html.replace("</head>", "<!--\n" + notices.replace("-->", "-- >") + "\n-->\n</head>")
    assert "../assets/" not in html and "<script src=" not in html
    destination = ROOT / "index.html"
    # Conserva el mismo HTML portátil en Windows, macOS y Linux.
    destination.write_bytes(html.replace("\n", "\r\n").encode("utf-8"))
    print(destination, f"({destination.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()

