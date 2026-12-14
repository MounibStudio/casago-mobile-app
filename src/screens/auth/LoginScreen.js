import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import AuthLayout from '../../components/auth/AuthLayout';
import { CustomButton, CustomInput } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validators';
import { colors, spacing, typography } from '../../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (authError) {
      setAuthError('');
    }
  };

  const handleLogin = async () => {
    const { isValid, errors } = validateLoginForm({ email, password });
    setFieldErrors(errors);
    setAuthError('');

    if (!isValid) {
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      setAuthError(error.message || 'Connexion impossible.');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="CasaGo"
      subtitle="Votre mobilité intelligente à Casablanca"
      errorBanner={authError}
      shakeKey={shakeKey}
      footer={
        <>
          <Text style={styles.footerText}>Pas encore de compte ?</Text>
          <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
            <Text style={styles.footerLink}>Créer un compte</Text>
          </Pressable>
        </>
      }
    >
      <CustomInput
        label="Adresse e-mail"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearFieldError('email');
        }}
        placeholder="exemple@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={fieldErrors.email}
      />

      <CustomInput
        label="Mot de passe"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          clearFieldError('password');
        }}
        placeholder="Minimum 6 caractères"
        secureTextEntry
        autoCapitalize="none"
        error={fieldErrors.password}
      />

      <CustomButton
        title="Se connecter"
        onPress={handleLogin}
        loading={submitting}
        style={styles.submitButton}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  submitButton: {
    marginTop: spacing.xs,
  },
  footerText: {
    ...typography.body,
    color: '#94A3B8',
  },
  footerLink: {
    ...typography.body,
    color: '#2DD4BF',
    fontWeight: '700',
  },
});
