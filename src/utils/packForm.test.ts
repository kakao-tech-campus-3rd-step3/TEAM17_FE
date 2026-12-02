import { describe, expect, test } from 'vitest';

import {
  digitsOnly,
  formatPrice,
  fromPack,
  packFormSchema,
  SILENT,
  toPackRequest,
} from '@/utils/packForm';

import type { PackFormValues } from '@/utils/packForm';
import type { StarterPack } from '@/types/StarterPack';

const ok: PackFormValues = {
  categoryId: 2,
  name: '솔로 캠핑',
  description: '',
  hashtags: [],
  items: [{ name: '텐트', price: '69900', linkUrl: '' }],
};

const issues = (values: PackFormValues) =>
  packFormSchema.safeParse(values).error?.issues.map((i) => [i.path.join('.'), i.message]) ?? [];
const passes = (values: PackFormValues) => packFormSchema.safeParse(values).success;

describe('packFormSchema', () => {
  test('필수만 채우면 통과하고, 0원 품목도 된다', () => {
    expect(issues(ok)).toEqual([]);
    expect(passes({ ...ok, items: [{ name: '텐트', price: '0', linkUrl: '' }] })).toBe(true);
  });

  test('취미·팩 이름이 없으면 그 칸에 문구', () => {
    expect(issues({ ...ok, categoryId: null, name: '   ' })).toEqual([
      ['categoryId', '취미를 골라 주세요'],
      ['name', '팩 이름을 적어 주세요'],
    ]);
    expect(issues({ ...ok, categoryId: 999 })).toEqual([['categoryId', '취미를 골라 주세요']]);
  });

  test('팩 이름 40자는 통과, 41자는 실패(문구 없이 넘침), 설명 200자 통과 201자 실패', () => {
    expect(passes({ ...ok, name: 'a'.repeat(40) })).toBe(true);
    expect(issues({ ...ok, name: 'a'.repeat(41) })).toEqual([['name', SILENT]]);
    expect(passes({ ...ok, description: 'a'.repeat(200) })).toBe(true);
    expect(passes({ ...ok, description: 'a'.repeat(201) })).toBe(false);
  });

  test('모두 빈 줄은 빼고 보고, 남는 줄이 없으면 구성품 문구', () => {
    const blank = { name: ' ', price: '', linkUrl: '' };
    expect(issues({ ...ok, items: [ok.items[0], blank] })).toEqual([]);
    expect(issues({ ...ok, items: [blank, blank] })).toEqual([
      ['items', '구성품을 하나 이상 적어 주세요'],
    ]);
  });

  test('이름이나 가격만 빈 줄은 그 칸 경로에 문구', () => {
    expect(
      issues({ ...ok, items: [ok.items[0], { name: '매트', price: '', linkUrl: '' }] })
    ).toEqual([['items.1.price', '가격을 적어 주세요']]);
    expect(issues({ ...ok, items: [{ name: '', price: '100', linkUrl: '' }] })).toEqual([
      ['items.0.name', '이름을 적어 주세요'],
    ]);
  });

  test('품목 이름 60자 통과 61자 실패, 가격 99999999 통과 100000000 실패', () => {
    const item = (name: string, price: string) => ({
      ...ok,
      items: [{ name, price, linkUrl: '' }],
    });
    expect(passes(item('a'.repeat(60), '1'))).toBe(true);
    expect(passes(item('a'.repeat(61), '1'))).toBe(false);
    expect(passes(item('a', '99999999'))).toBe(true);
    expect(passes(item('a', '100000000'))).toBe(false);
  });

  test('링크: 빈 값과 https 주소는 통과, javascript:와 "naver"는 "주소가 올바르지 않아요"', () => {
    const link = (linkUrl: string) => ({ ...ok, items: [{ name: 'a', price: '1', linkUrl }] });
    expect(passes(link(''))).toBe(true);
    expect(passes(link('https://www.coupang.com/vp/products/1'))).toBe(true);
    expect(issues(link('javascript:alert(1)'))).toEqual([
      ['items.0.linkUrl', '주소가 올바르지 않아요'],
    ]);
    expect(issues(link('naver'))).toEqual([['items.0.linkUrl', '주소가 올바르지 않아요']]);
  });

  test('구성품 30줄 통과, 31줄 실패', () => {
    const rows = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ name: `품목${i}`, price: '1', linkUrl: '' }));
    expect(passes({ ...ok, items: rows(30) })).toBe(true);
    expect(passes({ ...ok, items: rows(31) })).toBe(false);
  });

  test('해시태그: 10개까지, 15자까지, 한글·영어·숫자만, 중복 없음', () => {
    expect(passes({ ...ok, hashtags: Array.from({ length: 10 }, (_, i) => `태그${i}`) })).toBe(
      true
    );
    expect(passes({ ...ok, hashtags: Array.from({ length: 11 }, (_, i) => `태그${i}`) })).toBe(
      false
    );
    expect(passes({ ...ok, hashtags: ['a'.repeat(16)] })).toBe(false);
    expect(passes({ ...ok, hashtags: ['솔로#캠핑'] })).toBe(false);
    expect(passes({ ...ok, hashtags: ['캠핑', '캠핑'] })).toBe(false);
  });
});

describe('toPackRequest', () => {
  test('빈 줄을 빼고, 가격은 숫자로, 링크는 정리된 주소로, 앞뒤 공백을 뺀다', () => {
    expect(
      toPackRequest(
        {
          ...ok,
          name: ' 솔로 ',
          description: ' 설명 ',
          hashtags: ['솔캠'],
          items: [
            { name: ' 텐트 ', price: '69900', linkUrl: ' https://www.decathlon.co.kr/p ' },
            { name: '', price: '', linkUrl: '' },
          ],
        },
        ''
      )
    ).toEqual({
      categoryId: 2,
      name: '솔로',
      description: '설명',
      mainImageUrl: '',
      hashtagNames: ['솔캠'],
      items: [{ name: '텐트', price: 69900, linkUrl: 'https://www.decathlon.co.kr/p' }],
    });
  });
});

describe('가격 글자', () => {
  test('digitsOnly는 숫자만 남기고 앞의 0을 정리하고 8자리까지, formatPrice는 쉼표를 넣는다', () => {
    expect(digitsOnly('₩69,900원 ')).toBe('69900');
    expect(digitsOnly('000123')).toBe('123');
    expect(digitsOnly('0')).toBe('0');
    expect(digitsOnly('')).toBe('');
    expect(digitsOnly('123456789')).toBe('12345678');
    expect(formatPrice('69900')).toBe('69,900');
    expect(formatPrice('')).toBe('');
  });
});

describe('fromPack', () => {
  test('팩을 폼 값으로, 가격 없는 품목은 빈 가격', () => {
    const pack = {
      categoryId: 2,
      name: '솔로',
      description: '설명',
      hashtags: [{ id: 1, hashtagName: '솔캠' }],
      items: [
        { name: '텐트', linkUrl: 'https://a.com/', price: 69900 },
        { name: '매트', linkUrl: '' },
      ],
    } as unknown as StarterPack;
    expect(fromPack(pack)).toEqual({
      categoryId: 2,
      name: '솔로',
      description: '설명',
      hashtags: ['솔캠'],
      items: [
        { name: '텐트', price: '69900', linkUrl: 'https://a.com/' },
        { name: '매트', price: '', linkUrl: '' },
      ],
    });
  });
});
