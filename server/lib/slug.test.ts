import { describe, expect, it } from 'vitest';
import { slugifyTitle } from './slug.ts';

describe('slugifyTitle', () => {
  it('lowercases and hyphenates', () => {
    expect(slugifyTitle('Hello World')).toBe('hello-world');
  });

  it('strips special characters', () => {
    expect(slugifyTitle('Sudd Wetland — Press Release')).toBe('sudd-wetland-press-release');
  });
});
