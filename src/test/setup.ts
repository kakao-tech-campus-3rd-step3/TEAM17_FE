import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// findBy·waitFor의 기본 1초는 컴퓨터가 바쁠 때 화면 하나를 다 받기에 빠듯하다.
configure({ asyncUtilTimeout: 3000 });

afterEach(cleanup);
