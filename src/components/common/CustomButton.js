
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

// Hauteur du rebord qui donne l'effet « bouton a presser »
const EDGE = 4;

// Separe les marges (appliquees au conteneur, sous le rebord)
// des autres styles (appliques au bouton lui-meme).
function splitStyle(style) {
  const flat = StyleSheet.flatten(style) || {};
  const outer = {};
  const inner = {};

  Object.keys(flat).forEach((key) => {
    if (key.startsWith('margin')) {
      outer[key] = flat[key];
    } else {
      inner[key] = flat[key];
    }
  });

  return { outer, inner };
}

// Variantes du Design System Atlantic Blue
const VARIANTS = {
  primary: {
    background: colors.primary,
    pressed: colors.primaryDark,
    border: colors.primary,
    text: colors.onPrimary,
    edge: colors.primaryEdge,
  },

  secondary: {
    background: colors.secondary,
    pressed: colors.darkBg,
    border: colors.secondary,
    text: colors.onDark,
    edge: '#050E1C',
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
    edge: '#7F1D1D',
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

  const hasEdge = Boolean(palette.edge) && !isInactive;

  const { outer, inner } = splitStyle(style);

  return (
    <View
      style={[
        fullWidth && styles.fullWidth,
        outer,
        hasEdge && {
          backgroundColor: palette.edge,
          borderRadius: styles.base.borderRadius,
          paddingBottom: EDGE,
        },
      ]}
    >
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

          // Le bouton descend sur son rebord quand on appuie
          pressed &&
            !isDisabled &&
            hasEdge && {
              transform: [{ translateY: EDGE }],
            },

          inner,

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
    minHeight: 54,
    borderRadius: 18,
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
    fontWeight: '800',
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
