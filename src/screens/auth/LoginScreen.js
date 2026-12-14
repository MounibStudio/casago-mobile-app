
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
import { validateLoginForm } from '../../utils/validators';

import {
  colors,
  spacing,
  typography,
} from '../../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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

  // Connexion avec la logique existante
  const handleLogin = async () => {
    if (submitting) return;

    const { isValid, errors } =
      validateLoginForm({ email, password });

    setFieldErrors(errors);
    setAuthError('');

    if (!isValid) {
      return;
    }

    setSubmitting(true);

    try {
      await login(email, password);
    } catch (error) {
      setAuthError(
        error.message || 'Connexion impossible.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Bon retour."
      subtitle="Connectez-vous pour simplifier vos déplacements à Casablanca."
      errorBanner={authError}
      footer={
        <>
          <Text style={styles.footerText}>
            Nouveau sur CasaGo ?
          </Text>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            onPress={() =>
              navigation.navigate('Register')
            }
            style={styles.footerButton}
          >
            <Text style={styles.footerLink}>
              Créer un compte
            </Text>
          </Pressable>
        </>
      }
    >

      <CustomInput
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
        }}
        placeholder="Votre mot de passe"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={handleLogin}
        editable={!submitting}
        error={fieldErrors.password}
      />

      <CustomButton
        title="Se connecter"
        onPress={handleLogin}
        loading={submitting}
        style={styles.submitButton}
        testID="login-submit"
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
