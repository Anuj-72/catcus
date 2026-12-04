"""Split the Catcus footer wordmark into a base and a separate 't' overlay.

Both files share one viewBox so the 't' lands exactly where the glyph was, and
so it can be translated independently for the bob animation.

Usage: python3 -I split-wordmark.py <in.svg> <out-base.svg> <out-t.svg> <group-id>
"""
import re
import sys

src_path, base_path, t_path, group_id = sys.argv[1:5]
src = open(src_path, encoding="utf-8").read()

header = re.search(r"<svg[^>]*>\n", src).group(0)
defs = re.search(r"<defs>.*</defs>\n", src, re.S).group(0)
catcus_open = '<g id="Catcus">\n'

groups = re.findall(r'<g id="(Vector(?:_\d+)?)"[^>]*>.*?</g>\n', src, re.S)
if not groups:
    sys.exit("no letter groups found")

blocks = {
    m.group(1): m.group(0)
    for m in re.finditer(r'<g id="(Vector(?:_\d+)?)"[^>]*>.*?</g>\n', src, re.S)
}
if group_id not in blocks:
    sys.exit(f"{group_id} not found; have {sorted(blocks)}")

# The overlay keeps only its own filter; the base keeps every definition.
def block_filters(block):
    return re.findall(r"<filter\b.*?</filter>", block, re.S)


def filter_def(name):
    m = re.search(rf'<filter id="{name}".*?</filter>', defs, re.S)
    if m is None:
        sys.exit(f"filter {name} missing from <defs>")
    return m.group(0)


def build(keep):
    body = catcus_open + "".join(blocks[k] for k in keep) + "</g>\n"
    return header + body + defs + "</svg>\n"


t_block = blocks[group_id]
t_filter = re.search(r'filter="url\(#([^)]+)\)"', t_block)
if t_filter is None:
    sys.exit(f"{group_id} has no filter attribute")
overlay_defs = f'<defs>{filter_def(t_filter.group(1))}</defs>\n'

order = ["Vector"] + [f"Vector_{i}" for i in range(2, len(blocks) + 1)]
order = [g for g in order if g in blocks]
base_keep = [g for g in order if g != group_id]

open(base_path, "w", encoding="utf-8").write(build(base_keep))
open(t_path, "w", encoding="utf-8").write(
    header + catcus_open + t_block + "</g>\n" + overlay_defs + "</svg>\n"
)

print(f"groups: {order}")
print(f"base keeps: {base_keep}")
print(f"overlay: {group_id} via {t_filter.group(1)}")
