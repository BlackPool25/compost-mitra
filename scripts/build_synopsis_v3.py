# -*- coding: utf-8 -*-
r"""CompostMitra EVS Synopsis V3 (Authoritative MDA Generator)
Forwarding runner to build_compost_mda_synopsis.py.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_compost_mda_synopsis as MDA

if __name__ == "__main__":
    MDA.DGEN.build_all()
    MDA.build_docx()
    MDA.build_pdf()
