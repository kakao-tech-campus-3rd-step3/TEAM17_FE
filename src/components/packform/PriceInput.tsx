import { useLayoutEffect, useRef } from 'react';

import { formatPrice, PACK_LIMITS } from '@/utils/packForm';

import type { KeyboardEvent, Ref } from 'react';

import { Input } from '@/components/packform/PackForm.styles';

const countDigits = (text: string) => text.replace(/\D/g, '').length;

// 커서 오른쪽에 숫자가 k개 남는 가장 왼쪽 자리(넣은 숫자 바로 뒤).
// 앞의 0이 털려 숫자가 줄면("0,023" → "23") k를 남은 숫자 수로 줄여 커서를 맨 앞에 둔다.
const caretFor = (formatted: string, digitsRight: number) => {
  const k = Math.min(digitsRight, countDigits(formatted));
  for (let p = 0; p <= formatted.length; p += 1) {
    if (countDigits(formatted.slice(p)) === k) return p;
  }
  return formatted.length;
};

// 가격 칸(팩 작성 설계 6.1). 값은 숫자만 들고 화면에는 쉼표를 넣어 보인다.
// 쉼표가 들어가고 빠져도 커서는 넣은 숫자 바로 뒤에 남고, 쉼표 바로 뒤의 Backspace는 그 앞 숫자를 지운다.
// 8자리(1억 원 미만)를 넘기는 입력은 받지 않는다.
export default function PriceInput({
  value,
  onChange,
  onBlur,
  onKeyDown,
  inputRef,
  name,
  label,
  invalid,
}: {
  value: string;
  onChange: (digits: string) => void;
  onBlur: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  inputRef: Ref<HTMLInputElement>;
  name: string;
  label: string;
  invalid: boolean;
}) {
  const own = useRef<HTMLInputElement | null>(null);
  const pendingDigitsRight = useRef<number | null>(null);
  const formatted = formatPrice(value);

  useLayoutEffect(() => {
    const input = own.current;
    if (pendingDigitsRight.current === null || !input || document.activeElement !== input) return;
    const caret = caretFor(formatted, pendingDigitsRight.current);
    input.setSelectionRange(caret, caret);
    pendingDigitsRight.current = null;
  });

  const change = (raw: string, caret: number) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length > PACK_LIMITS.priceDigits) return;
    pendingDigitsRight.current = countDigits(raw.slice(caret));
    onChange(digits === '' ? '' : String(Number(digits)));
  };

  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const at = input.selectionStart ?? 0;
    if (
      event.key === 'Backspace' &&
      at === input.selectionEnd &&
      at > 1 &&
      input.value[at - 1] === ','
    ) {
      event.preventDefault();
      change(input.value.slice(0, at - 2) + input.value.slice(at - 1), at - 2);
      return;
    }
    onKeyDown(event);
  };

  return (
    <Input
      ref={(node) => {
        own.current = node;
        if (typeof inputRef === 'function') inputRef(node);
        else if (inputRef) (inputRef as { current: HTMLInputElement | null }).current = node;
      }}
      name={name}
      aria-label={label}
      aria-invalid={invalid || undefined}
      inputMode="numeric"
      placeholder="가격"
      value={formatted}
      onChange={(event) =>
        change(event.target.value, event.target.selectionStart ?? event.target.value.length)
      }
      onBlur={onBlur}
      onKeyDown={keyDown}
    />
  );
}
