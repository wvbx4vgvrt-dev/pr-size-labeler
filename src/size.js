'use strict';

// 五档体积,从小到大。
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// 各档的"上界(不含)":改动行数 < XS 为 XS,< S 为 S … >= L 的为 XL。
const DEFAULT_THRESHOLDS = { XS: 10, S: 30, M: 100, L: 500 };

/**
 * 解析形如 "XS=10,S=30,M=100,L=500" 的阈值配置。
 * 非法的键 / 值会被忽略,缺省项回退到默认值。
 * @param {string} spec
 * @returns {{XS:number,S:number,M:number,L:number}}
 */
function parseThresholds(spec) {
  const result = { ...DEFAULT_THRESHOLDS };
  if (!spec) return result;
  for (const part of String(spec).split(',')) {
    const [rawKey, rawVal] = part.split('=');
    if (!rawKey || rawVal === undefined) continue;
    const key = rawKey.trim().toUpperCase();
    const val = Number(rawVal.trim());
    if (Object.prototype.hasOwnProperty.call(DEFAULT_THRESHOLDS, key) && Number.isFinite(val)) {
      result[key] = val;
    }
  }
  return result;
}

/**
 * 根据改动行数返回体积档位。
 * @param {number} changedLines
 * @param {object} thresholds
 * @returns {'XS'|'S'|'M'|'L'|'XL'}
 */
function categorize(changedLines, thresholds = DEFAULT_THRESHOLDS) {
  const n = Math.max(0, Number(changedLines) || 0);
  if (n < thresholds.XS) return 'XS';
  if (n < thresholds.S) return 'S';
  if (n < thresholds.M) return 'M';
  if (n < thresholds.L) return 'L';
  return 'XL';
}

module.exports = { SIZES, DEFAULT_THRESHOLDS, parseThresholds, categorize };
