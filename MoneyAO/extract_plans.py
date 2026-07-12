import re

with open("moneyao_index.js", "r", encoding="utf-8") as f:
    js = f.read()

# Let's search for "Zp=" or something containing plan info.
# In line 16 we saw: `Zp.find` and `ut.dailyReturn`.
# Let's write a python script to find any text segment in the JS that defines Zp or a list of objects with "aporte" or "dailyReturn".

# Let's use re.search or re.finditer to find references to "Zp" in the JS file.
# Let's also search for objects containing "aporte" and see where they are defined.
matches = [m.start() for m in re.finditer(r'aporte', js)]
print(f"Found {len(matches)} occurrences of 'aporte'")

for idx, pos in enumerate(matches):
    start = max(0, pos - 150)
    end = min(len(js), pos + 150)
    print(f"Occurrence {idx+1}:")
    print(js[start:end])
    print("-" * 50)
