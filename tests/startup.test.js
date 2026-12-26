import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStartup } from '../src/lib/startup.js';

for (const last of ['film', 'dna', 'macro', 'globe']) {
  test('startup waits for ' + last + ' when it finishes last', () => {
    const load = createStartup();
    assert.equal(load.percent, 0);
    for (const asset of ['film', 'dna', 'macro', 'globe']) {
      if (asset !== last) load.report(asset);
    }
    load.report(last, .95);
    assert.ok(load.percent < 100);
    load.report(last);
    assert.equal(load.percent, 100);
  });
}

test('repeated progress and readiness events do not count twice', () => {
  const load = createStartup();
  load.report('film', .75);
  const current = load.percent;
  load.report('film', .5);
  assert.equal(load.percent, current);
  load.report('dna');
  load.report('macro');
  load.report('globe');
  load.report('dna');
  assert.ok(load.percent < 100);
  load.report('film');
  load.report('film');
  assert.equal(load.percent, 100);
});
