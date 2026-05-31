'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { categorize, parseThresholds, DEFAULT_THRESHOLDS } = require('../src/size.js');

test('categorize 使用默认阈值时的分档', () => {
  assert.equal(categorize(0), 'XS');
  assert.equal(categorize(9), 'XS');
  assert.equal(categorize(10), 'S');
  assert.equal(categorize(29), 'S');
  assert.equal(categorize(30), 'M');
  assert.equal(categorize(99), 'M');
  assert.equal(categorize(100), 'L');
  assert.equal(categorize(499), 'L');
  assert.equal(categorize(500), 'XL');
  assert.equal(categorize(5000), 'XL');
});

test('categorize 把负数 / NaN 归为 XS', () => {
  assert.equal(categorize(-5), 'XS');
  assert.equal(categorize(NaN), 'XS');
});

test('parseThresholds 解析合法配置', () => {
  assert.deepEqual(parseThresholds('XS=5,S=20,M=50,L=200'), { XS: 5, S: 20, M: 50, L: 200 });
});

test('parseThresholds 空输入回退到默认值', () => {
  assert.deepEqual(parseThresholds(''), DEFAULT_THRESHOLDS);
});

test('parseThresholds 忽略未知键与非法值', () => {
  const t = parseThresholds('XS=5,FOO=1,S=abc');
  assert.equal(t.XS, 5);
  assert.equal(t.S, DEFAULT_THRESHOLDS.S);
});

test('categorize 支持自定义阈值', () => {
  const t = parseThresholds('XS=5,S=20,M=50,L=200');
  assert.equal(categorize(4, t), 'XS');
  assert.equal(categorize(5, t), 'S');
  assert.equal(categorize(200, t), 'XL');
});
