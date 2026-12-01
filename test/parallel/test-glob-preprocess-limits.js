'use strict';

require('../common');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const tmpdir = require('../common/tmpdir');

tmpdir.refresh();

// Each `**/..` pair doubles the number of patterns it expands to. Past the
// limit, compiling is an error rather than an unbounded expansion.
const unit = '**/../a/b';
const moderate = Array(10).fill(unit).join('/');
assert.deepStrictEqual(fs.globSync(moderate, { cwd: tmpdir.path }), []);

const pathological = Array(30).fill(unit).join('/');
assert.throws(
  () => fs.globSync(pathological, { cwd: tmpdir.path }),
  RangeError,
);
assert.throws(() => path.matchesGlob('a/b', pathological), RangeError);

// Below the limit, `**/..` is still expanded, so the `..` is matched.
assert.ok(path.matchesGlob('x/a/b/y/c/d', '**/../a/b/**/../c/d'));
assert.ok(!path.matchesGlob('x/a/b/y/e/d', '**/../a/b/**/../c/d'));

// A row with `**` is not merged into a row that lacks it.
assert.ok(path.matchesGlob('x/y', '{**/x,x/y}'));
assert.ok(!path.matchesGlob('x/z', '{**/x,x/y}'));

// Large sets are deduplicated without a pairwise compare, and still match.
assert.ok(path.matchesGlob('x/5', '{x,*}/{0..999}'));
assert.ok(path.matchesGlob('y/999', '{x,*}/{0..999}'));
assert.ok(!path.matchesGlob('.y/5', '{x,*}/{0..999}'));
