#!/usr/bin/env python3
"""Validate the studio portfolio's interactive markup and local references."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
HTML_PATH = ROOT / "index.html"
JS_PATH = ROOT / "assets/js/site.js"
CSS_PATH = ROOT / "assets/css/site.css"
html = HTML_PATH.read_text(encoding="utf-8")
css = CSS_PATH.read_text(encoding="utf-8")
js = JS_PATH.read_text(encoding="utf-8")

class PortfolioParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.fragments = []
        self.local_assets = []
        self.images_without_alt = []
        self.project_cards = []
        self.filter_values = []
        self.count_values = []
        self.project_buttons = []
        self.terminal_buttons = []
        self.lens_buttons = []
        self._card_stack = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "a" and attrs.get("href", "").startswith("#"):
            self.fragments.append(attrs["href"][1:])
        for attr in ("src", "href"):
            value = attrs.get(attr, "")
            if value and not value.startswith(("#", "https://", "http://", "mailto:", "tel:", "data:")):
                self.local_assets.append(value.split("?", 1)[0])
        if tag == "img" and "alt" not in attrs:
            self.images_without_alt.append(attrs)
        if tag == "article" and "project-card" in attrs.get("class", "").split():
            self.project_cards.append({
                "category": attrs.get("data-category"),
                "key": attrs.get("data-project-card"),
                "has_detail": False,
            })
            self._card_stack.append(len(self.project_cards) - 1)
        if tag == "button":
            if "data-filter" in attrs:
                self.filter_values.append(attrs["data-filter"])
            if "data-project" in attrs:
                self.project_buttons.append(attrs["data-project"])
                if self._card_stack:
                    self.project_cards[self._card_stack[-1]]["has_detail"] = True
            if "data-terminal-command" in attrs:
                self.terminal_buttons.append(attrs["data-terminal-command"])
            if "data-lens" in attrs:
                self.lens_buttons.append(attrs["data-lens"])

    def handle_endtag(self, tag):
        if tag == "article" and self._card_stack:
            self._card_stack.pop()

parser = PortfolioParser()
parser.feed(html)

def require(condition, message):
    if not condition:
        raise SystemExit("FAIL: " + message)

require(parser.ids, "no element IDs were found")
require(len(parser.ids) == len(set(parser.ids)), "duplicate element IDs found")
require(not parser.images_without_alt, f"images missing alt attributes: {parser.images_without_alt}")
missing_fragments = sorted(set(parser.fragments) - set(parser.ids))
require(not missing_fragments, f"broken in-page anchors: {missing_fragments}")

missing_assets = []
for item in parser.local_assets:
    target = (ROOT / item.lstrip("/")).resolve()
    if not target.exists():
        missing_assets.append(item)
require(not missing_assets, f"missing local assets: {missing_assets}")

cards = parser.project_cards
require(len(cards) == 11, f"expected 11 project cards, found {len(cards)}")
require(all(card["key"] for card in cards), "a project card has no stable project key")
require(all(card["has_detail"] for card in cards), "a project card has no working detail trigger")
card_keys = [card["key"] for card in cards]
require(len(card_keys) == len(set(card_keys)), "duplicate project card keys")
require(set(card_keys) == set(parser.project_buttons), "project detail buttons do not match the project cards")

expected_categories = {"security", "infrastructure", "software", "research"}
actual_categories = {card["category"] for card in cards}
require(actual_categories == expected_categories, f"unexpected project categories: {actual_categories}")
require(set(parser.filter_values) == expected_categories | {"all"}, "filter controls do not cover every category")

for category, count in Counter(card["category"] for card in cards).items():
    marker = f'data-count-for="{category}">{count}</span>'
    require(marker in html, f"static project count for {category} should be {count}")
require('data-count-for="all">11</span>' in html, "All work count must match all project cards")

expected_commands = {"uname -s", "cat /etc/os-release", "ls ~/projects", "man 7 linux"}
require(set(parser.terminal_buttons) == expected_commands, "Linux terminal command controls are incomplete")
for command in expected_commands:
    require(f'"{command}":' in js, f"Linux terminal command has no output mapping: {command}")
require(set(parser.lens_buttons) == {"security", "infrastructure", "software", "research"}, "studio focus controls are incomplete")

for element_id in (
    "project-dialog", "project-dialog-title", "project-dialog-summary",
    "project-dialog-state", "project-dialog-focus", "project-dialog-evidence",
    "project-dialog-boundaries", "project-dialog-primary", "project-dialog-secondary",
    "terminal-command", "terminal-output",
):
    require(f'id="{element_id}"' in html, f"missing required interactive element: {element_id}")

for key in card_keys:
    require(re.search(rf'(?m)^\s*(?:"{re.escape(key)}"|{re.escape(key)})\s*:\s*\{{', js), f"project brief missing from interaction controller: {key}")

require("founder-monogram" not in html, "old founder monogram is still present")
require("linux-console" in html, "Linux founder panel is missing")
require("showModal()" in js and 'addEventListener("close"' in js, "project brief dialog is missing open/close handling")

# Theme-shift and motion contracts: these interactions must remain present in future edits.
palettes = {"cobalt", "aurora", "violet", "ember"}
require('data-palette="cobalt"' in html, "default palette is missing")
require("class=" + chr(34) + "palette-toggle" in html, "palette shift control is missing")
require(all(f'key: "{key}"' in js for key in palettes), "palette controller is missing a palette")
require('localStorage.setItem("cs-palette"' in js, "palette preference is not persisted")
require(all(f'html[data-palette="{key}"]' in css for key in palettes), "a palette stylesheet is missing")
require("@property --blue" in css, "accent colour is not registered for smooth interpolation")
require(html.count("data-reveal") >= 20, "not enough elements are marked for scroll reveal")
require("IntersectionObserver" in js and '"motion-ready"' in js, "scroll reveal observer is missing")
require("prefers-reduced-motion: reduce" in css and "prefers-reduced-motion" in js, "reduced-motion support is missing")
require("is-revealed" in css and "is-revealed" in js, "scroll reveal state styles are missing")
for animation in ("hero-glow-drift", "orbit-drift", "route-flow", "node-breathe", "core-pulse", "project-enter", "studio-orb-breathe"):
    require(f"@keyframes {animation}" in css, f"expected motion sequence is missing: {animation}")

# Navigation and portfolio showcase interactions.
require('id="scroll-progress-bar"' in html and ".scroll-progress" in css, "reading progress indicator is missing")
require("updateReadingProgress" in js and 'addEventListener("scroll"' in js, "reading progress controller is missing")
require('aria-current", "location"' in js and "is-current" in css, "active section navigation is missing")
require("is-pointer-active" in js and "is-tilting" in js and ".project-card.is-tilting" in css, "pointer-aware project interaction is missing")
require("data-reveal=\\"card\\"".replace("\\\\", "\\") in html, "project cards are not marked for scroll reveal")
require(".hero {\n  isolation: isolate;" in css and ".system-visual::before" in css, "cinematic systems hero is missing")

syntax = subprocess.run(["node", "--check", str(JS_PATH)], capture_output=True, text=True)
require(syntax.returncode == 0, syntax.stderr.strip() or "portfolio JavaScript syntax check failed")

print("PASS: portfolio anchors, assets, project cards, filters, Linux terminal, project briefs, shifting palettes, motion and JavaScript syntax")
