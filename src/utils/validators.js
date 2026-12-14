const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

/**
 * Vérifie qu'un champ texte obligatoire n'est pas vide.
 */
export function validateRequired(value, fieldName = 'Ce champ') {
  if (!value || !String(value).trim()) {
    return `${fieldName} est obligatoire.`;
  }
  return null;
}

/**
 * Valide le format d'une adresse e-mail.
 */
export function validateEmail(email) {
  const requiredError = validateRequired(email, "L'adresse e-mail");
  if (requiredError) {
    return requiredError;
  }

  if (!EMAIL_REGEX.test(String(email).trim())) {
    return "Format d'adresse e-mail invalide.";
  }

  return null;
}

/**
 * Valide un mot de passe (minimum 6 caractères).
 */
export function validatePassword(password) {
  if (!password) {
    return 'Le mot de passe est obligatoire.';
  }

  if (String(password).length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }

  return null;
}

/**
 * Vérifie que la confirmation correspond au mot de passe saisi.
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Veuillez confirmer votre mot de passe.';
  }

  if (password !== confirmPassword) {
    return 'Les mots de passe ne correspondent pas.';
  }

  return null;
}

/**
 * Valide tous les champs du formulaire de connexion.
 */
export function validateLoginForm({ email, password }) {
  const errors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valide tous les champs du formulaire d'inscription.
 */
export function validateRegisterForm({ fullName, email, password, confirmPassword }) {
  const errors = {};

  const nameError = validateRequired(fullName, 'Le nom complet');
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  const confirmError = validateConfirmPassword(password, confirmPassword);
  if (confirmError) errors.confirmPassword = confirmError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
