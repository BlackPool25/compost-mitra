import sys
sys.path.insert(0, r'C:\Users\athma\OneDrive\Desktop\my projects\compost-mitra')
from scripts.blender import blend
res = blend({"dry_leaves": 0.60, "grass": 0.40})
cn = res["cn"]
grade = res["heuristic_grade"]
print(f"Cornell C/N = {cn:.1f}")
print(f"In 28-32 range: {28.0 <= cn <= 32.0}")
print(f"Heuristic grade: {grade}")