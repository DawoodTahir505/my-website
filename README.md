# Dawood Ahmed — AI Engineer & Data Scientist

Portfolio demo, version 11. The editable site files are at the top level of this folder.

## Preview

Extract the entire ZIP, then open `index.html` in a browser. Keep all folders together.
For a local server, open a terminal in this folder and run the following command if Python 3 is installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ and refresh to replay the entrance animation.
If the device has reduced motion enabled, the site skips this animation.

## Edit

- `index.html` contains the page text, links, inline SVG icons, skills, projects, certificates, and contact form.
- `site.css` controls the layout, fonts, colors, responsive styling, and portrait brightness.
- `site.js` controls the synchronized portrait and name entrance, scroll effects, pointer motion, project dialogs, and contact interactions.
- `assets/` includes the portrait, project media, certificates, and favicon.
- `fonts/` contains the local web fonts. Keep the notices in `licenses/` with the site.

## Host

Use the folder containing `index.html` as the static website root. No package installation, build command, or environment variables are required.
For Git-based hosting, add the extracted files and folders to the repository root. Do not upload the ZIP itself as the website.

The contact form opens a draft in the visitor’s email app. The visitor sends the message from that app.
GitHub, social links, and hosted project demos require an internet connection.
The `og:image` tag in `index.html` retains the demo’s original social preview URL. When hosting on a different domain, point it to the full public URL for `assets/dawood.webp` on that domain.
