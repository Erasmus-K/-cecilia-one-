import { describe, expect, it } from 'vitest';
import { sanitizeRichHtml } from './sanitizeHtml.ts';

describe('sanitizeRichHtml', () => {
  it('strips script tags', () => {
    const out = sanitizeRichHtml('<p>Hi</p><script>alert(1)</script>');
    expect(out).not.toContain('script');
    expect(out).toContain('Hi');
  });

  it('keeps safe formatting', () => {
    const out = sanitizeRichHtml('<h2>Title</h2><p><strong>Bold</strong></p>');
    expect(out).toContain('<h2>');
    expect(out).toContain('<strong>');
  });
});
