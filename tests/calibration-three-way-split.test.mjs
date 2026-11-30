import test from 'node:test';
import assert from 'node:assert/strict';
import { playerPartition, allocateProportional, allocateWeighted } from '../tools/calibration-split.mjs';

function usernameFor(partition, prefix) {
  for (let index = 0; index < 100000; index++) {
    const name = prefix + index;
    if (playerPartition(name) === partition) return name;
  }
  throw new Error('Could not find deterministic ' + partition + ' fixture name');
}

test('three-way player partition is deterministic and case-insensitive', () => {
  assert.equal(playerPartition('PlayerOne'), playerPartition('playerone'));
  assert.equal(playerPartition('   '), null);
  for (const name of ['alice', 'bob', 'carol', 'dave']) {
    assert.ok(['train', 'validation', 'test'].includes(playerPartition(name)));
  }
});

test('player identities map to exactly one of train, validation and final test', () => {
  const trainA = usernameFor('train', 'trainA');
  const validationA = usernameFor('validation', 'validationA');
  const testA = usernameFor('test', 'testA');
  assert.equal(playerPartition(trainA), 'train');
  assert.equal(playerPartition(validationA), 'validation');
  assert.equal(playerPartition(testA), 'test');
  assert.notEqual(playerPartition(trainA), playerPartition(validationA));
  assert.notEqual(playerPartition(validationA), playerPartition(testA));
  assert.notEqual(playerPartition(trainA), playerPartition(testA));
});

test('stratified split allocation honors 60/20/20 targets within integer apportionment', () => {
  const allocation = allocateWeighted([
    { key: 'train', count: 60000 },
    { key: 'validation', count: 20000 },
    { key: 'test', count: 20000 },
  ], 10000, { train: 0.60, validation: 0.20, test: 0.20 });

  assert.equal(allocation.get('train'), 6000);
  assert.equal(allocation.get('validation'), 2000);
  assert.equal(allocation.get('test'), 2000);
  assert.equal([...allocation.values()].reduce((sum, value) => sum + value, 0), 10000);
});

test('proportional allocation can retain every populated stratum', () => {
  const allocation = allocateProportional([
    { key: 'a', count: 900 },
    { key: 'b', count: 60 },
    { key: 'c', count: 40 },
  ], 100);

  assert.equal([...allocation.values()].reduce((sum, value) => sum + value, 0), 100);
  assert.ok([...allocation.values()].every(value => value >= 1));
});
