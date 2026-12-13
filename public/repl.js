(() => {
  const editor = document.querySelector('#origin-code');
  const output = document.querySelector('#repl-output');
  const status = document.querySelector('#boot-status');
  const run = document.querySelector('#run-btn');
  const clear = document.querySelector('#clear-btn');
  const samples = {
    hello:'print "Hello, World!"',
    calc:'print "A little calculator"\nlet x: float = float(input "First number: ")\nlet y: float = float(input "Second number: ")\nprint "Sum: " + (x + y)\nprint "Product: " + (x * y)',
    types:'let name: str = "Origin"\nlet year: int = 2026\nlet ready: bool = true\n\nprint name\nprint year\nprint ready',
    control:'let temp: int = 75\nif temp > 80 {\n    print "Too hot"\n} elif temp > 60 {\n    print "Just right"\n} else {\n    print "Too cold"\n}\n\nfor i in range(0, 3) {\n    print "Iteration " + i\n}',
    func:'def add(a: int, b: int) {\n    return a + b\n}\n\ndef greet(name: str) {\n    print "Hello, " + name\n}\n\nprint add(5, 3)\ngreet("Origin")',
    hardware:'# Simulation only — no connected hardware is used.\nset servo.angle 0, 90\nset servo.angle 0, 250\nset pin 17, 1\nset pin 17, 0'
  };
  let worker;
  let ready = false;
  let timer;
  let running = false;
  const reset = document.createElement('button');
  reset.className = 'btn btn-secondary';
  reset.textContent = 'Reset interpreter';
  reset.type = 'button';
  clear.after(reset);
  const note = document.createElement('p');
  note.className = 'repl-note';
  note.textContent = 'Local interpreter from the supplied package (v1.7.27). Hardware is simulated. Native processes and parallel execution are unavailable in the browser. Ctrl/Cmd + Enter to run. Shift + Tab to leave the editor.';
  status.after(note);
  output.setAttribute('role','log');
  output.setAttribute('aria-live','polite');
  function boot() {
    worker?.terminate();
    clearTimeout(timer);
    ready = false;
    running = false;
    run.disabled = true;
    run.textContent = 'Run';
    status.textContent = 'Loading Origin interpreter…';
    output.textContent = 'Getting your local interpreter ready…';
    worker = new Worker('/repl-worker.js');
    worker.onmessage = event => {
      const data = event.data;
      if (data.type === 'status') status.textContent = data.text;
      if (data.type === 'ready') {
        ready = true;
        run.disabled = false;
        status.textContent = '✓ Interpreter ready. Your code stays in this browser.';
        output.textContent = 'Ready. Make a little code do something.';
      }
      if (data.type === 'boot-error') {
        status.textContent = 'Could not load the interpreter. Use Reset interpreter to retry.';
        output.textContent = data.text;
      }
      if (data.type === 'result') {
        clearTimeout(timer);
        running = false;
        run.disabled = false;
        run.textContent = 'Run';
        output.textContent = (data.output || '') + (data.error ? '\n' + data.error : '');
        if (!output.textContent.trim()) output.textContent = '(Program completed without output.)';
        status.textContent = data.error ? 'Program finished with an error. Edit your code and try again.' : '✓ Program completed.';
      }
    };
    worker.onerror = error => {
      clearTimeout(timer);
      worker.terminate();
      ready = false;
      running = false;
      run.disabled = true;
      status.textContent = 'Interpreter stopped. Use Reset interpreter to retry.';
      output.textContent = error.message || 'Could not load browser runtime. Check your connection and retry.';
    };
  }
  function execute() {
    if (!ready || running) return;
    const answers = [];
    const pattern = /\binput\s+["']([^"']+)["']/g;
    for (const match of editor.value.matchAll(pattern)) {
      const answer = window.prompt(match[1]);
      if (answer === null) { output.textContent = 'Run cancelled.'; return; }
      answers.push(answer);
    }
    running = true;
    run.disabled = true;
    run.textContent = 'Running…';
    output.textContent = 'Running locally…';
    worker.postMessage({type:'run',code:editor.value,answers});
    timer = setTimeout(() => {
      worker.terminate();
      ready = false;
      running = false;
      run.textContent = 'Run';
      status.textContent = 'Stopped after 10 seconds. Use Reset interpreter to run again.';
      output.textContent = 'Execution timed out. Check for an infinite loop, then reset the interpreter.';
    },10000);
  }
  run.addEventListener('click',execute);
  reset.addEventListener('click',boot);
  clear.addEventListener('click',() => {
    editor.value = '';
    output.textContent = 'Output cleared.';
  });
  document.querySelectorAll('[data-sample]').forEach(button => button.addEventListener('click',() => {
    editor.value = samples[button.dataset.sample] || samples.hello;
    document.querySelectorAll('[data-sample]').forEach(other => other.classList.toggle('active',other === button));
  }));
  editor.addEventListener('keydown',event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      execute();
    }
    if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      const start = editor.selectionStart;
      editor.setRangeText('    ',start,editor.selectionEnd,'end');
    }
  });
  boot();
})();
