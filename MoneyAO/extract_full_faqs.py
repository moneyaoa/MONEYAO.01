import re

with open("moneyao_index.js", "r", encoding="utf-8") as f:
    js = f.read()

# Let's search for the FAQ definitions in the JS file.
# The array typically looks like: [ { id: "faq-1", ... }, ... ]
# We can search for the pattern: \{id:"faq-.*?\}
matches = re.findall(r'\{id:"faq-\d+",category:".*?",question:".*?",answer:".*?"\}', js)
print(f"Direct match found {len(matches)} FAQs")

# Let's do a wider search for faq-1, faq-2, etc.
for i in range(1, 9):
    pattern = rf'faq-{i}'
    pos_matches = [m.start() for m in re.finditer(pattern, js)]
    for pos in pos_matches:
        start = max(0, pos - 50)
        end = min(len(js), pos + 1000)
        chunk = js[start:end]
        # Let's find where this object ends (matching curly braces or just print 600 chars)
        print(f"--- FAQ {i} ---")
        print(chunk[:600])
        print("="*80)
