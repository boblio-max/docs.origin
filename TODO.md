# Origin website remake

- [x] A redesigned homepage introducing Origin, highlighting its language features, and providing clear paths to learning and downloading.
- [x] A cohesive tan-and-black visual system with Ruby-inspired navigation, readable typography, and Origin Systems branding.
- [x] Documentation pages that preserve the supplied site's language reference content and useful links.
- [x] Download pages retaining the supplied release information and installer access.
- [x] Tutorial pages preserving the existing learning content and code examples.
- [x] CLI pages preserving installation instructions, commands, and related resources.
- [x] Community pages preserving existing community information and destination links.
- [x] Responsive layouts and accessible navigation across desktop and mobile.

Confirmed design: editorial developer-first startup identity, warm parchment/tan and near-black, large modern sans-serif headings, monospaced code, a monochrome adaptation of the supplied peacock mark, strong horizontal rules, an asymmetric hero with code example tabs, and restrained hover transitions. Origin is presented as part of Origin Systems. All supplied pages remain reachable, including browser REPL, archives, support, and ecosystem resources.

## Completion evidence

13 content-bearing static pages and matching HTTP 200 route manifest. Local links and anchors validated without errors. All 71 documentation code blocks, 11 tutorial blocks, and 11 download blocks preserved. JavaScript syntax checks and Python compilation pass. Latest supplied Windows installer and five legacy ZIPs retained in durable project storage; latest download follows the platform resolver to HTTP 200. Unknown local pages return HTTP 404. Actual Pyodide browser execution passed Hello World, arithmetic (42), and simulated servo/GPIO control over repeated runs. Read-only review issues resolved: Shift+Tab exits the REPL editor and LogOr uses a native link. Storage resolver verified separately from the plain development listener.

## Preview edit — November 26, 2026

- [x] Remove the selected `.nav-inner img` from the shared header while retaining the `origin.` text wordmark, navigation links, footer branding, and all page content. Verify the Origin Systems page after reload and save a checkpoint.

Verified after a forced browser reload of `/osf.html`: no header image, the `origin.` home link remains, all navigation destinations remain, the footer image remains, and no horizontal overflow. Source comparison confirms the shared image removal is the only markup change across all 13 pages.
