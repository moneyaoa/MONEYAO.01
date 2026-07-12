import re

# Read the file
with open("moneyao_index.js", "r", encoding="utf-8") as f:
    content = f.read()

# Let's find strings. In minified JS, they can be double quoted "..." or single quoted '...' or backticks `...`.
# We want strings that are 10-500 characters long and contain Portuguese characters/words, but not SVG paths or css/tailwind.
# Let's filter out SVG paths: those typically contain "M", "L", "Z", "C", "H", "V", numbers, commas, etc.
# Let's filter out Tailwind classes: e.g. "grid grid-cols-1 md:grid-cols-2 gap-4"
# Let's look for human readable sentences in Portuguese.
portuguese_words = [
    "saldo", "carteira", "investir", "rendimento", "diário", "mensal", "lucro", "perfil", 
    "depósito", "retirar", "saque", "usuário", "histórico", "transações", "suporte", "contacto",
    "kwanza", "moeda", "banco", "plano", "seguro", "ativo", "ganho", "angola", "cadastrar", "entrar"
]

# We will search for matches of double-quoted and single-quoted strings:
strings_double = re.findall(r'"([^"\\]*(?:\\.[^"\\]*)*)"', content)
strings_single = re.findall(r"'([^'\\]*(?:\\.[^'\\]*)*)'", content)
strings_backtick = re.findall(r"`([^`\\]*(?:\\.[^`\\]*)*)`", content)

all_candidates = set(strings_double + strings_single + strings_backtick)

filtered_strings = []
for s in all_candidates:
    s_clean = s.replace('\\n', ' ').replace('\\t', ' ').strip()
    if len(s_clean) < 10 or len(s_clean) > 800:
        continue
    # Filter out SVG paths (lots of numbers, M, L, C, etc.)
    if re.search(r'M\d+.*\d+L\d+', s_clean) or re.search(r'^\s*[a-zA-Z\d\s,\.-]+$', s_clean) and len(re.findall(r'[a-zA-Z]', s_clean)) < len(s_clean) * 0.5:
        continue
    # Filter out Tailwind/CSS
    if 'bg-' in s_clean or 'text-' in s_clean or 'flex-' in s_clean or 'grid-' in s_clean or 'border-' in s_clean or 'hover:' in s_clean or 'px-' in s_clean:
        continue
    # Filter for Portuguese keywords
    s_lower = s_clean.lower()
    if any(kw in s_lower for kw in portuguese_words) or any(acc in s_lower for acc in ['á', 'é', 'í', 'ó', 'ú', 'â', 'ê', 'ô', 'ã', 'õ', 'ç']):
        filtered_strings.append(s_clean)

# Sort by length
filtered_strings.sort(key=len, reverse=True)

with open("extracted_strings.txt", "w", encoding="utf-8") as out:
    out.write(f"Found {len(filtered_strings)} filtered strings:\n\n")
    for s in filtered_strings:
        out.write(f"- {s}\n")

print(f"Extracted {len(filtered_strings)} strings to extracted_strings.txt")
