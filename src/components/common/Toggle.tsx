import type { ComponentPropsWithRef } from 'react';

import { Group, Option, Pill } from '@/components/common/Toggle.styles';

type ToggleProps = { pressed: boolean } & ComponentPropsWithRef<'button'>;

export function TogglePill({ pressed, type = 'button', ...rest }: ToggleProps) {
  return <Pill {...rest} type={type} aria-pressed={pressed} />;
}

// aria-label은 부르는 쪽이 준다.
export function SegmentedGroup(props: ComponentPropsWithRef<'div'>) {
  return <Group role="group" {...props} />;
}

export function SegmentedOption({ pressed, type = 'button', ...rest }: ToggleProps) {
  return <Option {...rest} type={type} aria-pressed={pressed} />;
}
