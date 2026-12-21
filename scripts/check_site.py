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
        self.modules = {}
        self.active = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "section" and "module" in data.get("class", "").split():
            self.active = data["id"]
            self.modules[self.active] = {"labels": set(), "links": set()}
        if self.active and tag == "a":
            self.modules[self.active]["links"].add(data["href"])
        if "id" in data:
            if data["id"] in self.ids:
                raise ValueError(f"Duplicate ID {data['id']}")
            self.ids.add(data["id"])
        for key in ("href", "src"):
            if key in data:
                self.links.append(data[key])


    def handle_data(self, data):
        if self.active:
            self.modules[self.active]["labels"].add(data.strip())

    def handle_endtag(self, tag):
        if tag == "section":
            self.active = None


def check(base):
    pages = {path.name: Page(path) for path in ROOT.glob("*.html")}
    required = {"index.html", "modules.html", "rhea.html", "tests.html", "references.html"}
    linked = set()
    labels = {"學習目標", "閱讀順序", "實作練習", "觀察重點", "下一步"}
    for track, other in (("modules.html", "rhea.html"), ("rhea.html", "modules.html")):
        modules = pages[track].modules
        if set(modules) != {f"m{i}" for i in range(1, 7)}:
            raise ValueError(f"{track}: expected M1 through M6")
        for name, module in modules.items():
            if not labels.issubset(module["labels"]) or not any(
                link.startswith("https://") for link in module["links"]
            ):
                raise ValueError(f"{track}#{name}: incomplete syllabus")
            if f"{other}#{name}" not in module["links"] or f"{track}#{name}" not in pages["index.html"].links:
                raise ValueError(f"{track}#{name}: missing path link")
            linked.update(module["links"])
    sources = {link for link in pages["references.html"].links
               if link.startswith("https://") and link.rstrip("/") !=
               "https://github.com/gradinnovate-capstone/116-project"}
    if sources - linked:
        raise ValueError(f"Unassigned readings: {sources - linked}")
    files = set(required)
    for name, page in pages.items():
        if any(term in (ROOT / name).read_text(encoding="utf-8") for term in ("驗收", "交付", "交接清單")):
            raise ValueError(f"{name}: use learning-oriented guidance")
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
