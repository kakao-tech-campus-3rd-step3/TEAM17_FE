import { X } from 'lucide-react';
import { useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { getStoreName } from '@/utils/store';
import PriceInput from '@/components/packform/PriceInput';
import { emptyItem, PACK_LIMITS, SILENT } from '@/utils/packForm';

import type { KeyboardEvent } from 'react';
import type { Control, FieldErrors, UseFormRegister } from 'react-hook-form';
import type { PackFormValues } from '@/utils/packForm';

import {
  AddRow,
  Cell,
  ErrorText,
  Input,
  ItemHead,
  ItemRow,
  Items,
  LinkInput,
  PriceBox,
  RemoveRow,
  RowNumber,
} from '@/components/packform/PackForm.styles';

const shown = (message?: string) => (message && message !== SILENT ? message : undefined);

// 링크 칸이 초점 없이 보일 때의 짧은 이름: 아는 쇼핑몰이면 그 이름, 아니면 주소의 호스트, 주소가 아니면 원문.
const linkLabel = (url: string): string => {
  if (!url) return '';
  const store = getStoreName(url);
  if (store) return store;
  try {
    return new URL(url.trim()).host || url;
  } catch {
    return url;
  }
};

// 구성품 한 줄 = 이름 · 가격 · 링크(선택) · ×(팩 작성 설계 6.1).
// 가격 칸에서 Enter를 누르면 다음 줄 이름 칸으로 가고, 마지막 줄이면 새 줄을 만든다(30줄까지). 한글 조합 중 Enter는 무시한다.
export default function ItemRows({
  control,
  register,
  errors,
}: {
  control: Control<PackFormValues>;
  register: UseFormRegister<PackFormValues>;
  errors: FieldErrors<PackFormValues>;
}) {
  const { fields, append, remove, update } = useFieldArray({ control, name: 'items' });
  const [focusedLink, setFocusedLink] = useState<number | null>(null);
  const full = fields.length >= PACK_LIMITS.items;

  const addRow = () => {
    if (!full) append(emptyItem(), { focusName: `items.${fields.length}.name` });
  };

  const onPriceKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (index < fields.length - 1) {
      document.getElementById(`${fields[index + 1].id}-name`)?.focus();
    } else {
      addRow();
    }
  };

  const removeRow = (index: number) => {
    if (fields.length === 1) update(0, emptyItem());
    else remove(index);
  };

  return (
    <>
      <Items>
        <ItemHead aria-hidden="true">
          <span />
          <span>이름</span>
          <span>가격</span>
          <span>
            구매 링크<em>선택</em>
          </span>
          <span />
        </ItemHead>
        {fields.map((field, index) => {
          const rowErrors = errors.items?.[index];
          const nameError = shown(rowErrors?.name?.message);
          const priceError = shown(rowErrors?.price?.message);
          const linkError = shown(rowErrors?.linkUrl?.message);
          const n = index + 1;
          return (
            <ItemRow key={field.id}>
              <RowNumber aria-hidden="true">{n}</RowNumber>
              <Cell $area="name">
                <Input
                  id={`${field.id}-name`}
                  aria-label={`구성품 ${n} 이름`}
                  placeholder="이름"
                  aria-invalid={rowErrors?.name ? true : undefined}
                  maxLength={PACK_LIMITS.itemName}
                  {...register(`items.${index}.name`)}
                />
                {nameError && <ErrorText>{nameError}</ErrorText>}
              </Cell>
              <Cell $area="price">
                <Controller
                  control={control}
                  name={`items.${index}.price`}
                  render={({ field: price }) => (
                    <PriceBox>
                      <PriceInput
                        inputRef={price.ref}
                        name={price.name}
                        label={`구성품 ${n} 가격`}
                        invalid={Boolean(rowErrors?.price)}
                        value={price.value}
                        onChange={price.onChange}
                        onBlur={price.onBlur}
                        onKeyDown={(event) => onPriceKeyDown(event, index)}
                      />
                      <span aria-hidden="true">원</span>
                    </PriceBox>
                  )}
                />
                {priceError && <ErrorText>{priceError}</ErrorText>}
              </Cell>
              <Cell $area="link">
                <Controller
                  control={control}
                  name={`items.${index}.linkUrl`}
                  render={({ field: link }) => (
                    <LinkInput
                      ref={link.ref}
                      name={link.name}
                      aria-label={`구성품 ${n} 구매 링크`}
                      placeholder="구매 링크 (선택)"
                      aria-invalid={rowErrors?.linkUrl ? true : undefined}
                      inputMode="url"
                      value={focusedLink === index ? link.value : linkLabel(link.value)}
                      onFocus={() => setFocusedLink(index)}
                      onBlur={() => {
                        setFocusedLink(null);
                        link.onBlur();
                      }}
                      onChange={(event) => link.onChange(event.target.value)}
                    />
                  )}
                />
                {linkError && <ErrorText>{linkError}</ErrorText>}
              </Cell>
              <RemoveRow
                type="button"
                aria-label={`구성품 ${n} 빼기`}
                onClick={() => removeRow(index)}
              >
                <X size={16} aria-hidden="true" />
              </RemoveRow>
            </ItemRow>
          );
        })}
      </Items>
      <AddRow>
        <Button variant="outline" size="sm" disabled={full} onClick={addRow}>
          ＋ 구성품 더하기
        </Button>
      </AddRow>
    </>
  );
}
