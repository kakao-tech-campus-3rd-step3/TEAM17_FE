import { describe, expect, test } from 'vitest';

import { fitWithin } from '@/utils/image';

describe('fitWithin', () => {
  test('긴 변을 max에 맞추고 비율을 지킨다', () => {
    expect(fitWithin(4000, 3000, 1200)).toEqual({ width: 1200, height: 900 });
    expect(fitWithin(900, 1600, 1200)).toEqual({ width: 675, height: 1200 });
  });

  test('이미 작으면 그대로다', () => {
    expect(fitWithin(800, 600, 1200)).toEqual({ width: 800, height: 600 });
  });

  test('나눠 떨어지지 않으면 정수로 반올림한다', () => {
    expect(fitWithin(3000, 2001, 1200)).toEqual({ width: 1200, height: 800 });
  });
});
