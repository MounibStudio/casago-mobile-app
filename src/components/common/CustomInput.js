
import React, {
  forwardRef,
  useState,
} from 'react';

import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  colors,
  radius,
  spacing,
  typography,
} from '../../theme';

/**
 * Champ de saisie reutilisable CasaGo.
 * Gestion du focus, des erreurs et des mots de passe.
 */
const CustomInput = forwardRef(function CustomInput(
  {
    label,
    value,
    onChangeText,
    error,
    secureTextEntry = false,
    placeholder,
    style,
    containerStyle,
    onFocus,
    onBlur,
    icon = null,
    editable = true,
    accessibilityLabel,
    placeholderTextColor = colors.textMuted,
    ...rest
  },
  ref
) {
  const [isFocused, setIsFocused] =
    useState(false);

  const [isPasswordHidden, setIsPasswordHidden] =
    useState(true);

  const hasError = Boolean(error);

  const handleFocus = (event) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.field,

          isFocused && styles.fieldFocused,

          hasError && styles.fieldError,

          !editable && styles.fieldDisabled,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={20}
            color={
              hasError
                ? colors.error
                : isFocused
                  ? colors.primary
                  : colors.textSecondary
            }
          />
        ) : null}

        <TextInput
          {...rest}
          ref={ref}
          accessibilityLabel={
            accessibilityLabel || label
          }
          style={[
            styles.input,
            Platform.OS === 'web' &&
              styles.webInput,
            style,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={
            placeholderTextColor
          }
          selectionColor={colors.primary}
          editable={editable}
          secureTextEntry={
            secureTextEntry && isPasswordHidden
          }
          onFocus={handleFocus}
          onBlur={handleBlur}
        />

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordHidden
                ? 'Afficher le mot de passe'
                : 'Masquer le mot de passe'
            }
            accessibilityState={{
              disabled: !editable,
            }}
            disabled={!editable}
            onPress={() =>
              setIsPasswordHidden(
                (hidden) => !hidden
              )
            }
            style={({ pressed }) => [
              styles.passwordToggle,

              pressed && {
                backgroundColor:
                  colors.primaryLight,
              },
            ]}
          >
            <Ionicons
              name={
                isPasswordHidden
                  ? 'eye-outline'
                  : 'eye-off-outline'
              }
              size={21}
              color={
                isFocused
                  ? colors.primary
                  : colors.textSecondary
              }
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle-outline"
            size={16}
            color={colors.error}
          />

          <Text
            accessibilityLiveRegion="polite"
            style={styles.error}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

export default CustomInput;

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },

  label: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  field: {
    flexDirection: 'row',
    alignItems: 'center',

    gap: spacing.sm,
    minHeight: 54,

    paddingHorizontal: spacing.ms,

    backgroundColor: colors.surface,
    borderRadius: radius.md,

    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },

  fieldFocused: {
    borderColor: colors.focus,
  },

  fieldError: {
    borderColor: colors.error,
  },

  fieldDisabled: {
    backgroundColor: colors.surfaceMuted,
  },

  input: {
    ...typography.body,

    flex: 1,
    minWidth: 0,

    color: colors.text,
    paddingVertical: spacing.ms,
  },

  webInput: {
    outlineStyle: 'none',
  },

  passwordToggle: {
    minWidth: 44,
    minHeight: 44,

    borderRadius: radius.sm,

    alignItems: 'center',
    justifyContent: 'center',
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },

  error: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
});
