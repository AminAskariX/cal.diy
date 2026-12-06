"""Generate review-only fa translation candidates. Never overwrite the active locale."""
import json
import re
from pathlib import Path
from collections import defaultdict

import ctranslate2
import sentencepiece as spm
from huggingface_hub import snapshot_download

ROOT = Path(__file__).resolve().parents[1]
MODEL = "quickmt/quickmt-en-fa"
REVISION = "e6b227180baab6a3e3ca9a07e08c96debb40bbe7"
base = ROOT / "packages/i18n/locales"
en = json.loads((base / "en/common.json").read_text(encoding="utf-8"))
fa = json.loads((base / "fa/common.json").read_text(encoding="utf-8"))
missing = {k: v for k, v in en.items() if k not in fa and isinstance(v, str)}
# Interpolations, i18next nesting, HTML and technical literals must survive unchanged.
protected = re.compile(r'\$t\([^)]*\)|\{\{[^{}]+\}\}|<[^<>]+>|(?<!\{)\{[^{}]+\}(?!\})|https?://[^\s<>"\']+|[A-Za-z][A-Za-z0-9+.-]*://[^\s<>"\']+|' + r'\x60[^\x60]*\x60|\b[A-Z][A-Z0-9_]{2,}\b')
arabic = re.compile(r'[\u0600-\u06ff]')
latin = re.compile(r'[A-Za-z]')
model = Path(snapshot_download(MODEL, revision=REVISION, allow_patterns=["config.json", "model.bin", "source_vocabulary.json", "target_vocabulary.json", "src.spm.model", "tgt.spm.model"]))
src = spm.SentencePieceProcessor(model_file=str(model / "src.spm.model"))
tgt = spm.SentencePieceProcessor(model_file=str(model / "tgt.spm.model"))
engine = ctranslate2.Translator(str(model), device="cpu", compute_type="int8", inter_threads=2, intra_threads=2)

def translate(texts):
    outputs = []
    for i in range(0, len(texts), 32):
        batch = texts[i:i+32]
        encoded = [src.encode(t, out_type=str) for t in batch]
        results = engine.translate_batch(encoded, beam_size=3, max_decoding_length=512, max_batch_size=2048, batch_type="tokens")
        outputs.extend(tgt.decode(r.hypotheses[0]).strip() for r in results)
    return outputs

def normalize(s):
    return s.replace("ي", "ی").replace("ك", "ک").strip()

def tokens(s):
    return sorted(protected.findall(s))

# Prefer the existing terminology for exact duplicate strings. Never replace existing translations.
memory = defaultdict(set)
for k, v in fa.items():
    if k in en and isinstance(v, str) and v != en[k]:
        memory[en[k]].add(v)

candidates = {}
review = {}
jobs = []
for k, value in missing.items():
    if len(memory[value]) == 1:
        candidate = next(iter(memory[value]))
        if tokens(candidate) == tokens(value):
            candidates[k] = candidate
            continue
    if not latin.search(protected.sub("", value)):
        review[k] = {"source": value, "reason": "technical literal or no translatable text"}
        continue
    # Mask protected strings with numbered stand-ins. Reject all damaged stand-ins.
    found = []
    def mask(match):
        found.append(match.group())
        return " ZXQ" + str(len(found)-1) + "QXZ "
    masked = protected.sub(mask, value)
    jobs.append((k, value, masked, found))

translated = translate([j[2] for j in jobs])
for (k, source, masked, found), output in zip(jobs, translated):
    output = normalize(output)
    ok = True
    for i, original in enumerate(found):
        marker = "ZXQ" + str(i) + "QXZ"
        pattern = re.compile(r'\s*' + re.escape(marker) + r'\s*', flags=re.I)
        if len(pattern.findall(output)) != 1:
            ok = False
            break
        output = pattern.sub(" " + original + " ", output)
    output = normalize(re.sub(r"[ \t]+", " ", output))
    if not ok or re.search(r'ZXQ|QXZ', output, re.I) or tokens(source) != tokens(output) or not arabic.search(output) or output == source:
        review[k] = {"source": source, "reason": "needs manual translation or placeholder repair"}
    else:
        candidates[k] = output

out = ROOT / "translation-review"
out.mkdir(exist_ok=True)
(out / "fa-candidates.json").write_text(json.dumps(candidates, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(out / "fa-needs-review.json").write_text(json.dumps(review, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(out / "README.md").write_text(
    "# Persian translation candidates\n\n"
    "Review-only machine translation; not shipped in the locale. Existing translations are preserved.\n\n"
    "Model: https://huggingface.co/quickmt/quickmt-en-fa (CC BY 4.0); revision: " + REVISION + "\n\n"
    + f"Candidates: {len(candidates)}; manually review remaining: {len(review)}; existing: {len(fa)}.\n"
    "All machine-translated candidates require linguistic and UI-context review before merging.\n",
    encoding="utf-8"
)
assert len(candidates) + len(review) == len(missing)
print(f"Candidate draft: {len(candidates)}; blocked: {len(review)}; existing: {len(fa)}")
