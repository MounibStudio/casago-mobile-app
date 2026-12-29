import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import AuthLayout from '../../components/auth/AuthLayout';
import { CustomButton, CustomInput } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validators';
import { colors, spacing, typography } from '../../theme';

/**
 * Écran d'inscription (TP2 : formulaire ; TP4 : useState + useAuth ; TP6 : sauvegarde locale).
 */
export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({}); // erreur sous chaque champ
  const [authError, setAuthError] = useState(''); // erreur générale, en haut du formulaire
  const [submitting, setSubmitting] = useState(false); // true pendant l'inscription

  // L'erreur d'un champ disparaît dès que l'utilisateur le corrige
  const clearFieldError = (field) => {
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }));
    setAuthError('');
  };

  // Valide le formulaire puis crée le compte dans AuthContext
  const handleRegister = async () => {
    if (submitting) return;

    const { isValid, errors } = validateRegisterForm({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    setAuthError('');
    if (!isValid) return;

    setSubmitting(true);
    try {
      await register(fullName, email, password);
    } catch (error) {
      setAuthError(error.message || 'Inscription impossible.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Créer un compte."
      subtitle="Retrouvez vos trajets et vos lignes préférées, même hors-ligne."
      errorBanner={authError}
      onBack={submitting ? undefined : () => navigation.goBack()}
      footer={
        <>
          <Text style={styles.footerText}>Déjà inscrit ?</Text>
          <Pressable disabled={submitting} onPress={() => navigation.goBack()}>
            <Text style={styles.footerLink}>Se connecter</Text>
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
        editable={!submitting}
        error={fieldErrors.fullName}
      />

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
        editable={!submitting}
        error={fieldErrors.email}
      />

      <CustomInput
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
        editable={!submitting}
        error={fieldErrors.password}
      />

      <CustomInput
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

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  submitButton: { marginTop: spacing.sm },
  footerText: { ...typography.caption, color: colors.textSecondary },
  footerLink: { ...typography.caption, fontWeight: '700', color: colors.primary, padding: spacing.xs },
});
