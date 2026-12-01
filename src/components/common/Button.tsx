import type { ComponentPropsWithRef } from 'react';
import type { LinkProps } from 'react-router-dom';
import type { ButtonSize, ButtonVariant } from '@/components/common/Button.styles';

import { Label, Spinner, StyledButton, StyledLink } from '@/components/common/Button.styles';

type LookProps = {
  variant?: ButtonVariant;
  // variant가 'text'면 쓰지 않는다
  size?: ButtonSize;
};

export function Button({
  variant = 'solid',
  size = 'md',
  loading = false,
  // 폼 안에서 모르고 제출되지 않게 기본은 button이다
  type = 'button',
  disabled,
  children,
  ...rest
}: LookProps & { loading?: boolean } & ComponentPropsWithRef<'button'>) {
  return (
    <StyledButton
      {...rest}
      type={type}
      $variant={variant}
      $size={size}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      <Label $hidden={loading}>{children}</Label>
      {loading && <Spinner aria-hidden="true" />}
    </StyledButton>
  );
}

export function ButtonLink({ variant = 'solid', size = 'md', ...rest }: LookProps & LinkProps) {
  return <StyledLink {...rest} $variant={variant} $size={size} />;
}
