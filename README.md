# Label Maker

A browser-based WYSIWYG label designer that generates multi-page PDFs from CSV data. No server required — runs entirely in the browser and deploys to GitHub Pages.

## Features

- **CSV import** — upload a CSV file and map columns to label fields
- **Label sizing** — choose from common Avery/Uline presets or enter custom dimensions (inches or mm)
- **WYSIWYG designer** — drag, resize, and position text and QR code fields on a scaled canvas
- **Grid snapping** — optional 1/8 in grid with snap-to-grid for precise alignment
- **Templates** — save and load label layouts as JSON files
- **PDF export** — one label per page, one page per CSV row, rendered client-side via jsPDF

## Usage

1. **Import CSV** — upload a `.csv` file; columns become mappable data fields
2. **Label Options** — pick a preset or set custom width/height; optionally load a saved template
3. **Design** — add text and QR code fields, drag/resize them, map each to a CSV column or enter a static value
4. **Export** — preview and download the PDF

### Keyboard shortcuts (Design step)

| Key | Action |
|-----|--------|
| Arrow keys | Move selected field (1 px, or 1/8 in with grid snap on) |
| Escape | Cancel field placement |

## Development

```bash
npm install
npm run dev        # dev server at http://localhost:5173/label-maker/
npm run build      # production build → dist/
```

## Deployment

Pushing to `main` triggers the GitHub Actions workflow which builds and publishes to the `gh-pages` branch automatically.
