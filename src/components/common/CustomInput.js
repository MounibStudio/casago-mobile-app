import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';

/**
 * Champ de saisie réutilisable avec libellé, icône, erreur et option mot de passe (TP2 + TP4).
 */
export default function CustomInput({
  label,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  icon,
  containerStyle,
  style,
  editable = true,
  placeholder,
  placeholderTextColor = colors.textMuted,
  onFocus,
  onBlur,
  ref,
  ...rest
}) {
  // États locaux : focus visuel et affichage du mot de passe (TP4 : useState)
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.field,
          isFocused && styles.fieldFocused,
          Boolean(error) && styles.fieldError,
          !editable && styles.fieldDisabled,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={20}
            color={error ? colors.error : isFocused ? colors.primary : colors.textSecondary}
          />
        ) : null}

        <TextInput
          {...rest}
          ref={ref}
          style={[styles.input, style]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          editable={editable}
          secureTextEntry={secureTextEntry && isPasswordHidden}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
        />

        {secureTextEntry ? (
          <Pressable
            disabled={!editable}
            onPress={() => setIsPasswordHidden((hidden) => !hidden)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={isPasswordHidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={isFocused ? colors.primary : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { ...typography.label, color: colors.text, marginBottom: spacing.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  fieldFocused: { borderColor: colors.primary, backgroundColor: colors.surface },
  fieldError: { borderColor: colors.error, backgroundColor: colors.surface },
  fieldDisabled: { opacity: 0.6 },
  input: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.sm },
  eyeButton: { padding: spacing.xs },
  error: { ...typography.caption, color: colors.error, marginTop: spacing.xs },
});
