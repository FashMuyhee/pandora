/** Builds the selection bar and Actions sheet menus from the action catalogue. */

import type { IconName } from '@/components/ui/Icon';

import {
  CONTEXTUAL_ACTIONS,
  FILE_ACTIONS,
  MULTI_ITEM_ACTIONS,
  QUICK_ACTIONS,
  READY_ACTIONS,
  SINGLE_ITEM_ACTIONS,
  TOGGLE_ACTIONS,
  type FileActionKey,
} from '../constants';
import type { DetailsAction } from '../types';

/** Callbacks for the actions a screen can perform; missing keys show as "Soon". */
export type FileActionHandlers = Partial<Record<FileActionKey, () => void>>;

/** Toggle actions that are currently on (e.g. the item is already pinned). */
export type ActiveActions = ReadonlySet<FileActionKey>;

/** A resolved button: what to draw and whether it can be pressed. */
export interface FileActionButton {
  key: FileActionKey;
  label: string;
  icon: IconName;
  destructive: boolean;
  /** Not built yet, or no handler: drawn dimmed. */
  disabled: boolean;
  /** Switches on and off; runs in place instead of after the sheet closes. */
  toggle: boolean;
  /** For toggles: currently on (label is then e.g. "Pinned"). */
  active: boolean;
  onPress: () => void;
}

const noop = () => {};

/**
 * Resolves one action against what is ready and what the screen handles.
 *
 * @param key - Action to resolve.
 * @param handlers - The screen's callbacks.
 * @param active - Toggle actions that are on.
 * @returns The button description.
 */
export function resolveAction(key: FileActionKey, handlers: FileActionHandlers, active: ActiveActions = new Set()): FileActionButton {
  const meta = FILE_ACTIONS[key];
  const handler = handlers[key];
  const enabled = READY_ACTIONS.has(key) && !!handler;
  const on = active.has(key);
  return {
    key,
    label: on && meta.activeLabel ? meta.activeLabel : meta.label,
    icon: meta.icon,
    destructive: !!meta.destructive,
    disabled: !enabled,
    toggle: TOGGLE_ACTIONS.has(key),
    active: on,
    onPress: handler ?? noop,
  };
}

/**
 * Menus for the Actions sheet.
 *
 * @param count - Number of selected items (1 shows the single-item rows and Pin).
 * @param handlers - The screen's callbacks.
 * @param active - Toggle actions that are on (Pin on an already pinned item).
 * @returns `quick`: round buttons; `rows`: list rows (disabled rows say "Soon").
 */
export function buildSheetActions(
  count: number,
  handlers: FileActionHandlers,
  active?: ActiveActions,
): { quick: FileActionButton[]; rows: DetailsAction[] } {
  const quickKeys = count === 1 ? QUICK_ACTIONS : QUICK_ACTIONS.filter((k) => k !== 'pin');
  const rowKeys = (count === 1 ? SINGLE_ITEM_ACTIONS : MULTI_ITEM_ACTIONS).filter((k) => !CONTEXTUAL_ACTIONS.has(k) || handlers[k]);
  const rows = rowKeys.map((key): DetailsAction => {
    const action = resolveAction(key, handlers);
    return {
      label: key === 'delete' ? 'Move to Trash' : key === 'rename' && count > 1 ? 'Batch rename' : action.label,
      icon: action.icon,
      onPress: action.onPress,
      destructive: action.destructive,
      disabled: action.disabled,
      hint: action.disabled ? 'Soon' : key === 'delete' ? '30 days' : FILE_ACTIONS[key].hint,
    };
  });
  return { quick: quickKeys.map((k) => resolveAction(k, handlers, active)), rows };
}
