import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactSolver, particle } from '../src/lib/contact.js';

function make(x, z = 0) {
  const fruit = particle('test', () => .5);
  fruit.target.set(x, 0, z);
  fruit.radius = .25;
  return fruit;
}

test('a head-on collision separates both bodies and reverses closing velocities', () => {
  const a = make(-.26), b = make(.26);
  const step = contactSolver([a,b]);
  step(0);
  a.velocity.x = 4;
  b.velocity.x = -4;
  step(1/120);
  assert.ok(a.velocity.x < 0 && b.velocity.x > 0);
  assert.ok(b.position.x - a.position.x >= .5);
});

test('opposing paths keep their order even on coarse frames', () => {
  const a = make(-.6), b = make(.6);
  const step = contactSolver([a,b]);
  step(0);
  a.target.x = 1;
  b.target.x = -1;
  for (let i=0; i<15; i++) {
    step(1/24);
    assert.ok(b.position.x - a.position.x >= .5);
  }
});

test('the pouring stream separates silhouettes at different depths', () => {
  const a = make(-.1,1), b = make(.1,-1);
  const step = contactSolver([a,b]);
  step(0);
  assert.equal(b.position.x - a.position.x, .2);
  for (let i=1; i<=60; i++) step(1/60, false, 1-i/60);
  assert.ok(b.position.x - a.position.x >= .5);
});

test('a free body rebounds without displacing a bound helix node', () => {
  const a = make(0), b = make(.51);
  a.massInv = 0;
  const step = contactSolver([a,b]);
  step(0);
  b.velocity.x = -3;
  step(1/120);
  assert.equal(a.position.x, 0);
  assert.ok(b.velocity.x > 0);
});
