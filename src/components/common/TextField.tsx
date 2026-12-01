import { useId, useState } from 'react';

import type { ChangeEvent, ComponentPropsWithRef } from 'react';

import { Count, ErrorText, Field, Foot, Label, Wrap } from '@/components/common/TextField.styles';

type CommonProps = {
  label: string;
  // true면 이름표를 화면에서 숨기고 화면 읽기에만 남긴다
  hideLabel?: boolean;
  // 빈 문자열과 undefined는 오류가 아니다
  error?: string;
  // 주면 입력칸 아래 오른쪽에 "글자수/한도"를 보인다. 입력을 막지는 않는다
  limit?: number;
  value?: string;
};

type TextFieldProps =
  | (CommonProps & { multiline?: false } & Omit<ComponentPropsWithRef<'input'>, 'value'>)
  | (CommonProps & { multiline: true } & Omit<ComponentPropsWithRef<'textarea'>, 'value'>);

type AnyChange = ChangeEvent<HTMLInputElement & HTMLTextAreaElement>;

export function TextField(props: TextFieldProps) {
  const { label, hideLabel = false, error, limit, multiline = false, value, id, ...rest } = props;
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;
  const countId = `${fieldId}-count`;

  // value를 주지 않은 입력칸은 입력할 때마다 길이를 따로 센다.
  const [typedLength, setTypedLength] = useState(String(rest.defaultValue ?? '').length);
  const length = value !== undefined ? value.length : typedLength;
  const onChange = (event: AnyChange) => {
    setTypedLength(event.target.value.length);
    (rest.onChange as ((event: AnyChange) => void) | undefined)?.(event);
  };

  const describedBy = [error && errorId, limit !== undefined && countId].filter(Boolean).join(' ');

  return (
    <Wrap>
      <Label htmlFor={fieldId} $hidden={hideLabel}>
        {label}
      </Label>
      <Field
        {...(rest as ComponentPropsWithRef<'input'>)}
        as={multiline ? 'textarea' : 'input'}
        id={fieldId}
        value={value}
        onChange={onChange}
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
