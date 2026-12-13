# Origin website

A content-bearing, multi-page static remake of the uploaded Origin website. The homepage is inspired by the Ruby language website's developer-first approach, reinterpreted in warm tan and near-black for Origin Systems.

## Project structure

`public/` contains the complete served website, CSS, JavaScript, logo assets, and route manifest. `templates/home.html` contains the custom homepage. `content/` retains the uploaded page content used for migration. `scripts/build_site.py` rebuilds the shared navigation and transformed content pages. `asset-map.json` maps supplied installers to durable Manus project storage.

Run `python3 scripts/build_site.py` to regenerate content pages (requires Beautiful Soup). Run `python3 -m http.server 3000 --bind 0.0.0.0 --directory public` for local development. Publication serves the committed `public/` directory directly without a build dependency.

The supplied release/installer is version 1.7.33. The full reference preserves the source's v1.7.30 label and historical notes. Community discussion links go to the supplied GitHub Discussions URL rather than claiming a Discord destination that was not supplied. No credentials, virtual environment, Git history, or unrelated executable files from the upload are included.
