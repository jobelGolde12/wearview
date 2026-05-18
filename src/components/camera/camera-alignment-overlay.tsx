import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppTheme, Radius } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Adjust for bottom navigation bar (typically 80-100pts)
const BOTTOM_NAV_HEIGHT = 90;
const EFFECTIVE_HEIGHT = SCREEN_HEIGHT - BOTTOM_NAV_HEIGHT;

type CameraAlignmentOverlayProps = {
  isFitDetected: boolean;
  fitConfidence: number;
};

// Scale shirt to fit the screen while leaving space for navigation
const GUIDE_SCALE = Math.min(
  SCREEN_WIDTH / 360, 
  EFFECTIVE_HEIGHT / 780
);

// Enhanced proportions for a bigger, more prominent shirt shape with better anatomy
const HEAD_RADIUS = 58 * GUIDE_SCALE;
const HEAD_CENTER_Y = EFFECTIVE_HEIGHT * 0.22;
const NECK_Y = HEAD_CENTER_Y + HEAD_RADIUS;
const SHOULDER_Y = NECK_Y + 28 * GUIDE_SCALE; // Slightly lowered for better proportion
const SHOULDER_WIDTH = 240 * GUIDE_SCALE; // Increased for broader shoulders
const SLEEVE_LENGTH = 68 * GUIDE_SCALE; // Longer sleeves
const SLEEVE_WIDTH = 72 * GUIDE_SCALE; // Wider sleeves
const TORSO_TOP_Y = SHOULDER_Y;
const TORSO_BOTTOM_Y = EFFECTIVE_HEIGHT * 0.82;
const TORSO_WIDTH = 200 * GUIDE_SCALE; // Wider torso for better fit
const TORSO_HEIGHT = TORSO_BOTTOM_Y - TORSO_TOP_Y;
const CHEST_Y = SHOULDER_Y + 72 * GUIDE_SCALE;
const CHEST_WIDTH = 175 * GUIDE_SCALE; // Wider chest zone
const COLLAR_WIDTH = 38 * GUIDE_SCALE;
const COLLAR_HEIGHT = 18 * GUIDE_SCALE;

function HeadGuide({ isAligned }: { isAligned: boolean }) {
  const borderColor = isAligned ? AppTheme.colors.success : AppTheme.colors.accent;
  const fillColor = isAligned ? 'rgba(46, 204, 113, 0.12)' : 'rgba(0, 229, 255, 0.08)';
  
  return (
    <>
      <View
        style={[
          styles.headFill,
          {
            width: HEAD_RADIUS * 2,
            height: HEAD_RADIUS * 2,
            borderRadius: HEAD_RADIUS,
            top: HEAD_CENTER_Y - HEAD_RADIUS,
            left: SCREEN_WIDTH / 2 - HEAD_RADIUS,
            backgroundColor: fillColor,
          },
        ]}
      />
      <View
        style={[
          styles.headOutline,
          {
            width: HEAD_RADIUS * 2,
            height: HEAD_RADIUS * 2,
            borderRadius: HEAD_RADIUS,
            top: HEAD_CENTER_Y - HEAD_RADIUS,
            left: SCREEN_WIDTH / 2 - HEAD_RADIUS,
            borderColor,
          },
        ]}
      />
    </>
  );
}

function NeckGuide({ isAligned }: { isAligned: boolean }) {
  const borderColor = isAligned ? AppTheme.colors.success : AppTheme.colors.accent;
  return (
    <View
      style={[
        styles.neckLine,
        {
          width: COLLAR_WIDTH,
          height: COLLAR_HEIGHT,
          top: NECK_Y,
          left: SCREEN_WIDTH / 2 - COLLAR_WIDTH / 2,
          borderColor,
        },
      ]}
    />
  );
}

