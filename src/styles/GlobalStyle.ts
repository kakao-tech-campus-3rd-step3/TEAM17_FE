import { createGlobalStyle } from 'styled-components';
import 'pretendard/dist/web/static/pretendard.css';

import { color } from '@/styles/system';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body { 
    margin: 0; 
    line-height: 1.5;
    font-family: 'Pretendard', sans-serif;
     background-color: ${({ theme }) => theme.colors.background.default};
    color: ${({ theme }) => theme.colors.text.black};
  }

  img, picture { max-width: 100%; display: block; }
  button, input, textarea, select { font: inherit; }

  /* 키보드로 초점이 간 요소만 테두리를 그린다. 입력칸의 초점 모양은 입력칸이 정한다. */
  a:focus-visible,
  button:focus-visible,
  summary:focus-visible,
  [tabindex]:focus-visible {
    outline: 2px solid ${color.text};
    outline-offset: 2px;
  }
`;
