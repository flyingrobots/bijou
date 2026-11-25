import { afterEach, describe, expect, it } from 'vitest';

import {
  stripAnsi,
  surfaceToString,
} from '@flyingrobots/bijou';

import { must, _resetDefaultContextForTesting, createTestContext } from '@flyingrobots/bijou/adapters/test';

import {
  createFramedApp,
  createNotificationState,
  dismissNotification,
  pushNotification,
  renderNotificationHistory,
  renderNotificationStack,
  tickNotifications,
} from '../../../packages/bijou-tui/src/index.js';

import { normalizeViewOutput } from '../../../packages/bijou-tui/src/view-output.js';

export {
  _resetDefaultContextForTesting,
  afterEach,
  createFramedApp,
  createNotificationState,
  createTestContext,
  describe,
  dismissNotification,
  expect,
  it,
  must,
  normalizeViewOutput,
  pushNotification,
  renderNotificationHistory,
  renderNotificationStack,
  stripAnsi,
  surfaceToString,
  tickNotifications,
};

export {
  BOX_DRAWING_RE,
  CONSTRAINED_MODES,
  NOTIFICATION_STORIES,
  VISUAL_MODES,
  getStory,
  mustFrameMsg,
  renderNotificationVariantText,
  runFrameCommand,
} from './notification-system-family-audit.test-support.part01.js';

export type { SaveModel, SaveMsg } from './notification-system-family-audit.test-support.part01.js';

export { makeNotificationPage } from './notification-system-family-audit.test-support.part02.js';
