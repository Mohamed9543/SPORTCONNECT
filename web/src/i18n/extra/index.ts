import { discoverKeys } from './discover';
import { bookingKeys } from './booking';
import { authKeys } from './auth';
import { adminKeys } from './admin';
import { coreKeys } from './core';
import type { LocaleBundle } from './types';

export const EXTRA_BUNDLES: LocaleBundle[] = [discoverKeys, bookingKeys, authKeys, adminKeys, coreKeys];
