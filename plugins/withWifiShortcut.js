const fs = require('fs');
const path = require('path');
const { AndroidConfig, withAndroidManifest, withStringsXml, withDangerousMod } = require('@expo/config-plugins');

/**
 * Adds a launcher long-press shortcut that opens Wi-Fi transfer.
 *
 * Writes a static shortcut (res/xml/pandora_shortcuts.xml + an icon), registers it on the main
 * activity, and points it at the `pandora://wifi` deep link that `redirectSystemPath` routes to
 * the Wi-Fi screen. Everything is generated at prebuild time so it survives Continuous Native
 * Generation.
 *
 * @param {import('@expo/config-plugins').ExportedConfig} config - The Expo config.
 * @returns {import('@expo/config-plugins').ExportedConfig} The config with the shortcut applied.
 */
module.exports = function withWifiShortcut(config) {
  config = withShortcutStrings(config);
  config = withShortcutManifest(config);
  config = withShortcutResources(config);
  return config;
};

/** The vector drawable used for the shortcut icon (a Wi-Fi glyph). */
const ICON_XML = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
  <path
      android:fillColor="#00000000"
      android:strokeColor="#FFFFFFFF"
      android:strokeWidth="2.1"
      android:strokeLineCap="round"
      android:strokeLineJoin="round"
      android:pathData="M2,9a15,15 0,0 1,20 0 M5,12.5a10,10 0,0 1,14 0 M8.5,16a5,5 0,0 1,7 0 M12,19.5h.01" />
</vector>
`;

/** Builds the shortcuts resource, which references the app id so the explicit intent resolves. */
function shortcutsXml(pkg) {
  return `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
  <shortcut
      android:shortcutId="wifi-transfer"
      android:enabled="true"
      android:icon="@drawable/pandora_ic_wifi_shortcut"
      android:shortcutShortLabel="@string/pandora_shortcut_wifi_short"
      android:shortcutLongLabel="@string/pandora_shortcut_wifi_long">
    <intent
        android:action="android.intent.action.VIEW"
        android:targetPackage="${pkg}"
        android:targetClass="${pkg}.MainActivity"
        android:data="pandora://wifi" />
  </shortcut>
</shortcuts>
`;
}

/** Adds the shortcut's labels to strings.xml (untranslated). */
function withShortcutStrings(config) {
  return withStringsXml(config, (cfg) => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [
        { $: { name: 'pandora_shortcut_wifi_short', translatable: 'false' }, _: 'Wi-Fi transfer' },
        { $: { name: 'pandora_shortcut_wifi_long', translatable: 'false' }, _: 'Share files over Wi-Fi' },
      ],
      cfg.modResults,
    );
    return cfg;
  });
}

/** Registers the shortcuts resource on the launcher (main) activity. */
function withShortcutManifest(config) {
  return withAndroidManifest(config, (cfg) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(cfg.modResults);
    activity['meta-data'] = activity['meta-data'] ?? [];
    const exists = activity['meta-data'].some((m) => m.$?.['android:name'] === 'android.app.shortcuts');
    if (!exists) {
      activity['meta-data'].push({ $: { 'android:name': 'android.app.shortcuts', 'android:resource': '@xml/pandora_shortcuts' } });
    }
    return cfg;
  });
}

/** Writes the shortcuts resource and its icon into the generated Android project. */
function withShortcutResources(config) {
  const pkg = config.android?.package;
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      if (!pkg) throw new Error('withWifiShortcut: android.package must be set');
      const res = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res');
      write(path.join(res, 'xml'), 'pandora_shortcuts.xml', shortcutsXml(pkg));
      write(path.join(res, 'drawable'), 'pandora_ic_wifi_shortcut.xml', ICON_XML);
      return cfg;
    },
  ]);
}

/** Writes `contents` to `dir/name`, creating `dir` if needed. */
function write(dir, name, contents) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), contents);
}
