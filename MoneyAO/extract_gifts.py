import re

with open("moneyao_index.js", "r", encoding="utf-8") as f:
    js = f.read()

matches = [m.start() for m in re.finditer(r'gift|presente|resgatar', js, re.IGNORECASE)]
print(f"Found {len(matches)} occurrences")

for idx, pos in enumerate(matches[:15]):
    start = max(0, pos - 150)
    end = min(len(js), pos + 150)
    print(f"Occurrence {idx+1}:")
    print(js[start:end])
    print("-" * 50)
