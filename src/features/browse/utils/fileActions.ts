/** Builds the selection bar and Actions sheet menus from the action catalogue. */

import type { IconName } from '@/components/ui/Icon';

import { FILE_ACTIONS, MULTI_ITEM_ACTIONS, QUICK_ACTIONS, READY_ACTIONS, SINGLE_ITEM_ACTIONS, type FileActionKey } from '../constants';
import type { DetailsAction } from '../types';

/** Callbacks for the actions a screen can perform; missing keys show as "Soon". */
export type FileActionHandlers = Partial<Record<FileActionKey, () => void>>;

/** A resolved button: what to draw and whether it can be pressed. */
export interface FileActionButton {
  key: FileActionKey;
  label: string;
  icon: IconName;
  destructive: boolean;
  /** Not built yet, or no handler: drawn dimmed. */
  disabled: boolean;
  onPress: () => void;
}

const noop = () => {};

/**
 * Resolves one action against what is ready and what the screen handles.
 *
 * @param key - Action to resolve.
 * @param handlers - The screen's callbacks.
 * @returns The button description.
 */
export function resolveAction(key: FileActionKey, handlers: FileActionHandlers): FileActionButton {
  const meta = FILE_ACTIONS[key];
  const handler = handlers[key];
  const enabled = READY_ACTIONS.has(key) && !!handler;
  return { key, label: meta.label, icon: meta.icon, destructive: !!meta.destructive, disabled: !enabled, onPress: handler ?? noop };
}

/**
 * Menus for the Actions sheet.
 *
 * @param count - Number of selected items (1 shows the single-item rows and Pin).
 * @param handlers - The screen's callbacks.
 * @returns `quick`: round buttons; `rows`: list rows (disabled rows say "Soon").
 */
export function buildSheetActions(count: number, handlers: FileActionHandlers): { quick: FileActionButton[]; rows: DetailsAction[] } {
  const quickKeys = count === 1 ? QUICK_ACTIONS : QUICK_ACTIONS.filter((k) => k !== 'pin');
  const rowKeys = count === 1 ? SINGLE_ITEM_ACTIONS : MULTI_ITEM_ACTIONS;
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
  return { quick: quickKeys.map((k) => resolveAction(k, handlers)), rows };
}
