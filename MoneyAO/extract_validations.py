import re

with open("moneyao_index.js", "r", encoding="utf-8") as f:
    js = f.read()

# Let's search for "isValid:" or "errorMsg:" to find all bank transaction ID validation regexes.
matches = [m.start() for m in re.finditer(r'isValid', js)]
print(f"Found {len(matches)} occurrences of 'isValid'")

for idx, pos in enumerate(matches):
    start = max(0, pos - 200)
    end = min(len(js), pos + 200)
    print(f"Occurrence {idx+1}:")
    print(js[start:end])
    print("-" * 50)
