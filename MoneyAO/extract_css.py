with open("moneyao_index.css", "r", encoding="utf-8") as f:
    css = f.read()

# Let's search for tailwind background definitions, font-family imports or specific color variables.
print("CSS length:", len(css))

# Let's find some key strings or comments in CSS
# Often tailwind v4 has theme variables defined like --color-* or similar.
# Let's extract any font face imports or theme declarations
lines = css.split('\n')
print("First 20 lines of CSS:")
for line in lines[:30]:
    if line.strip():
        print(line[:120])
