import { CameraView, type CameraType, useCameraPermissions } from 'expo-camera';
import { Camera, FlipHorizontal2, ImagePlus, Layers2, ScanLine, Shirt, Sparkles } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FrostCard } from '@/components/wearview/frost-card';
import { ScreenBackground } from '@/components/wearview/screen-background';
import { WearViewText } from '@/components/wearview/wearview-text';
import { AppTheme, Radius, Spacing } from '@/constants/theme';
import { runMockFittingPipeline } from '@/features/ai-models/mock-fitting-pipeline';
import { persistCapturedFrame } from '@/services/offline-storage/capture-storage';
import { useCameraStore } from '@/store/use-camera-store';
import { useFittingStore } from '@/store/use-fitting-store';

const overlaySteps = [
  { icon: ScanLine, label: 'Torso mask', value: 'active' },
  { icon: Sparkles, label: 'Pose anchors', value: 'tracking' },
  { icon: Shirt, label: 'Garment fit', value: 'mocked' },
  { icon: Layers2, label: 'AR overlay', value: 'composited' },
] as const;

export default function CameraScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [permission, requestPermission] = useCameraPermissions();
  const [isSaving, setIsSaving] = useState(false);
  const setLatestCapture = useCameraStore((state) => state.setLatestCapture);
  const setPipelineMetrics = useCameraStore((state) => state.setPipelineMetrics);
  const addSession = useFittingStore((state) => state.addSession);

  const capturePreview = async () => {
    if (!cameraRef.current || isSaving) {
      return;
    }

    try {
      setIsSaving(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
      });

      if (!photo?.uri) {
        throw new Error('No capture URI returned.');
      }

      const pipeline = runMockFittingPipeline({
        imageUri: photo.uri,
        preferredCamera: facing,
      });

      const record = await persistCapturedFrame({
        imageUri: photo.uri,
        pipeline,
      });

      setLatestCapture(record.imageUri);
      setPipelineMetrics(pipeline.metrics);
      addSession(record);
      Alert.alert('Session saved', 'The fitting preview was stored locally on this device.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown capture error';
      Alert.alert('Capture failed', message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!permission) {
    return (
      <ScreenBackground>
        <SafeAreaView style={styles.centered}>
          <ActivityIndicator color={AppTheme.colors.accent} />
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenBackground>
        <SafeAreaView style={styles.permissionLayout}>
          <FrostCard style={styles.permissionCard}>
            <Camera color={AppTheme.colors.accent} size={28} strokeWidth={2.2} />
            <WearViewText variant="sectionTitle">Camera permission required</WearViewText>
            <WearViewText variant="bodySm" color={AppTheme.colors.textSecondary}>
              WearView opens directly into the live fitting flow, so camera access is required to
              render previews and local captures.
            </WearViewText>
            <Pressable onPress={requestPermission} style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}>
              <WearViewText variant="button">Grant camera access</WearViewText>
            </Pressable>
          </FrostCard>
        </SafeAreaView>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.cameraShell}>
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} />

          <View pointerEvents="none" style={styles.overlayFrame}>
            <View style={styles.scanHeader}>
              <WearViewText variant="eyebrow" color={AppTheme.colors.accent}>
                Live fitting session
              </WearViewText>
              <WearViewText variant="mono">mode={facing} device={Platform.OS}</WearViewText>
            </View>

            <View style={styles.frameGuides}>
              <View style={[styles.guideCorner, styles.topLeft]} />
              <View style={[styles.guideCorner, styles.topRight]} />
              <View style={[styles.guideCorner, styles.bottomLeft]} />
              <View style={[styles.guideCorner, styles.bottomRight]} />
            </View>

            <FrostCard style={styles.metricsPanel}>
              {overlaySteps.map(({ icon: Icon, label, value }) => (
                <View key={label} style={styles.metricRow}>
                  <View style={styles.metricLabel}>
                    <Icon color={AppTheme.colors.accent} size={16} strokeWidth={2.2} />
                    <WearViewText variant="label">{label}</WearViewText>
                  </View>
                  <WearViewText variant="mono">{value}</WearViewText>
                </View>
              ))}
            </FrostCard>
          </View>
        </View>

        <View style={styles.controls}>
          <Pressable onPress={() => setFacing((current) => (current === 'front' ? 'back' : 'front'))} style={({ pressed }) => [styles.controlButton, pressed && styles.buttonPressed]}>
            <FlipHorizontal2 color={AppTheme.colors.text} size={18} strokeWidth={2.2} />
            <WearViewText variant="label">Flip</WearViewText>
          </Pressable>

          <Pressable onPress={capturePreview} style={({ pressed }) => [styles.captureButton, pressed && styles.buttonPressed]}>
            {isSaving ? (
              <ActivityIndicator color={AppTheme.colors.text} />
            ) : (
              <>
                <ImagePlus color={AppTheme.colors.text} size={20} strokeWidth={2.2} />
                <WearViewText variant="button">Capture look</WearViewText>
              </>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionLayout: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  permissionCard: {
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  cameraShell: {
    flex: 1,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    backgroundColor: '#030712',
  },
  overlayFrame: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  scanHeader: {
    gap: Spacing.xs,
  },
  frameGuides: {
    flex: 1,
  },
  guideCorner: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderColor: AppTheme.colors.accent,
  },
  topLeft: {
    top: Spacing.xxxl,
    left: Spacing.md,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderTopLeftRadius: Radius.lg,
  },
  topRight: {
    top: Spacing.xxxl,
    right: Spacing.md,
    borderRightWidth: 3,
    borderTopWidth: 3,
    borderTopRightRadius: Radius.lg,
  },
  bottomLeft: {
    bottom: Spacing.xxl,
    left: Spacing.md,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderBottomLeftRadius: Radius.lg,
  },
  bottomRight: {
    bottom: Spacing.xxl,
    right: Spacing.md,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderBottomRightRadius: Radius.lg,
  },
  metricsPanel: {
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  metricLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  controls: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  controlButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  captureButton: {
    flex: 1.5,
    minHeight: 56,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: AppTheme.colors.primary,
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.colors.primary,
    marginTop: Spacing.sm,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
});