function ShirtBody({ isAligned }: { isAligned: boolean }) {
  const borderColor = isAligned ? AppTheme.colors.success : AppTheme.colors.accent;
  const fillColor = isAligned ? 'rgba(46, 204, 113, 0.08)' : 'rgba(0, 229, 255, 0.06)';
  const halfShoulder = SHOULDER_WIDTH / 2;
  const halfTorso = TORSO_WIDTH / 2;
  
  return (
    <>
      {/* Main shirt body fill */}
      <View
        style={[
          styles.shirtFill,
          {
            top: TORSO_TOP_Y,
            left: SCREEN_WIDTH / 2 - halfShoulder,
            width: SHOULDER_WIDTH,
            height: TORSO_HEIGHT,
            backgroundColor: fillColor,
          },
        ]}
      />
      
      {/* Main shirt outline */}
      <View
        style={[
          styles.shirtOutline,
          {
            top: TORSO_TOP_Y,
            left: SCREEN_WIDTH / 2 - halfShoulder,
            width: SHOULDER_WIDTH,
            height: TORSO_HEIGHT,
            borderTopLeftRadius: 20 * GUIDE_SCALE,
            borderTopRightRadius: 20 * GUIDE_SCALE,
            borderBottomLeftRadius: halfTorso > halfShoulder ? 0 : Radius.xl,
            borderBottomRightRadius: halfTorso > halfShoulder ? 0 : Radius.xl,
            borderColor,
          },
        ]}
      />
      
      {/* Tapered bottom section */}
      <View
        style={[
          styles.shirtBottomFill,
          {
            top: TORSO_TOP_Y + (TORSO_HEIGHT * 0.15),
            left: SCREEN_WIDTH / 2 - halfTorso,
            width: TORSO_WIDTH,
            height: TORSO_HEIGHT * 0.85,
            borderBottomLeftRadius: Radius.xl,
            borderBottomRightRadius: Radius.xl,
            backgroundColor: fillColor,
          },
        ]}
      />
      
      {/* Tapered bottom outline */}
      <View
        style={[
          styles.shirtBottomOutline,
          {
            top: TORSO_TOP_Y + (TORSO_HEIGHT * 0.15),
            left: SCREEN_WIDTH / 2 - halfTorso,
            width: TORSO_WIDTH,
            height: TORSO_HEIGHT * 0.85,
            borderBottomLeftRadius: Radius.xl,
            borderBottomRightRadius: Radius.xl,
            borderColor,
          },
        ]}
      />

      {/* Collar / V-neck detail */}
      <View
        style={[
          styles.collarDetail,
          {
            top: NECK_Y + COLLAR_HEIGHT - 4,
            left: SCREEN_WIDTH / 2 - COLLAR_WIDTH / 2 - 4,
            width: COLLAR_WIDTH + 8,
            height: COLLAR_HEIGHT + 6,
            borderColor,
          },
        ]}
      />
    </>
  );
}

function Sleeves({ isAligned }: { isAligned: boolean }) {
  const borderColor = isAligned ? AppTheme.colors.success : AppTheme.colors.accent;
  const fillColor = isAligned ? 'rgba(46, 204, 113, 0.08)' : 'rgba(0, 229, 255, 0.07)';
  const sleeveOffset = SHOULDER_WIDTH / 2;
  
  return (
    <>
      {/* Left sleeve */}
      <View
        style={[
          styles.sleeveFill,
          {
            top: SHOULDER_Y - 6 * GUIDE_SCALE,
            left: SCREEN_WIDTH / 2 - sleeveOffset - SLEEVE_LENGTH + 8 * GUIDE_SCALE,
            width: SLEEVE_LENGTH,
            height: SLEEVE_WIDTH,
            borderTopLeftRadius: 28 * GUIDE_SCALE,
            borderBottomLeftRadius: 24 * GUIDE_SCALE,
            backgroundColor: fillColor,
          },
        ]}
      />
      <View
        style={[
          styles.sleeveOutline,
          {
            top: SHOULDER_Y - 6 * GUIDE_SCALE,
            left: SCREEN_WIDTH / 2 - sleeveOffset - SLEEVE_LENGTH + 8 * GUIDE_SCALE,
            width: SLEEVE_LENGTH,
            height: SLEEVE_WIDTH,
            borderTopLeftRadius: 28 * GUIDE_SCALE,
            borderBottomLeftRadius: 24 * GUIDE_SCALE,
            borderColor,
          },
        ]}
      />
      
      {/* Right sleeve */}
      <View
        style={[
          styles.sleeveFill,
          {
            top: SHOULDER_Y - 6 * GUIDE_SCALE,
            right: SCREEN_WIDTH / 2 - sleeveOffset - SLEEVE_LENGTH + 8 * GUIDE_SCALE,
            left: undefined,
            width: SLEEVE_LENGTH,
            height: SLEEVE_WIDTH,
            borderTopRightRadius: 28 * GUIDE_SCALE,
            borderBottomRightRadius: 24 * GUIDE_SCALE,
            backgroundColor: fillColor,
          },
        ]}
      />
      <View
        style={[
          styles.sleeveOutline,
          {
            top: SHOULDER_Y - 6 * GUIDE_SCALE,
            right: SCREEN_WIDTH / 2 - sleeveOffset - SLEEVE_LENGTH + 8 * GUIDE_SCALE,
            left: undefined,
            width: SLEEVE_LENGTH,
            height: SLEEVE_WIDTH,
            borderTopRightRadius: 28 * GUIDE_SCALE,
            borderBottomRightRadius: 24 * GUIDE_SCALE,
            borderColor,
          },
        ]}
      />
    </>
  );
}

