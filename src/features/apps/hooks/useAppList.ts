import type { InstalledApp } from 'pandora-core';
import { useCallback, useMemo, useState } from 'react';

import { useToast } from '@/components/feedback/useToast';
import { displayPath } from '@/features/access/utils/volumes';

import { SORT_CYCLE, type AppSort, type AppTab } from '../constants';
import { backupApk, uninstallApp } from '../services/appActions';
import { listSummary, visibleApps } from '../utils/apps';
import { useInstalledApps } from './useInstalledApps';

/**
 * The App manager list (AppManager artboard): user / system tabs, search, sort, one expanded
 * row, and the row actions (backup, uninstall).
 *
 * @returns `apps` (null while reading), `tab` / `setTab` with `counts`, `query` / `setQuery`,
 *   `searching` / `toggleSearch`, `sort` / `nextSort`, `expanded` / `toggleExpanded`,
 *   `summary`, `usageAccess`, `backup(app)`, `uninstall(app)`, `busy` (package being backed up)
 *   and `toast`.
 */
export function useAppList() {
  const { apps, usageAccess } = useInstalledApps();
  const [tab, setTab] = useState<AppTab>('user');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [sort, setSort] = useState<AppSort>('size');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();

  const all = useMemo(() => apps ?? [], [apps]);
  const inTab = useMemo(() => all.filter((a) => a.system === (tab === 'system')), [all, tab]);
  const shown = useMemo(() => (apps ? visibleApps(apps, tab, query, sort) : null), [apps, tab, query, sort]);

  const backup = useCallback(
    async (app: InstalledApp) => {
      setBusy(app.packageName);
      const path = await backupApk(app.packageName);
      setBusy(null);
      toast.show(path ? `Saved to ${displayPath(path)}` : `Couldn't back up ${app.label}`);
    },
    [toast],
  );

  return {
    apps: shown,
    tab,
    setTab: (next: AppTab) => {
      setTab(next);
      setExpanded(null);
    },
    counts: { user: all.filter((a) => !a.system).length, system: all.filter((a) => a.system).length },
    query,
    setQuery,
    searching,
    toggleSearch: () => {
      setSearching((s) => !s);
      setQuery('');
    },
    sort,
    nextSort: () => setSort((s) => SORT_CYCLE[(SORT_CYCLE.indexOf(s) + 1) % SORT_CYCLE.length]!),
    expanded,
    toggleExpanded: (pkg: string) => setExpanded((e) => (e === pkg ? null : pkg)),
    summary: apps ? listSummary(inTab, sort, tab) : 'Reading installed apps…',
    usageAccess,
    backup: (app: InstalledApp) => void backup(app),
    uninstall: (app: InstalledApp) => {
      if (!uninstallApp(app.packageName)) toast.show(`Couldn't uninstall ${app.label}`);
    },
    busy,
    toast: toast.message,
  };
}
