import re

with open("moneyao_index.js", "r", encoding="utf-8") as f:
    js = f.read()

# Search for any FAQ items or support elements
# Look for structures like {id:"faq-...", question:"...", answer:"..."}
matches = re.findall(r'id:"faq-.*?"(.*?)\}', js)
print(f"Found {len(matches)} potential FAQ chunks")

for idx, m in enumerate(matches):
    print(f"FAQ Chunk {idx+1}: {m[:300]}")

# Also look for any other config constants or strings containing "suporte" or "WhatsApp" or "Telegram"
whatsapp_matches = [m.start() for m in re.finditer(r'whatsapp|t.me|telegram|grupo|chat', js, re.IGNORECASE)]
for idx, pos in enumerate(whatsapp_matches[:10]):
    print(f"Social Match {idx+1}:")
    print(js[max(0, pos-100):min(len(js), pos+150)])
    print("-" * 50)
