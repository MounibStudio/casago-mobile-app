import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import AuthLayout from '../../components/auth/AuthLayout';
import { CustomButton, CustomInput } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validators';
import { spacing, typography } from '../../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleRegister = async () => {
    const { isValid, errors } = validateRegisterForm({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    setAuthError('');

    if (!isValid) {
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName, email, password);
    } catch (error) {
      setAuthError(error.message || 'Inscription impossible.');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Sauvegardez vos trajets et lignes hors-ligne"
      errorBanner={authError}
      shakeKey={shakeKey}
      footer={
        <>
          <Text style={styles.footerText}>Déjà inscrit ?</Text>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
            <Text style={styles.footerLink}>Se connecter</Text>
          </Pressable>
        </>
      }
    >
      <CustomInput
        label="Nom complet"
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          clearFieldError('fullName');
        }}
        placeholder="Votre nom et prénom"
        autoCapitalize="words"
        error={fieldErrors.fullName}
      />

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

      <CustomInput
        label="Confirmation mot de passe"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          clearFieldError('confirmPassword');
        }}
        placeholder="Répétez le mot de passe"
        secureTextEntry
        autoCapitalize="none"
        error={fieldErrors.confirmPassword}
      />

      <CustomButton
        title="S'inscrire"
        onPress={handleRegister}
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
