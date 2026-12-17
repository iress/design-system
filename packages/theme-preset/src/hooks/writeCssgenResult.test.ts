import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { writeCssgenResult } from './writeCssgenResult';

describe('writeCssgenResult', () => {
  let dir: string;
  let path: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'ids-cssgen-'));
    path = join(dir, 'styles.css');
    writeFileSync(path, '.a{}');
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('writes the changed CSS to the file Panda wrote', () => {
    const result = writeCssgenResult({ content: '.a{}', path }, '.b{}');

    expect(result).toBe('.b{}');
    expect(readFileSync(path, 'utf8')).toBe('.b{}');
  });

  it('returns the changed CSS without writing when there is no path', () => {
    const result = writeCssgenResult({ content: '.a{}' }, '.b{}');

    expect(result).toBe('.b{}');
    expect(readFileSync(path, 'utf8')).toBe('.a{}');
  });

  it('leaves the file alone when the hook made no changes', () => {
    expect(
      writeCssgenResult({ content: '.a{}', path }, undefined),
    ).toBeUndefined();
    expect(writeCssgenResult({ content: '.a{}', path }, '.a{}')).toBe('.a{}');
    expect(readFileSync(path, 'utf8')).toBe('.a{}');
  });
});
