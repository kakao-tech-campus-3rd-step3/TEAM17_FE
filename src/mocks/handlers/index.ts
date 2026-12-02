import { authHandlers } from './authHandlers';
import { feedHandlers } from './feedHandlers';
import { packHandlers } from './packHandlers';
import { uploadHandlers } from './uploadHandlers';

import type { RequestHandler } from 'msw';

export const handlers: RequestHandler[] = [
  ...authHandlers,
  ...packHandlers,
  ...feedHandlers,
  ...uploadHandlers,
];
