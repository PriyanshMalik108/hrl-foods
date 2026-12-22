# HRL Foods website

Website for HRL Foods Private Limited. Draft for HRL's review.

- `docs/` is the finished website: 58 pages, ready to host as it is.
- `source/` holds the content and page builder. Edit `source/data.py` (packs, recipes, milling steps), `source/build.py` (company pages) or `source/wow.py` (interactive sections) or `source/investors.py` (investor centre), then run `python3 source/build.py` from the top folder.
- `source/render/` holds the scripts for the 3D rice films (Blender).

## Adding an investor document

1. Put the PDF in `docs/files/`.
2. In `source/investors.py`, find the document and add the file as a third value, for example `('Shareholding pattern','Every quarter, Regulation 31','files/shareholding-2026-12.pdf')`.
3. Run the builder. "To be updated" changes to "Open".

## Before the website goes public

- Every page asks search engines not to list it. When HRL approves the site, remove the `robots` line in `source/build.py`, and the line there that writes `robots.txt`.
- Capacity, land area and paddy storage come from HRL's company profile and need HRL's confirmation.
- Field, food and shipping photographs are from Unsplash. Pack, logo and plant pictures belong to HRL.

Website solely prepared by Priyansh Malik. All rights reserved. Confidential, do not share.
