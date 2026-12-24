#!/usr/bin/env python3
"""Verify that the actual GitHub Pages deployment serves games, not just its source files."""
import json
import os
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from urllib.parse import urljoin

base = os.environ["SITE_URL"].rstrip("/") + "/"
paths = [
    "index.html",
    "class-slides.html",
    *[f"files/class-slides/U0{n}_Student_Slides.pdf" for n in range(10)],
    *[f"files/class-slides/U0{n}.jpg" for n in range(10)],
    "study.html",
    "study-guide.css?v=1",
    "files/study/AK_Spanish_Student_Review_00-09.pdf",
    *[f"files/study/U0{n}_Review.pdf" for n in range(10)],
    "class-ui.css",
    "classroom.css",
    "study.js?v=2",
    "santiago.svg",
    "files/ui/akito.png",
    "files/ui/DM400.woff",
    "homework/units-0-2/index.html",
    "homework/units-0-2/review-booklet.html",
    "homework/units-0-2/notebook-instructions.html",
    "weekly-board.json",
    "verb-invaders.html",
    "vocabulary.html?cards=1",
    "dictionary/data/manifest.json",
    "practice.html",
    "arcade.html",
    "arcade.css",
    "language-lab.html",
    "language-lab.css",
    "language-lab.js",
    "language-lab-core.js",
    "language-lab-content.js",
    "language-lab-dictionary.json",
    "language-lab-license.md",
    "freedict-gpl-2.0.txt",
    "arcade-rules.js",
    "games.html",
    "games.css",
    "games.js",
    "freeplay.html",
    "freeplay.js",
    "freeplay-bank.js",
    "freeplay-advanced.js",
    "freeplay.css",
    "arcade-class-highscores.json",
    "arcade-progress.js",
    "arcade-leaderboard.js",
    "games.html?unit=2&game=error",
    "games.html?unit=0&game=scramble",
    "games.html?unit=1&game=memory",
    "games.html?unit=3&game=search",
    "games.html?unit=4&game=crossword",
    "games.html?unit=5&game=fill",
    "games.html?unit=6&game=sentence",
    "games.html?unit=7&game=match",
    "games.html?unit=8&game=search",
    "games.html?unit=9&game=verbs",
]

for path in paths:
    url = urljoin(base, path)
    last_error = None
    for attempt in range(6):
        try:
            with urlopen(Request(url, headers={"User-Agent": "AkSpanishclass-live-check/1.0"}), timeout=20) as response:
                data = response.read(512000 if path in {"study.html", "class-slides.html"} else 24000)
                if response.status != 200:
                    raise RuntimeError(f"HTTP {response.status}: {url}")
                if len(data) < 50:
                    raise RuntimeError(f"Suspiciously short response: {url}")
                if path == "index.html" and (b"study.html" not in data or b"santiago.svg" not in data):
                    raise RuntimeError("Homepage has not updated")
                if path == "class-slides.html":
                    if not all(f'U0{n}_Student_Slides.pdf'.encode() in data for n in range(10)):
                        raise RuntimeError("Missing student slides on Class Slides")
                if path.startswith("files/class-slides/"):
                    if path.endswith(".pdf") and not data.startswith(b"%PDF-"):
                        raise RuntimeError(f"Wrong class slide PDF: {path}")
                    if path.endswith(".jpg") and not data.startswith(b"\xff\xd8"):
                        raise RuntimeError(f"Wrong class slide cover: {path}")
                if path == "study.html":
                    # The lesson picker and cards render in the browser from the unit data.
                    markers = (b'id="topic"', b'id="sheet"', b'id="activities"', b'Catch up',
                               b'Review', b'Get ahead', b'study.js?v=2', b'study-guide.css?v=1')
                    if not all(marker in data for marker in markers):
                        raise RuntimeError("Study navigation or resources missing")
                    block = data.partition(b'<script type="application/json" id="lesson-data">')[2]
                    try:
                        units = json.loads(block.partition(b'</script>')[0])
                        complete = (len(units) == 10 and all(
                            unit["n"] == i and unit["lessons"] and unit["cards"]
                            and unit["read"] and unit["rq"]["choices"]
                            and all(lesson["quiz"]["choices"] for lesson in unit["lessons"])
                            for i, unit in enumerate(units)))
                    except (ValueError, TypeError, KeyError) as error:
                        raise RuntimeError("Study data missing or invalid") from error
                    if not complete:
                        raise RuntimeError("Incomplete Study units")
                if path.startswith("study.js") and not all(name in data for name in (
                        b'function notes(', b'function flashcards(', b'function reading(', b'function grade(')):
                    raise RuntimeError("Missing interactive Study activities")
                if path.startswith("study-guide.css") and b"#activities" not in data:
                    raise RuntimeError("Study activity styles missing")
                if path.startswith("files/study/") and not data.startswith(b"%PDF-"):
                    raise RuntimeError(f"Wrong file served for study PDF: {path}")
                if path == "language-lab.html" and b'panel-pronounce' not in data:
                    raise RuntimeError("Language Lab interface was not published")
                if path == "language-lab-dictionary.json" and b'"headwords":4502' not in data:
                    raise RuntimeError("Incorrect or missing FreeDict dataset")
                if path == "language-lab-core.js" and b'buildIndex' not in data:
                    raise RuntimeError("Dictionary search engine is missing")
                if path == "freedict-gpl-2.0.txt" and b'GNU GENERAL PUBLIC LICENSE' not in data:
                    raise RuntimeError("FreeDict license was not published")
                if path == "arcade.html" and b'arcade-rules-button' not in data:
                    raise RuntimeError("Missing arcade rules widget on live page")
                if path == "arcade.html" and b"arcade-cards" not in data:
                    raise RuntimeError("Wrong page served for arcade.html")
                if path == "games.js" and b"const DATA" not in data:
                    raise RuntimeError("Wrong asset served for games.js")
                if path.startswith("games.html") and b"game-area" not in data:
                    raise RuntimeError("Wrong page served for game route")
                if path == "freeplay.html" and b"freeplay-initials-entry" not in data:
                    raise RuntimeError("Wrong page served for Free Play")
                if path == "freeplay-advanced.js" and b"ArcadeAdvancedBank" not in data:
                    raise RuntimeError("Wrong advanced grammar bank served")
                if path == "arcade-class-highscores.json" and b'"scores"' not in data:
                    raise RuntimeError("Wrong class board data served")
                if path == "freeplay.js" and b"function showInitials" not in data:
                    raise RuntimeError("Free Play script missing score entry")
            last_error = None
            break
        except (HTTPError, URLError, TimeoutError, RuntimeError) as error:
            last_error = error
            if attempt < 5:
                time.sleep(4)
    if last_error:
        raise AssertionError(f"Live-site check failed for {url}: {last_error}")
    print("PASS:", url)
print(f"PASS: {len(paths)} live GitHub Pages URLs respond with their expected files.")
