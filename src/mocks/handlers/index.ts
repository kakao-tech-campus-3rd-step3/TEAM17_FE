import { feedHandlers } from './feedHandlers';
import { packHandlers } from './packHandlers';

import type { RequestHandler } from 'msw';

export const handlers: RequestHandler[] = [...packHandlers, ...feedHandlers];
