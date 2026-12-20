#!/bin/sh
# Rebuild slides (picks up /mnt/project-files/ge-healthcare-case/dashboard_live.png if present) and render PDF.
set -e
cd "$(dirname "$0")/.." && node slides/build.mjs
cd slides/out && python3 -c "import weasyprint;weasyprint.HTML('slides.html',base_url='.').write_pdf('slides.pdf')"
cp slides.pdf /mnt/project-files/ge-healthcare-case/PlanA_GEHC_TRINETRA_3_slides.pdf
cp slides.html /mnt/project-files/ge-healthcare-case/slides.html
