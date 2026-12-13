"""Rebuild the supplied Origin HTML content in the new shared design."""
from pathlib import Path
from bs4 import BeautifulSoup
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content'
OUT = ROOT / 'public'
OUT.mkdir(exist_ok=True)
assets = json.loads((ROOT / 'asset-map.json').read_text()) if (ROOT / 'asset-map.json').exists() else {}
NAV = [('docs.html','Documentation'),('tutorials.html','Learn'),('community.html','Community'),('osf.html','Origin Systems')]

def nav(page):
    links = ''.join(f'<a href="/{href}"'+(' aria-current="page"' if page == href else '')+f'>{label}</a>' for href,label in NAV)
    return f'''<a class="skip-link" href="#main-content">Skip to content</a>
    <div class="announcement"><a href="/download.html#whats-new"><span class="announcement-tag">NEW RELEASE</span> Origin 1.7.33 is here <span class="announcement-detail">— a little more powerful.</span><span aria-hidden="true">↗</span></a></div>
    <nav class="site-nav" aria-label="Main navigation"><div class="nav-inner"><a class="wordmark" href="/">origin<span class="wordmark-dot">.</span></a>
    <div class="nav-links" id="navigation">{links}<a class="mobile-download" href="/download.html">Download Origin ↗</a></div><a class="nav-download" href="/download.html">Download <span aria-hidden="true">↗</span></a><button class="menu-toggle" aria-label="Open navigation" aria-controls="navigation" aria-expanded="false"><span></span><span></span></button></div></nav>'''

def footer():
    return '''<footer class="site-footer"><div class="container footer-top"><div><a class="wordmark" href="/"><img src="/images/origin-mark.svg" alt="" width="34" height="34">origin<span class="wordmark-dot">.</span></a><p>A little language for the things<br>that make a big difference.</p><a class="systems-link" href="/osf.html">PART OF ORIGIN SYSTEMS ↗</a></div><div class="footer-column"><span>THE LANGUAGE</span><a href="/docs.html">Documentation</a><a href="/tutorials.html">Tutorials</a><a href="/download.html">Download</a><a href="/cli.html">Origin CLI</a><a href="/repl.html">Try in your browser</a></div><div class="footer-column"><span>THE COMMUNITY</span><a href="https://github.com/boblio-max/origin" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="/community.html">Join the conversation</a><a href="/osf.html">Origin Systems</a><a href="/support.html">Support</a><a href="/others.html">Resources & brand assets</a></div></div><div class="container footer-bottom"><span>© 2026 Origin Systems. Built with intent.</span><a href="https://github.com/boblio-max/origin/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Open source. Open possibilities. ↗</a><a href="/archives.html">Previous releases</a></div></footer>'''

def head(title, description):
    return f'''<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f1e9"><title>{title}</title><meta name="description" content="{description}"><meta name="keywords" content="Origin, programming language, robotics, Python, Origin Systems"><meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{description}"><meta property="og:site_name" content="Origin"><meta name="twitter:card" content="summary"><link rel="icon" type="image/svg+xml" href="/images/origin-mark.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700;750;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet"><link rel="stylesheet" href="/styles.css">'''

DESCRIPTIONS = {
    'docs.html':'Complete Origin language reference: syntax, types, functions, bytecode backends, hardware control, standard libraries, and troubleshooting.',
    'download.html':'Download Origin 1.7.33 for Windows, or install on macOS, Linux, and Raspberry Pi. Explore installation instructions and release notes.',
    'tutorials.html':'Learn Origin by building real programs, from your first hello world to functions, GPIO control, robotics, and standalone binaries.',
    'cli.html':'Install the Origin CLI, run programs, scaffold projects, and manage language support from a single command-line interface.',
    'community.html':'Connect with Origin developers, share robotics projects, contribute on GitHub, and help shape a hardware-first programming language.',
    'osf.html':'Explore Origin Systems: the Origin programming language, LogOr regression testing, and tools for intelligent systems.',
    'archives.html':'Browse previous stable releases of Origin, with preserved release notes, installer downloads, and source code links.',
    'support.html':'Find answers to common Origin questions about installation, Raspberry Pi, open source contributions, bug reports, and standalone binaries.',
    'others.html':'Origin brand assets, previous releases, press inquiries, and additional resources.',
    'logOr.html':'LogOr and the Origin ecosystem: reliable tools for robotics telemetry, regression testing, and hardware-first development.',
    'repl.html':'Run real Origin programs in your browser with a local Pyodide interpreter. Try examples, edit code, and explore the language.',
    'ecosystem/origin-codegen-model.html':'Explore the Origin code generation model and its integration with the Origin development ecosystem.'
}

