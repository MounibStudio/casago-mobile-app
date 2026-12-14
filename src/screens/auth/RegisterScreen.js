
import React, { useRef, useState } from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

import AuthLayout from '../../components/auth/AuthLayout';

import {
  CustomButton,
  CustomInput,
} from '../../components/common';

import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validators';

import {
  colors,
  spacing,
  typography,
} from '../../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Supprimer les erreurs pendant la saisie
  const clearFieldError = (field) => {
    setFieldErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setAuthError('');
  };

  // Inscription avec la logique existante
  const handleRegister = async () => {
    if (submitting) return;

    const { isValid, errors } =
      validateRegisterForm({
        fullName,
        email,
        password,
        confirmPassword,
      });

    setFieldErrors(errors);
    setAuthError('');

    if (!isValid) {
      return;
    }

    setSubmitting(true);

    try {
      await register(fullName, email, password);
    } catch (error) {
      setAuthError(
        error.message || 'Inscription impossible.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Créer un compte."
      subtitle="Retrouvez vos trajets et vos lignes préférées, même hors-ligne."
      errorBanner={authError}
      onBack={
        submitting
          ? undefined
          : () => navigation.goBack()
      }
      footer={
        <>
          <Text style={styles.footerText}>
            Déjà inscrit ?
          </Text>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={() => navigation.goBack()}
            style={styles.footerButton}
          >
            <Text style={styles.footerLink}>
              Se connecter
            </Text>
          </Pressable>
        </>
      }
    >

      <CustomInput
        label="Nom complet"
        icon="person-outline"
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          clearFieldError('fullName');
        }}
        placeholder="Votre nom et prénom"
        autoCapitalize="words"
        autoComplete="name"
        returnKeyType="next"
        onSubmitEditing={() =>
          emailRef.current?.focus()
        }
        editable={!submitting}
        error={fieldErrors.fullName}
      />

      <CustomInput
        ref={emailRef}
        label="Adresse e-mail"
        icon="mail-outline"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearFieldError('email');
        }}
        placeholder="exemple@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() =>
          passwordRef.current?.focus()
        }
        editable={!submitting}
        error={fieldErrors.email}
      />

      <CustomInput
        ref={passwordRef}
        label="Mot de passe"
        icon="lock-closed-outline"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearFieldError('password');
          clearFieldError('confirmPassword');
        }}
        placeholder="Minimum 6 caractères"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        returnKeyType="next"
        onSubmitEditing={() =>
          confirmPasswordRef.current?.focus()
        }
        editable={!submitting}
        error={fieldErrors.password}
      />

      <CustomInput
        ref={confirmPasswordRef}
        label="Confirmer le mot de passe"
        icon="lock-closed-outline"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          clearFieldError('confirmPassword');
        }}
        placeholder="Répétez votre mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={handleRegister}
        editable={!submitting}
        error={fieldErrors.confirmPassword}
      />

      <CustomButton
        title="Créer mon compte"
        onPress={handleRegister}
        loading={submitting}
        style={styles.submitButton}
        testID="register-submit"
      />

    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  submitButton: {
    marginTop: spacing.sm,
  },

  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  footerButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },

  footerLink: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
  },
});
