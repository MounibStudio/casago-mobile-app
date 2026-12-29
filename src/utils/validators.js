// Forme attendue : texte@texte.texte, sans espace
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

// Chaque fonction renvoie un message d'erreur, ou null si la valeur est correcte.

/** Vrai si le champ est absent ou ne contient que des espaces. */
function isEmpty(value) {
  return !value || String(value).trim() === '';
}

function validateName(fullName) {
  return isEmpty(fullName) ? 'Le nom complet est obligatoire.' : null;
}

function validateEmail(email) {
  if (isEmpty(email)) return "L'adresse e-mail est obligatoire.";
  return EMAIL_REGEX.test(String(email).trim()) ? null : "Format d'adresse e-mail invalide.";
}

function validatePassword(password) {
  if (!password) return 'Le mot de passe est obligatoire.';
  if (String(password).length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  return null;
}

function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Veuillez confirmer votre mot de passe.';
  return password === confirmPassword ? null : 'Les mots de passe ne correspondent pas.';
}

/** Garde seulement les champs en erreur. Le formulaire est valide s'il n'en reste aucun. */
function getResult(messages) {
  const errors = {};
  for (const field of Object.keys(messages)) {
    if (messages[field]) errors[field] = messages[field];
  }
  return { isValid: Object.keys(errors).length === 0, errors };
}

/** Vérifie le formulaire de connexion. */
export function validateLoginForm({ email, password }) {
  return getResult({ email: validateEmail(email), password: validatePassword(password) });
}

/** Vérifie le formulaire d'inscription. */
export function validateRegisterForm({ fullName, email, password, confirmPassword }) {
  return getResult({
    fullName: validateName(fullName),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  });
}