routes = [{'path':'/','title':'Origin — The language for your next big idea'}]
for file in SOURCE.rglob('*.html'):
    name = file.relative_to(SOURCE).as_posix()
    if name == 'index.html':
        continue
    raw = file.read_text(encoding='utf-8-sig')
    # The uploaded download page contains mojibake. Repair only known sequences.
    for wrong,right in [('â€”','—'),('â†’','→'),('â€¢','•'),('Â©','©')]:
        raw = raw.replace(wrong,right)
    soup = BeautifulSoup(raw, 'html.parser')
    title = soup.title.get_text() if soup.title else 'Origin'
    for item in soup.select('nav, footer, style, script'):
        item.decompose()
    for item in soup.select('[style]'):
        del item['style']
    for el in soup.select('.feature-icon'):
        el.clear()
        el.append('↗')
    for el in soup.find_all(string=re.compile('🦚')):
        el.replace_with(str(el).replace('🦚','').strip())
    for link in soup.select('a[href]'):
        href = str(link['href'])
        if href in assets:
            link['href'] = assets[href]
            link['download'] = Path(href).name
        elif href.startswith('https://mintlify.wiki'):
            link['href'] = '/docs.html'
        elif href.startswith('images/'):
            link['href'] = '/'+href
        elif href.endswith('.html') and not href.startswith(('http','/')):
            link['href'] = '/'+href
        if href.startswith('http'):
            link['target'] = '_blank'
            link['rel'] = 'noopener noreferrer'
    if name == 'community.html':
        first = soup.select_one('.feature-card')
        assert first is not None and first.h3 is not None and first.p is not None
        first.h3.string = 'Discussions'
        first.p.string = 'Ask questions, share ideas, and talk with the core team and community in GitHub Discussions.'
    for pre in soup.select('pre'):
        if not pre.find('code'):
            code = soup.new_tag('code')
            for child in list(pre.contents): code.append(child.extract())
            pre.append(code)
    for table in soup.select('table'):
        wrapper = soup.new_tag('div', attrs={'class':'table-scroll','tabindex':'0','role':'region','aria-label':'Scrollable reference table'})
        table.wrap(wrapper)
    assert soup.body is not None
    body = ''.join(str(x) for x in soup.body.contents)
    if name == 'docs.html':
        body = body.replace('class="docs-content"','class="docs-content" id="main-content"')
    else:
        body = '<main id="main-content">'+body+'</main>'
    if name == 'repl.html':
        extras = '<script defer src="/repl.js"></script>'
    else:
        extras = ''
    html = f'<!DOCTYPE html><html lang="en"><head>{head(title,DESCRIPTIONS.get(name,"Origin programming language resources."))}</head><body class="inner-page page-{Path(name).stem}">{nav(name)}{body}{footer()}<script defer src="/site.js"></script>{extras}</body></html>\n'
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html)
    routes.append({'path':'/'+name,'title':title})

home = (ROOT/'templates/home.html').read_text()
(OUT/'index.html').write_text('<!DOCTYPE html><html lang="en"><head>'+head('Origin — A little language. Big possibilities.','A hardware-first programming language for robotics, intelligent systems, and your next big idea. Expressive syntax. Python-native. Part of Origin Systems.')+'</head><body class="homepage">'+nav('index.html')+home+footer()+'<script defer src="/site.js"></script></body></html>\n')
(OUT/'manus-routes.json').write_text(json.dumps({'routes':routes},indent=2)+'\n')
print(f'Built {len(routes)} content-bearing static pages.')
