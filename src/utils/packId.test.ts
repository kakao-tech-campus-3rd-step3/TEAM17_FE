import { describe, expect, test } from 'vitest';

import { parsePackId } from './packId';

describe('parsePackId', () => {
  test('0으로 시작하지 않는 양의 정수를 팩 id로 읽는다', () => {
    expect(parsePackId('1')).toBe(1);
    expect(parsePackId('42')).toBe(42);
  });

  // Number()는 이런 값도 숫자로 읽는다. 같은 팩이 여러 주소를 갖지 않게 모두 없는 팩으로 본다.
  test.each([undefined, '', '0', '01', '1e0', ' 1', '1 ', '+1', '-1', '1.5', '1.0', '0x1', 'abc'])(
    '%j는 팩 id가 아니다',
    (raw) => {
      expect(parsePackId(raw)).toBeNull();
    }
  );
});
