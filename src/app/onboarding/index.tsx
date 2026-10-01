import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/controls';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

// Collage from the Welcome artboard (x, y, height on a 390 px canvas; tiles are 118 wide).
const TILES = [
  { src: require('@/assets/images/onboarding/photo-1.jpg'), x: 10, y: -44, h: 196 },
  { src: require('@/assets/images/onboarding/photo-2.jpg'), x: 10, y: 162, h: 150 },
  { src: require('@/assets/images/onboarding/photo-3.jpg'), x: 10, y: 322, h: 150 },
  { src: require('@/assets/images/onboarding/photo-4.jpg'), x: 136, y: -12, h: 150 },
  { src: require('@/assets/images/onboarding/photo-5.jpg'), x: 136, y: 148, h: 200 },
  { src: require('@/assets/images/onboarding/photo-6.jpg'), x: 136, y: 358, h: 140 },
  { src: require('@/assets/images/onboarding/photo-7.jpg'), x: 262, y: -62, h: 172 },
  { src: require('@/assets/images/onboarding/photo-8.jpg'), x: 262, y: 120, h: 150 },
  { src: require('@/assets/images/onboarding/photo-9.jpg'), x: 262, y: 280, h: 200 },
];

const VALUES: { title: string; sub: string; more: string; icon: IconName }[] = [
  {
    title: 'See everything at a glance',
    sub: 'Photos, videos, docs and storage',
    more: 'Home shows every volume, category and recent file the moment you open it.',
    icon: 'grid',
  },
  {
    title: 'Free up space safely',
    sub: 'Deletes go to Trash first, for 30 days',
    more: 'Clean finds duplicates and large files. You review everything before it goes.',
    icon: 'clean',
  },
  {
    title: 'Private by design',
    sub: 'Works offline, nothing is tracked',
    more: 'No account, no analytics. Cloud features only run when you say so.',
    icon: 'lock',
  },
];

/** Welcome (Welcome.dc.html), step 1 of 3. */
export default function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scale = width / 390;
  const [open, setOpen] = useState(-1);
  const collageHeight = 450 * scale;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.ground }}>
      <View aria-hidden style={{ position: 'absolute', left: 0, top: 0, right: 0, height: collageHeight, overflow: 'hidden' }}>
        {TILES.map((t, i) => (
          <Image
            key={i}
            source={t.src}
            contentFit="cover"
            style={{
              position: 'absolute',
              left: t.x * scale,
              top: t.y * scale,
              width: 118 * scale,
              height: t.h * scale,
              borderRadius: 22,
            }}
          />
        ))}
        <LinearGradient
          colors={[`${theme.colors.ground}00`, `${theme.colors.ground}D9`, theme.colors.ground]}
          locations={[0, 0.55, 1]}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 250 * scale }}
        />
      </View>

      <View style={{ position: 'absolute', top: insets.top + 20, right: 24 }}>
        <View style={{ backgroundColor: theme.isDark ? 'rgba(10,10,12,0.7)' : 'rgba(255,255,255,0.86)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
          <Text variant="mono" accessibilityLabel="Step 1 of 3">
            1 / 3
          </Text>
        </View>
      </View>

      <View style={{ flex: 1, marginTop: 352 * scale, paddingHorizontal: 24, paddingBottom: insets.bottom + 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: theme.colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 12px 28px ${theme.colors.accent}59`,
            }}
          >
            <Icon name="logo" size={26} color={theme.isDark ? theme.colors.onPrimary : '#FFFFFF'} strokeWidth={2.2} />
          </View>
          <Text variant="display" style={{ fontSize: 44, lineHeight: 48, letterSpacing: -2 }} accessibilityRole="header">
            Pandora
          </Text>
        </View>
        <Text variant="title" style={{ fontSize: 22, lineHeight: 28, letterSpacing: -0.5, marginTop: 16 }}>
          Every file on your phone, calm and in order.
        </Text>

        <View style={{ marginTop: 18, gap: 6 }}>
          {VALUES.map((v, i) => {
            const on = open === i;
            return (
              <Animated.View key={v.title} layout={theme.reduceMotion ? undefined : LinearTransition.springify().damping(30).stiffness(260)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: on }}
                  onPress={() => setOpen(on ? -1 : i)}
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    alignItems: 'flex-start',
                    paddingVertical: 6,
                    paddingHorizontal: 8,
                    marginLeft: -8,
                    borderRadius: 16,
                    backgroundColor: on ? theme.colors.surface : 'transparent',
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: theme.colors.border,
                      backgroundColor: on ? theme.colors.accentSoft : theme.colors.surface,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={v.icon} size={18} color={on ? theme.colors.accent : theme.colors.text} />
                  </View>
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
                      {v.title}
                    </Text>
                    <Text variant="subhead" tone="secondary">
                      {v.sub}
                    </Text>
                    {on && (
                      <Animated.View entering={theme.reduceMotion ? undefined : FadeIn.duration(220)}>
                        <Text variant="caption" tone="tertiary" style={{ lineHeight: 17 }}>
                          {v.more}
                        </Text>
                      </Animated.View>
                    )}
                  </View>
                  <View style={{ marginTop: 10, transform: [{ rotate: on ? '180deg' : '0deg' }] }}>
                    <Icon name="chevronDown" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        <View style={{ marginTop: 'auto', gap: 12 }}>
          <Button label="Get started" icon="arrowRight" height={58} onPress={() => router.push('/onboarding/access')} />
          <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            No account. No ads. Your files never leave your phone unless you send them.
          </Text>
        </View>
      </View>
    </View>
  );
}
