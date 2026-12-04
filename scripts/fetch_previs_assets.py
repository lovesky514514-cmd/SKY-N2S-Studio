#!/usr/bin/env python3
"""Fetch only pinned CC0 assets. Verify Git blob hash, byte size and GLB header before writing."""
import hashlib
import json
import struct
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "assets" / "previs-manifest.json"
DEST = ROOT / "assets" / "previs" / "human"

def valid(data, asset):
    return (len(data) == asset["bytes"] and len(data) >= 12
            and struct.unpack("<4sII", data[:12]) == (b"glTF", 2, len(data))
            and hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest() == asset["gitBlobSha"])

def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    for asset in manifest["assets"]:
        path = DEST / asset["path"]
        if not path.resolve().is_relative_to(DEST.resolve()):
            raise ValueError("Invalid asset path")
        if path.exists() and valid(path.read_bytes(), asset):
            print("OK (cached)", asset["id"])
            continue
        url = "https://raw.githubusercontent.com/" + manifest["upstream"] + "/" + manifest["revision"] + "/" + quote(asset["source"])
        with urlopen(url, timeout=60) as response:
            data = response.read(asset["bytes"] + 1)
        if not valid(data, asset):
            raise ValueError("Invalid GLB or hash mismatch: " + asset["id"])
        path.parent.mkdir(parents=True, exist_ok=True)
        temp = path.with_suffix(".glb.part")
        temp.write_bytes(data)
        temp.replace(path)
        print("OK", asset["id"], len(data))
    print("Verified assets:", len(manifest["assets"]))

if __name__ == "__main__":
    main()
