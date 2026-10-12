import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/feedback/Toast';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { useTextViewer } from '../hooks/useTextViewer';
import { useViewerFileActions } from '../hooks/useViewerFileActions';
import { MAX_TEXT_BYTES } from '../services/textFile';
import { CodeView } from './CodeView';
import { DocumentTopBar } from './DocumentTopBar';
import { MarkdownView } from './MarkdownView';
import { RoundToggle } from './RoundToggle';
import { TextEditor } from './TextEditor';
import { FindBar } from './FindBar';
import { TextStatusBar } from './TextStatusBar';
import { TextToolbar } from './TextToolbar';
import { ViewerUnavailable } from './ViewerUnavailable';

/** Text / code viewer (TextViewer artboard): numbered, highlighted lines with wrap, find and edit. */
export function TextViewer({ path }: { path: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const t = useTextViewer(path);
  const f = useViewerFileActions(path);
  const bottomInset = insets.bottom + 104;
  const { load } = t;

  const position = t.finding && t.query ? (t.matches.order.length ? `${Math.min(t.matchIndex + 1, t.matches.order.length)} / ${t.matches.order.length}` : '0') : '';

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.ground, paddingTop: insets.top }]}>
      <DocumentTopBar title={t.name} subtitle={t.subtitle} subtitleColor={t.dirty ? theme.colors.warning : undefined}>
        {t.markdown && !t.editing && (
          <RoundToggle icon="eye" accessibilityLabel={t.preview ? 'Show source' : 'Preview formatting'} pressed={t.preview} onPress={load?.ok ? t.togglePreview : undefined} />
        )}
        {!t.preview && (
          <RoundToggle icon="search" accessibilityLabel="Find in file" pressed={t.finding} onPress={load?.ok && !t.editing ? t.toggleFind : undefined} />
        )}
        <RoundToggle icon="share" accessibilityLabel="Share" onPress={f.share} />
        <RoundToggle icon="openWith" accessibilityLabel="Open with" onPress={t.openWith} />
        {f.trash && <RoundToggle icon="trash" accessibilityLabel="Move to Trash" onPress={f.trash} destructive />}
      </DocumentTopBar>
      {t.finding && <FindBar label="Find in file" query={t.query} onChange={t.setQuery} position={position} onPrev={t.prevMatch} onNext={t.nextMatch} />}

      {load && !load.ok && (
        <ViewerUnavailable
          title={load.reason === 'tooLarge' ? 'Too large to preview' : "Can't read this file"}
          message={
            load.reason === 'tooLarge'
              ? `It's ${formatBytes(load.size)}; Pandora previews text up to ${formatBytes(MAX_TEXT_BYTES)}.`
              : 'It may have been moved, or Pandora no longer has access to it.'
          }
          onOpenWith={t.openWith}
        />
      )}
      {load?.ok && t.preview && <MarkdownView text={load.text} bottomInset={bottomInset} />}
      {load?.ok && !t.preview && (
        <>
          {!t.editing && <TextToolbar wrap={t.wrap} onToggleWrap={t.toggleWrap} language={t.language} lineEnding={t.lineEnding} />}
          {t.editing ? (
            <TextEditor value={t.draft} onChange={t.setDraft} bottomInset={bottomInset} />
          ) : (
            <CodeView
              lines={t.lines}
              code={t.code}
              wrap={t.wrap}
              line={t.line}
              onSelectLine={t.setLine}
              matches={t.matches.byLine}
              focusLine={t.focusLine}
              bottomInset={bottomInset}
            />
          )}
          <TextStatusBar
            editing={t.editing}
            line={t.line + 1}
            error={t.saveError ? "Couldn't save" : undefined}
            canEdit={t.canEdit}
            onToggleEdit={t.toggleEdit}
          />
        </>
      )}
      <Toast message={f.toast} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
