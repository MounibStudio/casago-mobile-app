import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/**
 * Apparition douce d'un bloc : il glisse de quelques pixels vers le haut
 * en devenant visible. Utilise l'API Animated de React Native (aucune
 * dependance) et le thread natif.
 *
 * Si l'utilisateur a active « Reduire les animations », le bloc
 * apparait immediatement.
 *
 * @param {number} delay   Delai avant l'animation (ms), pour les cascades
 * @param {number} offset  Distance parcourue (px) ; 0 = fondu seul
 * @param {number} duration Duree (ms)
 */
export default function FadeInView({
  children,
  delay = 0,
  offset = 18,
  duration = 550,
  style,
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation = null;
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (cancelled) return;

        if (reduceMotion) {
          progress.setValue(1);
          return;
        }

        animation = Animated.timing(progress, {
          toValue: 1,
          duration,
          delay,
          easing: Easing.bezier(0.2, 0.8, 0.2, 1),
          useNativeDriver: Platform.OS !== 'web',
        });
        animation.start();
      });

    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [delay, duration, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offset, 0],
  });

  return (
    <Animated.View
      style={[
        style,
        { opacity: progress, transform: [{ translateY }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}
