import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { WELCOME_VALUES } from '../constants';
import { ValueItem } from './ValueItem';

/** Accordion of Welcome value propositions; at most one is open at a time. */
export function ValueList() {
  const [open, setOpen] = useState(-1);
  return (
    <View style={styles.list}>
      {WELCOME_VALUES.map((v, i) => (
        <ValueItem key={v.title} value={v} expanded={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 18, gap: 6 },
});
