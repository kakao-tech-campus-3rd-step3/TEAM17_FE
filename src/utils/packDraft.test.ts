// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';

import { clearPackDraft, loadPackDraft, savePackDraft } from '@/utils/packDraft';

import type { PackFormValues } from '@/utils/packForm';

const values: PackFormValues = {
  categoryId: 2,
  name: '쓰던 팩',
  description: '',
  hashtags: ['솔캠'],
  items: [{ name: '텐트', price: '69900', linkUrl: '' }],
};

beforeEach(() => localStorage.clear());

describe('packDraft', () => {
  test('회원별로 보관하고 다른 회원의 보관본은 읽지 않는다', () => {
    savePackDraft(1, values);
    expect(loadPackDraft(1)).toEqual(values);
    expect(loadPackDraft(2)).toBeNull();
    clearPackDraft(1);
    expect(loadPackDraft(1)).toBeNull();
  });

  test('깨진 JSON이나 모양이 다른 값이면 null', () => {
    savePackDraft(1, values);
    const key = Object.keys(localStorage)[0];
    localStorage.setItem(key, '{깨짐');
    expect(loadPackDraft(1)).toBeNull();
    localStorage.setItem(key, JSON.stringify({ name: 3, items: 'x' }));
    expect(loadPackDraft(1)).toBeNull();
  });
});
