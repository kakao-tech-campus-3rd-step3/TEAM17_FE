import { useId } from 'react';

import type { ComponentPropsWithRef } from 'react';

import { Count, ErrorText, Field, Foot, Label, Wrap } from '@/components/common/TextField.styles';

type TextFieldProps = {
  label: string;
  // true면 이름표를 화면에서 숨기고 화면 읽기에만 남긴다
  hideLabel?: boolean;
  // 빈 문자열과 undefined는 오류가 아니다
  error?: string;
  // 주면 입력칸 아래 오른쪽에 "글자수/한도"를 보인다. 입력을 막지는 않는다
  limit?: number;
  multiline?: boolean;
  value?: string;
} & Omit<ComponentPropsWithRef<'input'>, 'value'>;

export function TextField({
  label,
  hideLabel = false,
  error,
  limit,
  multiline = false,
  value,
  id,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;
  const countId = `${fieldId}-count`;
  const length = (value ?? '').length;
  const describedBy = [error && errorId, limit !== undefined && countId].filter(Boolean).join(' ');

  return (
    <Wrap>
      <Label htmlFor={fieldId} $hidden={hideLabel}>
        {label}
      </Label>
      <Field
        {...rest}
        as={multiline ? 'textarea' : 'input'}
        id={fieldId}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {(error || limit !== undefined) && (
        <Foot>
          {error && <ErrorText id={errorId}>{error}</ErrorText>}
          {limit !== undefined && (
            <Count id={countId} data-over={length > limit || undefined}>
              {length}/{limit}
            </Count>
          )}
        </Foot>
      )}
    </Wrap>
  );
}
