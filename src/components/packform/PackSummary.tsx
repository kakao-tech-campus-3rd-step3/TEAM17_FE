import { useId } from 'react';
import { useWatch } from 'react-hook-form';

import { isBlankItem } from '@/utils/packForm';
import { getStoreNames } from '@/utils/store';

import type { Control } from 'react-hook-form';
import type { PackFormValues } from '@/utils/packForm';

import { Summary } from '@/components/packform/PackForm.styles';

// 실시간 합계(팩 작성 설계 6.1). 가격이 빈 줄은 0원으로 세고, 빈 줄은 개수에서 뺀다.
export default function PackSummary({ control }: { control: Control<PackFormValues> }) {
  const titleId = useId();
  const items = useWatch({ control, name: 'items' }).filter((item) => !isBlankItem(item));
  const total = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const stores = getStoreNames(items).length;

  return (
    <Summary aria-labelledby={titleId}>
      <h2 id={titleId}>합계</h2>
      <strong>{total.toLocaleString('ko-KR')}원</strong>
      <p>
        구성품 {items.length}개 · 구매처 {stores}곳
      </p>
    </Summary>
  );
}
