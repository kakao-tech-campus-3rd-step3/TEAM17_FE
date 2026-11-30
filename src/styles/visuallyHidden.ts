import { css } from 'styled-components';

// 화면에는 보이지 않고 화면 읽기에만 읽힌다.
export const visuallyHidden = css`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
`;
