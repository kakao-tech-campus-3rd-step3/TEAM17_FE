import { describe, expect, test } from 'vitest';

import { EXTERNAL_LINK_REL, toSafeExternalUrl } from './externalLink';

describe('toSafeExternalUrl', () => {
  test.each([
    ['javascript:alert(1)', null],
    ['data:text/html,<script>alert(1)</script>', null],
    ['ftp://a.com/x', null],
    ['coupang.com/x', null],
    ['', null],
    [null, null],
    [undefined, null],
    ['  https://a.com/x  ', 'https://a.com/x'],
    ['https:example.com', 'https://example.com/'],
    ['http://a.com/x?y=1', 'http://a.com/x?y=1'],
  ])('toSafeExternalUrl(%s) → %s', (raw, out) => {
    expect(toSafeExternalUrl(raw)).toBe(out);
  });
});

test('EXTERNAL_LINK_REL은 noopener noreferrer nofollow다', () => {
  expect(EXTERNAL_LINK_REL).toBe('noopener noreferrer nofollow');
});