function ChestGuide({ isAligned }: { isAligned: boolean }) {
  const borderColor = isAligned ? AppTheme.colors.success : AppTheme.colors.accent;
  const fillColor = isAligned ? 'rgba(46, 204, 113, 0.08)' : 'rgba(0, 229, 255, 0.06)';
  
  return (
    <View
      style={[
        styles.chestZone,
        {
          width: CHEST_WIDTH,
          height: 88 * GUIDE_SCALE,
          top: CHEST_Y - 44 * GUIDE_SCALE,
          left: SCREEN_WIDTH / 2 - CHEST_WIDTH / 2,
          borderColor,
          borderRadius: Radius.lg,
          backgroundColor: fillColor,
        },
      ]}
    />
  );
}

function GlowPulse({ isActive }: { isActive: boolean }) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.5, { duration: 800 }), 
          withTiming(0.05, { duration: 800 })
        ),
        -1,
        true,
      );
    } else {
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [isActive, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const glowWidth = SHOULDER_WIDTH + 100 * GUIDE_SCALE;
  const glowHeight = TORSO_BOTTOM_Y - HEAD_CENTER_Y + HEAD_RADIUS + 100 * GUIDE_SCALE;

  return (
    <Animated.View
      style={[
        styles.glowPulse,
        {
          width: glowWidth,
          height: glowHeight,
          top: HEAD_CENTER_Y - HEAD_RADIUS - 50 * GUIDE_SCALE,
          left: SCREEN_WIDTH / 2 - glowWidth / 2,
          borderRadius: Radius.xl,
          backgroundColor: AppTheme.colors.success,
        },
        animatedStyle,
      ]}
    />
  );
}

function CenterLine() {
  return (
    <View
      style={[
        styles.centerLine,
        {
          top: NECK_Y,
          left: SCREEN_WIDTH / 2 - 1.5,
          height: TORSO_BOTTOM_Y - NECK_Y,
        },
      ]}
    />
  );
}

export function CameraAlignmentOverlay({ isFitDetected, fitConfidence }: CameraAlignmentOverlayProps) {
  const shoulderAligned = fitConfidence > 0.6;
  const torsoAligned = fitConfidence > 0.5;
  const headAligned = fitConfidence > 0.4;
  const chestAligned = fitConfidence > 0.55;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <GlowPulse isActive={isFitDetected} />

      <CenterLine />

      <HeadGuide isAligned={headAligned} />
      <NeckGuide isAligned={headAligned} />
      <ShirtBody isAligned={torsoAligned} />
      <Sleeves isAligned={shoulderAligned} />
      <ChestGuide isAligned={chestAligned} />

      <View style={styles.cornerGuides}>
        <View style={[styles.cornerMark, styles.topLeft]} />
        <View style={[styles.cornerMark, styles.topRight]} />
        <View style={[styles.cornerMark, styles.bottomLeft]} />
        <View style={[styles.cornerMark, styles.bottomRight]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headFill: {
    position: 'absolute',
  },
  headOutline: {
    position: 'absolute',
    borderWidth: 3,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  neckLine: {
    position: 'absolute',
    borderWidth: 2.5,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  shirtFill: {
    position: 'absolute',
  },
  shirtOutline: {
    position: 'absolute',
    borderWidth: 3,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  shirtBottomFill: {
    position: 'absolute',
  },
  shirtBottomOutline: {
    position: 'absolute',
    borderWidth: 3,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  collarDetail: {
    position: 'absolute',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopWidth: 2,
    borderBottomWidth: 0,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  sleeveFill: {
    position: 'absolute',
  },
  sleeveOutline: {
    position: 'absolute',
    borderWidth: 3,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  chestZone: {
    position: 'absolute',
    borderWidth: 2.5,
    borderStyle: 'dashed',
  },
  glowPulse: {
    position: 'absolute',
    shadowColor: AppTheme.colors.success,
    shadowOpacity: 0.6,
    shadowRadius: 35,
    shadowOffset: { width: 0, height: 0 },
  },
  centerLine: {
    position: 'absolute',
    width: 2.5,
    backgroundColor: 'rgba(0, 229, 255, 0.25)',
  },
  cornerGuides: {
    ...StyleSheet.absoluteFillObject,
  },
  cornerMark: {
    position: 'absolute',
    width: 45,
    height: 45,
    borderColor: AppTheme.colors.accent,
    opacity: 0.8,
  },
  topLeft: {
    top: 60,
    left: 16,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderTopLeftRadius: Radius.md,
  },
  topRight: {
    top: 60,
    right: 16,
    borderRightWidth: 3,
    borderTopWidth: 3,
    borderTopRightRadius: Radius.md,
  },
  bottomLeft: {
    bottom: BOTTOM_NAV_HEIGHT + 20,
    left: 16,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderBottomLeftRadius: Radius.md,
  },
  bottomRight: {
    bottom: BOTTOM_NAV_HEIGHT + 20,
    right: 16,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderBottomRightRadius: Radius.md,
  },
});