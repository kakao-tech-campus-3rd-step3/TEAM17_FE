import 'styled-components';
import { theme } from '@/styles/theme';

type AppTheme = typeof theme;

declare module 'styled-components' {
  // 모듈 확장은 interface여야 해서 빈 인터페이스 규칙을 끈다
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppTheme {}
}
