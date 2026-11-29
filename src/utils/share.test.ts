import { afterEach, describe, expect, it, vi } from 'vitest';

import { sharePage } from '@/utils/share';

const input = { url: 'https://example.com/starterpack/1', title: '캠핑 입문 팩' };

describe('sharePage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('share가 있으면 제목과 주소로 부르고 shared를 돌려준다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { share });
    expect(await sharePage(input)).toBe('shared');
    expect(share).toHaveBeenCalledWith({ title: input.title, url: input.url });
  });

  it('share가 거절되면 failed', async () => {
    vi.stubGlobal('navigator', { share: vi.fn().mockRejectedValue(new Error('abort')) });
    expect(await sharePage(input)).toBe('failed');
  });

  it('share가 없고 clipboard가 되면 copied', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    expect(await sharePage(input)).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(input.url);
  });

  it('clipboard가 거절되면 failed', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error()) },
    });
    expect(await sharePage(input)).toBe('failed');
  });
});
