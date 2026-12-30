#!/usr/bin/env python3
"""Refresh the honey jar's album list from a public Bandcamp collection.

Usage: python3 scripts/update_bandcamp.py [fan name]
Only titles and ids are saved; the music is played by Bandcamp's own player.
"""
import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

OUTPUT = Path(__file__).parent.parent / "src/components/AudioPlayer/HoneyPod/bandcamp.json"


def get(url, body=None):
    headers = {"User-Agent": "Mozilla/5.0", "Content-Type": "application/json"}
    data = json.dumps(body).encode() if body else None
    request = urllib.request.Request(url, data, headers)
    with urllib.request.urlopen(request, timeout=25) as response:
        return response.read().decode()


def page_data(page, attribute):
    return json.loads(html.unescape(re.search(attribute + r'="([^"]*)"', page)[1]))


def main():
    fan = sys.argv[1] if len(sys.argv) > 1 else "koaxial"
    data = page_data(get(f"https://bandcamp.com/{fan}"), "data-blob")
    items = list(data["item_cache"]["collection"].values())
    token, more = data["collection_data"]["last_token"], True
    while more:
        batch = json.loads(get(
            "https://bandcamp.com/api/fancollection/1/collection_items",
            {"fan_id": data["fan_data"]["fan_id"], "older_than_token": token, "count": 100},
        ))
        items += batch["items"]
        token, more = batch["last_token"], batch["more_available"]

    albums = {}
    for item in items:
        if item["tralbum_type"] != "a" or item["tralbum_id"] in albums:
            continue
        player = page_data(
            get(f"https://bandcamp.com/EmbeddedPlayer/album={item['tralbum_id']}/size=large/"),
            "data-player-data",
        )
        albums[item["tralbum_id"]] = {
            "id": item["tralbum_id"],
            "title": item["item_title"].strip(),
            "artist": item["band_name"].strip(),
            "art": item["item_art_id"],
            "url": item["item_url"],
            "tracks": [
                {"id": track["id"], "title": track["title"].strip()}
                for track in player["tracks"]
                if track.get("track_streaming", track.get("file"))
            ],
        }
        time.sleep(0.5)

    OUTPUT.write_text(
        json.dumps(list(albums.values()), ensure_ascii=False, separators=(",", ":"))
    )
    print(f"{len(albums)} albums saved")


if __name__ == "__main__":
    main()
