"""Check local links and, optionally, deployed files with Python 3."""
from argparse import ArgumentParser
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1] / "docs"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if "id" in data:
            if data["id"] in self.ids:
                raise ValueError(f"Duplicate ID {data['id']}")
            self.ids.add(data["id"])
        for key in ("href", "src"):
            if key in data:
                self.links.append(data[key])


def check(base):
    pages = {path.name: Page(path) for path in ROOT.glob("*.html")}
    required = {"index.html", "modules.html", "tests.html", "references.html"}
    files = set(required)
    for name, page in pages.items():
        if not required.issubset(page.links):
            raise ValueError(f"{name}: incomplete navigation")
        for link in page.links:
            url = urlsplit(link)
            if url.scheme == "https":
                continue
            target = url.path or name
            if url.netloc or url.scheme or not (ROOT / target).is_file():
                raise ValueError(f"{name}: invalid path {link}")
            if url.fragment and url.fragment not in pages[target].ids:
                raise ValueError(f"{name}: missing anchor {link}")
            files.add(target)
    if base:
        for name in sorted(files):
            with urlopen(urljoin(base.rstrip("/") + "/", name), timeout=20) as response:
                if response.read() != (ROOT / name).read_bytes():
                    raise ValueError(f"Deployment differs: {name}")
    print(f"Checked {len(pages)} pages and {len(files)} local files.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", help="Compare files with the deployed Pages URL")
    check(parser.parse_args().base)
