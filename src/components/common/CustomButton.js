import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Bouton réutilisable CasaGo (TP2 : Pressable + props ; TP5 : ActivityIndicator pendant chargement).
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
  const isDisabled = disabled || loading;
  const buttonVariantStyle = styles[variant] || styles.primary;
  const textVariantStyle = styles[`${variant}Text`] || styles.primaryText;

  return (
    <Pressable
      testID={testID}
      disabled={isDisabled}
      onPress={onPress}
      style={[styles.button, fullWidth && styles.fullWidth, buttonVariantStyle, isDisabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'outline' ? colors.primary : colors.onPrimary} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.label, textVariantStyle, textStyle]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

// Tous les styles regroupés en bas du fichier (TP2 : StyleSheet.create)
const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.55 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { ...typography.button },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  outline: { backgroundColor: 'transparent', borderColor: colors.primary },
  danger: { backgroundColor: colors.error, borderColor: colors.error },
  primaryText: { color: colors.onPrimary },
  secondaryText: { color: colors.onDark },
  outlineText: { color: colors.primary },
  dangerText: { color: colors.surface },
});
