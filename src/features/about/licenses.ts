/** Open-source software in Pandora (generated from package.json dependencies, plus the native libraries). */

/** One library's notice. */
export interface License {
  name: string;
  /** SPDX id. */
  license: string;
  copyright: string;
}

/** Every library, JavaScript first, then native. */
export const LICENSES: License[] = [
  { name: "@expo-google-fonts/geist", license: "MIT AND OFL-1.1", copyright: "Copyright (c) 2020 Expo" },
  { name: "@expo-google-fonts/geist-mono", license: "MIT AND OFL-1.1", copyright: "Copyright (c) 2020 Expo" },
  { name: "@expo/ui", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "@lodev09/react-native-true-sheet", license: "MIT", copyright: "Copyright (c) 2026 lodev09" },
  { name: "@shopify/flash-list", license: "MIT", copyright: "Copyright 2022-present, Shopify Inc." },
  { name: "expo", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-audio", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-blur", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-clipboard", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-constants", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-device", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-file-system", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-font", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-glass-effect", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-haptics", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-image", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-linear-gradient", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-linking", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-router", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-screen-orientation", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-splash-screen", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-status-bar", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-symbols", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-system-ui", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-video", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "expo-web-browser", license: "MIT", copyright: "Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)" },
  { name: "react", license: "MIT", copyright: "Copyright (c) Meta Platforms, Inc. and affiliates." },
  { name: "react-native", license: "MIT", copyright: "Copyright (c) Meta Platforms, Inc. and affiliates." },
  { name: "react-native-gesture-handler", license: "MIT", copyright: "Copyright (c) 2016 Software Mansion <swmansion.com>" },
  { name: "react-native-mmkv", license: "MIT", copyright: "Copyright (c) 2021 Marc Rousavy" },
  { name: "react-native-nitro-modules", license: "MIT", copyright: "Copyright (c) 2024 Marc Rousavy @ Margelo" },
  { name: "react-native-reanimated", license: "MIT", copyright: "Copyright (c) 2016 Software Mansion <swmansion.com>" },
  { name: "react-native-safe-area-context", license: "MIT", copyright: "Copyright (c) 2019 Th3rd Wave" },
  { name: "react-native-screen-transitions", license: "MIT", copyright: "Copyright (c) 2025 Ed" },
  { name: "react-native-screens", license: "MIT", copyright: "Copyright (c) 2018 Software Mansion <swmansion.com>" },
  { name: "react-native-svg", license: "MIT", copyright: "Copyright (c) [2015-2016] [Horcrux]" },
  { name: "react-native-worklets", license: "MIT", copyright: "Copyright (c) 2024 nobody" },
  { name: "Google Tink", license: "Apache-2.0", copyright: "Copyright (c) Google LLC" },
  { name: "zip4j", license: "Apache-2.0", copyright: "Copyright (c) Srikanth Reddy Lingala" },
  { name: "Apache Commons Compress", license: "Apache-2.0", copyright: "Copyright (c) The Apache Software Foundation" },
  { name: "XZ for Java", license: "0BSD", copyright: "Lasse Collin, Igor Pavlov" },
  { name: "ZXing", license: "Apache-2.0", copyright: "Copyright (c) ZXing authors" },
  { name: "AndroidX (core, biometric)", license: "Apache-2.0", copyright: "Copyright (c) The Android Open Source Project" },
  { name: "Geist and Geist Mono", license: "OFL-1.1", copyright: "Copyright (c) 2023 Vercel, in collaboration with basement.studio" },
];

/** Short summary of each licence's terms, shown when a library is opened. */
export const LICENSE_TERMS: Record<string, string> = {
  MIT: 'Permission is granted, free of charge, to use, copy, modify, merge, publish and distribute the software, provided the copyright notice and this permission notice are kept.',
  'Apache-2.0': 'Licensed under the Apache License 2.0. You may use, modify and distribute the software under its terms; it comes without warranties or conditions of any kind.',
  'OFL-1.1': 'SIL Open Font License 1.1. The fonts may be used, bundled and redistributed with software; they may not be sold on their own.',
  '0BSD': 'Permission to use, copy, modify and distribute the software for any purpose, with or without fee, is granted.',
  'BSD-3-Clause': 'Redistribution and use in source and binary forms are permitted provided the copyright notice, conditions and disclaimer are kept.',
};
