import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Variantes de couleur disponibles pour `CustomButton`.
 * `outline` est transparent avec une bordure, les autres sont pleins.
 */
const VARIANTS = {
  primary: {
    background: colors.primary,
    border: colors.primary,
    text: colors.surface,
  },
  secondary: {
    background: colors.accent,
    border: colors.accent,
    text: colors.surface,
  },
  outline: {
    background: 'transparent',
    border: colors.primary,
    text: colors.primary,
  },
  danger: {
    background: colors.error,
    border: colors.error,
    text: colors.surface,
  },
};

/**
 * Bouton principal de CasaGo (connexion, recherche, actions des écrans).
 *
 * @param {object} props
 * @param {string} props.title Libellé du bouton
 * @param {() => void} props.onPress Callback du clic
 * @param {boolean} [props.loading] Affiche un spinner et désactive le bouton
 * @param {boolean} [props.disabled] Désactive le bouton
 * @param {'primary'|'secondary'|'outline'|'danger'} [props.variant]
 * @param {React.ReactNode} [props.icon] Icône affichée avant le libellé
 * @param {boolean} [props.fullWidth] Occupe toute la largeur disponible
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
  const palette = VARIANTS[variant] || VARIANTS.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: palette.background, borderColor: palette.border },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.label, { color: palette.text }, textStyle]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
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
  },
  label: {
    ...typography.button,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});
