
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

// Variantes du Design System Atlantic Blue
const VARIANTS = {
  primary: {
    background: colors.primary,
    pressed: colors.primaryDark,
    border: colors.primary,
    text: colors.onPrimary,
  },

  secondary: {
    background: colors.secondary,
    pressed: colors.darkBg,
    border: colors.secondary,
    text: colors.onDark,
  },

  outline: {
    background: 'transparent',
    pressed: colors.primaryLight,
    border: colors.primary,
    text: colors.primary,
  },

  danger: {
    background: colors.error,
    pressed: '#991B1B',
    border: colors.error,
    text: colors.surface,
  },
};

/**
 * Bouton reutilisable CasaGo.
 * Design System : Atlantic Blue.
 */
export default function CustomButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  icon = null,
  fullWidth = true,
  style,
  textStyle,
  testID,
}) {
  const palette =
    VARIANTS[variant] || VARIANTS.primary;

  const isDisabled = disabled || loading;

  const isInactive = disabled && !loading;

  return (
    <View style={fullWidth && styles.fullWidth}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{
          disabled: isDisabled,
          busy: loading,
        }}
        disabled={isDisabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,

          {
            backgroundColor: palette.background,
            borderColor: palette.border,
          },

          pressed &&
            !isDisabled && {
              backgroundColor: palette.pressed,
            },

          style,

          isInactive && styles.disabled,
        ]}
      >
        <View
          style={[
            styles.content,
            loading && styles.hiddenContent,
          ]}
        >
          {icon}

          <Text
            style={[
              styles.label,
              {
                color: isInactive
                  ? colors.textMuted
                  : palette.text,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>

        {loading && (
          <View
            pointerEvents="none"
            style={styles.loadingOverlay}
          >
            <ActivityIndicator
              size="small"
              color={palette.text}
            />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,

    paddingVertical: spacing.ms,
    paddingHorizontal: spacing.lg,

    alignItems: 'center',
    justifyContent: 'center',
  },

  fullWidth: {
    alignSelf: 'stretch',
  },

  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    maxWidth: '100%',
  },

  label: {
    ...typography.button,
    textAlign: 'center',
    flexShrink: 1,
  },

  disabled: {
    backgroundColor: colors.border,
    borderColor: colors.border,
  },

  hiddenContent: {
    opacity: 0,
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
