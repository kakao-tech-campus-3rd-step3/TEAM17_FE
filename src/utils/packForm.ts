import { z } from 'zod';

import { getHobbyById } from '@/constants/categories';
import { toSafeExternalUrl } from '@/utils/externalLink';

import type { PackRequest, StarterPack } from '@/types/StarterPack';

// 팩 올리기·고치기의 입력 규칙(팩 작성 설계 5.2). 폼과 테스트가 같이 쓴다.
// 가격은 입력칸 글자 그대로(숫자만, 쉼표 없이) 들고, 보낼 때 숫자로 바꾼다.
export type PackFormItem = { name: string; price: string; linkUrl: string };
export type PackFormValues = {
  categoryId: number | null;
  name: string;
  description: string;
  items: PackFormItem[];
  hashtags: string[];
};

export const PACK_LIMITS = {
  name: 40,
  description: 200,
  items: 30,
  itemName: 60,
  priceDigits: 8,
  tags: 10,
  tagLength: 15,
} as const;

export const PACK_MESSAGES = {
  category: '취미를 골라 주세요',
  name: '팩 이름을 적어 주세요',
  noItems: '구성품을 하나 이상 적어 주세요',
  itemName: '이름을 적어 주세요',
  itemPrice: '가격을 적어 주세요',
  itemLink: '주소가 올바르지 않아요',
} as const;

// 문구 없이 실패시키는 표시. zod는 빈 문구를 기본 문구로 바꾸므로 이 값을 쓰고, 화면은 이 값이면 문구를 그리지 않는다.
export const SILENT = 'silent';

const TAG_PATTERN = /^[가-힣a-zA-Z0-9]+$/;

export const emptyItem = (): PackFormItem => ({ name: '', price: '', linkUrl: '' });

export const emptyPackForm = (): PackFormValues => ({
  categoryId: null,
  name: '',
  description: '',
  items: [emptyItem()],
  hashtags: [],
});

// 이름·가격·링크가 모두 빈 줄은 없는 줄로 본다.
export const isBlankItem = (item: PackFormItem): boolean =>
  !item.name.trim() && !item.price.trim() && !item.linkUrl.trim();

// 숫자만 남기고 앞의 0을 정리하고 8자리까지(1억 원 미만).
export const digitsOnly = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, PACK_LIMITS.priceDigits);
  return digits === '' ? '' : String(Number(digits));
};

export const formatPrice = (digits: string): string =>
  digits === '' ? '' : Number(digits).toLocaleString('ko-KR');

// 넘침처럼 입력칸이 막거나 글자 수 표시가 알리는 규칙은 문구 없이(SILENT) 실패시킨다.
export const packFormSchema = z
  .object({
    categoryId: z.number().nullable(),
    name: z.string(),
    description: z.string(),
    items: z.array(z.object({ name: z.string(), price: z.string(), linkUrl: z.string() })),
    hashtags: z.array(z.string()),
  })
  .superRefine((values, ctx) => {
    const fail = (path: (string | number)[], message: string = SILENT) =>
      ctx.addIssue({ code: 'custom', path, message });

    if (values.categoryId === null || !getHobbyById(values.categoryId))
      fail(['categoryId'], PACK_MESSAGES.category);

    const name = values.name.trim();
    if (!name) fail(['name'], PACK_MESSAGES.name);
    else if (name.length > PACK_LIMITS.name) fail(['name']);

    if (values.description.trim().length > PACK_LIMITS.description) fail(['description']);

    // 빈 줄을 뺀 뒤 세되, 오류의 경로는 화면의 원래 줄 번호다.
    const filled = values.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !isBlankItem(item));
    if (filled.length === 0) fail(['items'], PACK_MESSAGES.noItems);
    if (filled.length > PACK_LIMITS.items) fail(['items']);

    filled.forEach(({ item, index }) => {
      const itemName = item.name.trim();
      if (!itemName) fail(['items', index, 'name'], PACK_MESSAGES.itemName);
      else if (itemName.length > PACK_LIMITS.itemName) fail(['items', index, 'name']);

      if (!/^\d+$/.test(item.price)) fail(['items', index, 'price'], PACK_MESSAGES.itemPrice);
      else if (item.price.length > PACK_LIMITS.priceDigits) fail(['items', index, 'price']);

      if (item.linkUrl.trim() && toSafeExternalUrl(item.linkUrl) === null)
        fail(['items', index, 'linkUrl'], PACK_MESSAGES.itemLink);
    });

    const tags = values.hashtags;
    const tagsOk =
      tags.length <= PACK_LIMITS.tags &&
      new Set(tags).size === tags.length &&
      tags.every((tag) => tag.length <= PACK_LIMITS.tagLength && TAG_PATTERN.test(tag));
    if (!tagsOk) fail(['hashtags']);
  }) as unknown as z.ZodType<PackFormValues, PackFormValues>;

// 검사를 통과한 폼 값을 서버 본문으로 바꾼다. 빈 줄은 빼고, 링크는 정리된 주소로 보낸다.
export const toPackRequest = (values: PackFormValues, mainImageUrl: string): PackRequest => ({
  categoryId: values.categoryId ?? 0,
  name: values.name.trim(),
  description: values.description.trim(),
  mainImageUrl,
  items: values.items
    .filter((item) => !isBlankItem(item))
    .map((item) => ({
      name: item.name.trim(),
      price: Number(item.price),
      linkUrl: toSafeExternalUrl(item.linkUrl) ?? '',
    })),
  hashtagNames: values.hashtags,
});

// 고치기 화면의 초기값. 가격이 없는 예전 품목은 빈 가격이라 저장하려면 채워야 한다.
export const fromPack = (pack: StarterPack): PackFormValues => ({
  categoryId: pack.categoryId,
  name: pack.name,
  description: pack.description ?? '',
  items: pack.items.map((item) => ({
    name: item.name,
    price: item.price == null ? '' : String(item.price),
    linkUrl: item.linkUrl ?? '',
  })),
  hashtags: pack.hashtags.map((tag) => tag.hashtagName),
});
