const { EventEmitter } = require('events');
const { createPythonService } = require('../../services/pythonService');

function fakeSpawn({ stdout = '', stderr = '', code = 0, hang = false, spawnError = null }) {
  return () => {
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    child.kill = jest.fn();
    if (!hang) {
      setImmediate(() => {
        if (spawnError) return child.emit('error', spawnError);
        child.stdout.emit('data', stdout);
        child.stderr.emit('data', stderr);
        return child.emit('close', code);
      });
    }
    return child;
  };
}
const make = (spawn, timeoutMs) => createPythonService({ pythonBin: 'python', scriptPath: 'x.py', spawn, timeoutMs });

test('resolves parsed JSON on exit code 0', async () => {
  const svc = make(fakeSpawn({ stdout: '{"analysis":{"regionCount":1}}' }));
  await expect(svc.process('in.png', 'out')).resolves.toEqual({ analysis: { regionCount: 1 } });
});

test('rejects with engine error code on non-zero exit', async () => {
  const svc = make(fakeSpawn({ stdout: '{"error":{"code":"UNREADABLE_IMAGE","message":"bad"}}', code: 1 }));
  await expect(svc.process('in.png', 'out')).rejects.toMatchObject({ code: 'UNREADABLE_IMAGE', status: 422 });
});

test('rejects when stdout is not JSON', async () => {
  const svc = make(fakeSpawn({ stdout: 'garbage' }));
  await expect(svc.process('in.png', 'out')).rejects.toMatchObject({ code: 'PROCESSING_FAILED' });
});

test('rejects when the Python binary cannot start', async () => {
  const svc = make(fakeSpawn({ spawnError: new Error('ENOENT') }));
  await expect(svc.process('in.png', 'out')).rejects.toMatchObject({ code: 'PROCESSING_FAILED' });
});

test('rejects and kills the child on timeout', async () => {
  const killed = jest.fn();
  const spawn = () => {
    const c = fakeSpawn({ hang: true })();
    c.kill = killed;
    return c;
  };
  const svc = make(spawn, 20);
  await expect(svc.process('in.png', 'out')).rejects.toMatchObject({ code: 'PROCESSING_FAILED' });
  expect(killed).toHaveBeenCalled();
});

test('passes arguments as an array (no shell string)', async () => {
  const spy = jest.fn(fakeSpawn({ stdout: '{}' }));
  await make(spy).process('a b.png', 'out dir');
  expect(spy).toHaveBeenCalledWith('python', ['x.py', '--input', 'a b.png', '--output-dir', 'out dir']);
});
