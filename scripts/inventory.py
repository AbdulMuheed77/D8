from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2] / "stitch_glassmorphic_academy_web_platform"
OUT = Path(__file__).resolve().parents[1] / "docs" / "INTERACTIONS.md"

class Elements(HTMLParser):
    def __init__(self):
        super().__init__(); self.rows=[]; self.stack=[]; self.label=""
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in {"a", "button", "input", "select", "textarea", "summary"}:
            self.rows.append((tag,a))
        if tag in {"button", "a", "label"}:
            self.stack.append(tag)
    def handle_endtag(self, tag):
        if tag in self.stack:
            i=len(self.stack)-1-self.stack[::-1].index(tag); self.stack=self.stack[:i]
    def handle_data(self, data):
        if data.strip() and self.rows:
            tag,attrs=self.rows[-1]
            if tag in {"a","button"}:
                attrs["_text"]=(attrs.get("_text","")+" "+data.strip()).strip()

def clean(s): return re.sub(r"\s+", " ", str(s or "")).replace("|", "\\|").strip()

files=sorted(ROOT.glob("*/code.html"))
blocked_by_supabase={"auth_student_sign_in","auth_enter_code","auth_waiting_for_approval","auth_account_suspended","admin_staff_sign_in"}
lines=["# Interaction inventory", "", "Phase 0 inventory from all supplied `code.html` files. Rows describe visible controls in the export; implementation and test status start as `not started` and are updated as routes are built.", "", "| Screen | Element | Expected behaviour | Route or action | Who | Success feedback | Failure feedback | Status | Test name |", "|---|---|---|---|---|---|---|---|---|"]
for file in files:
    parser=Elements(); parser.feed(file.read_text(encoding="utf-8",errors="replace"))
    for i,(tag,a) in enumerate(parser.rows,1):
        txt=clean(a.get("_text") or a.get("aria-label") or a.get("placeholder") or a.get("name") or a.get("type") or tag)
        dest=clean(a.get("href") or a.get("action") or "to be mapped")
        kind={"a":"Navigate or activate linked destination","button":"Perform the labelled action","input":"Accept and validate user input","select":"Choose a supported option","textarea":"Accept and validate user input","summary":"Expand or collapse details"}[tag]
        who="visitor / signed-in role; permission enforced by route"
        status="blocked by missing D8 Institute Supabase URL/key" if file.parent.name in blocked_by_supabase else "not started"
        lines.append(f"| `{file.parent.name}` | {tag} `{txt[:90]}` | {kind} | `{dest[:100]}` | {who} | Clear confirmed state | Inline validation or retryable error | {status} | `{file.parent.name}_{i}` |")
OUT.parent.mkdir(parents=True,exist_ok=True)
OUT.write_text("\n".join(lines)+"\n",encoding="utf-8")
print(f"Inventoried {len(files)} screens and {len(lines)-6} controls into {OUT}")
