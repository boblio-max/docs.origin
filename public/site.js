(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('open', open);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      menu.click();
      menu.focus();
    }
  });
  async function copy(text, button) {
    const old = button.textContent;
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.append(area);
        area.select();
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
        area.remove();
      }
      if (button.querySelector('svg')) {
        const toast = document.querySelector('.toast');
        if (toast) {
          toast.textContent = 'Code copied. Go make it yours.';
          toast.classList.add('visible');
          setTimeout(() => toast.classList.remove('visible'), 2400);
        }
      } else {
        button.textContent = 'Copied!';
        setTimeout(() => { button.textContent = old; }, 2000);
      }
    } catch {
      button.textContent = 'Try again';
      setTimeout(() => { button.textContent = old; }, 2000);
    }
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', () => copy(button.getAttribute('data-copy'), button));
  });
  document.querySelectorAll('pre').forEach(pre => {
    if (pre.closest('.code-window') || pre.closest('.terminal')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn pre-copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code block');
    button.addEventListener('click', () => copy(pre.querySelector('code')?.textContent || '', button));
    pre.append(button);
  });
  const search = document.querySelector('#docs-search');
  search?.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    document.querySelectorAll('.sidebar-group').forEach(group => {
      let visible = false;
      group.querySelectorAll('li').forEach(item => {
        const matches = item.textContent.toLowerCase().includes(query);
        item.hidden = !matches;
        visible ||= matches;
      });
      group.hidden = !visible;
    });
  });
  const sectionLinks = [...document.querySelectorAll('.docs-sidebar a')];
  if (sectionLinks.length) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          sectionLinks.forEach(link => {
            const selected = link.getAttribute('href') === '#' + entry.target.id;
            link.classList.toggle('active', selected);
            if (selected) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        }
      }
    }, { rootMargin: '-110px 0px -65% 0px' });
    document.querySelectorAll('.docs-content section[id]').forEach(section => observer.observe(section));
  }
  document.querySelectorAll('.os-tabs').forEach((tabs, groupIndex) => {
    const installBox = tabs.nextElementSibling;
    const buttons = [...tabs.querySelectorAll('.os-tab')];
    buttons.forEach((button, index) => {
      button.removeAttribute('onclick');
      button.setAttribute('aria-pressed', String(index === 0));
      button.addEventListener('click', () => {
        buttons.forEach((tab, i) => {
          tab.classList.toggle('active', i === index);
          tab.setAttribute('aria-pressed', String(i === index));
        });
        installBox.querySelectorAll('.os-panel').forEach((panel, i) => panel.classList.toggle('active', i === index));
      });
    });
    installBox.querySelectorAll('.copy-btn').forEach(button => {
      button.removeAttribute('onclick');
      button.addEventListener('click', () => copy(button.parentElement.querySelector('code').textContent, button));
    });
  });
  const examples = {
    hello: {file:'hello.or', code:'# Big ideas start small.\n\ndef greet(name: str) {\n    print "Hello, " + name + "!"\n}\n\nlet world: str = "Origin"\ngreet(world)\n\n# Now, go build something.', output:'Hello, Origin!'},
    hardware: {file:'robot.or', code:'# A little code. A real-world move.\n\nset servo.angle 0, 90\nset pin 17, 1\n\n# Hardware safety, built in.\nset servo.angle 0, 250\n\n# Angles are clamped to 0–180°.\nprint "Ready to move."', output:'Ready to move. · Servo clamped to 180°'},
    python: {file:'possibilities.or', code:'# Your favorite ecosystem, included.\n\nlet name: str = "Origin"\n\npy {\n    import math\n    result = math.sqrt(144)\n}\n\nprint name + " × Python"\nprint result', output:'Origin × Python · 12.0'}
  };
  const code = document.querySelector('#hero-code');
  const tabs = [...document.querySelectorAll('[data-example]')];
  let currentExample = 'hello';
  function highlight(source) {
    const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const pattern = /(#.*$|"[^"\n]*"|\b(?:def|let|print|set|py|import)\b|\b(?:str|int|float)\b|\b\d+\b)/gm;
    let html = '';
    let cursor = 0;
    for (const match of source.matchAll(pattern)) {
      html += escape(source.slice(cursor, match.index));
      const text = match[0];
      const style = text.startsWith('#') ? 'comment' : text.startsWith('"') ? 'string' : /^\d/.test(text) ? 'number' : /^(str|int|float)$/.test(text) ? 'type' : 'keyword';
      html += `<span class="code-${style}">${escape(text)}</span>`;
      cursor = match.index + text.length;
    }
    return html + escape(source.slice(cursor));
  }
  function selectExample(button) {
    currentExample = button.dataset.example;
    const example = examples[currentExample];
    tabs.forEach(tab => {
      const selected = tab === button;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    code.innerHTML = highlight(example.code);
    document.querySelector('#code-filename').textContent = example.file;
    document.querySelector('#example-output').textContent = example.output;
    document.querySelector('#code-panel').setAttribute('aria-labelledby', button.id);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectExample(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectExample(tabs[next]);
      tabs[next].focus();
    });
  });
  document.querySelector('#copy-example')?.addEventListener('click', event => copy(examples[currentExample].code, event.currentTarget));
})();
