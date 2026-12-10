path = r'C:\Users\athma\OneDrive\Desktop\my projects\compost-mitra\scripts\build_synopsis_DEFINITIVE.py'
with open(path, encoding='utf-8') as f:
    txt = f.read()
check = '\u2713'
txt = txt.replace(f'f"{check} DOCX saved', 'f"[OK] DOCX saved')
txt = txt.replace(f'f"{check} PDF saved', 'f"[OK] PDF saved')
with open(path, 'w', encoding='utf-8') as f:
    f.write(txt)
print('Done - unicode fixed')
