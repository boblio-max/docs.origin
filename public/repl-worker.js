/* The supplied Origin interpreter runs locally in a worker; no code is sent to a server. */
importScripts('https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js');
let runtime;
let runOrigin;
async function boot() {
  try {
    postMessage({type:'status',text:'Loading local Python runtime…'});
    runtime = await loadPyodide();
    postMessage({type:'status',text:'Loading the supplied Origin interpreter…'});
    const response = await fetch('/origin-browser.zip');
    if (!response.ok) throw new Error('Origin interpreter archive could not be loaded.');
    runtime.unpackArchive(await response.arrayBuffer(),'zip');
    await runtime.runPythonAsync(`
import sys, io, math, random, json, builtins
from origin.lexer import lex
from origin.parser import Parser
from origin.interpreter import Interpreter
from origin.interpreter import _execute_set_pin, _execute_i2c_read, _execute_i2c_write

def run_origin_source(source, answers_json):
    captured = io.StringIO()
    old_stdout, old_stderr, old_input = sys.stdout, sys.stderr, builtins.input
    answers = iter(json.loads(answers_json))
    def browser_input(prompt=''):
        try:
            answer = next(answers)
            print(str(prompt) + str(answer))
            return answer
        except StopIteration:
            raise RuntimeError('No input available. Use a literal input prompt or provide a value in your code.')
    error_text = None
    try:
        sys.stdout = captured
        sys.stderr = captured
        builtins.input = browser_input
        ast = Parser(lex(source.splitlines())).program()
        generated = Interpreter().generate(ast)
        scope = {'math':math, 'random':random, '__name__':'__main__',
            '_origin_runtime_line':0, '_execute_set_pin':_execute_set_pin,
            '_execute_i2c_read':_execute_i2c_read, '_execute_i2c_write':_execute_i2c_write}
        exec(generated, scope)
    except Exception as e:
        error_text = f'{type(e).__name__}: {e}'
    finally:
        sys.stdout, sys.stderr, builtins.input = old_stdout, old_stderr, old_input
    return {'output':captured.getvalue(), 'error':error_text}
`);
    runOrigin = runtime.globals.get('run_origin_source');
    postMessage({type:'ready'});
  } catch (error) {
    postMessage({type:'boot-error',text:error.message});
  }
}
onmessage = event => {
  if (event.data.type !== 'run' || !runOrigin) return;
  try {
    const result = runOrigin(event.data.code,JSON.stringify(event.data.answers || []));
    postMessage({type:'result',output:result.get('output'),error:result.get('error')});
    result.destroy();
  } catch (error) {
    postMessage({type:'result',output:'',error:error.message});
  }
};
boot();
