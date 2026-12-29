import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import AuthLayout from '../../components/auth/AuthLayout';
import { CustomButton, CustomInput } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { validateLoginForm } from '../../utils/validators';
import { colors, spacing, typography } from '../../theme';

/**
 * Écran de connexion (TP2 : formulaire ; TP4 : useState + useAuth ; TP5 : chargement / erreur).
 */
export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({}); // erreur sous chaque champ
  const [authError, setAuthError] = useState(''); // erreur générale, en haut du formulaire
  const [submitting, setSubmitting] = useState(false); // true pendant la connexion

  // L'erreur d'un champ disparaît dès que l'utilisateur le corrige
  const clearFieldError = (field) => {
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }));
    setAuthError('');
  };

  // Vérifie les champs, puis appelle login() du contexte.
  // Si login() réussit, RootNavigator affiche tout seul les onglets : pas besoin de navigate().
  const handleLogin = async () => {
    if (submitting) return;

    const { isValid, errors } = validateLoginForm({ email, password });
    setFieldErrors(errors);
    setAuthError('');
    if (!isValid) return;

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      setAuthError(error.message || 'Connexion impossible.');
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
          <Text style={styles.footerText}>Nouveau sur CasaGo ?</Text>
          <Pressable disabled={submitting} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>Créer un compte</Text>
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
        }}
        placeholder="Votre mot de passe"
        secureTextEntry
        autoCapitalize="none"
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

// Tous les styles regroupés en bas du fichier
const styles = StyleSheet.create({
  submitButton: { marginTop: spacing.sm },
  footerText: { ...typography.caption, color: colors.textSecondary },
  footerLink: { ...typography.caption, fontWeight: '700', color: colors.primary, padding: spacing.xs },
});
