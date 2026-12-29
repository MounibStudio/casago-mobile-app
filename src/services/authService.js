import { getItem, removeItem, setItem } from './storageService';
import { STORAGE_KEYS } from '../utils/constants';

/**
 * Authentification locale : les comptes sont enregistrés sur le téléphone (TP6 : AsyncStorage).
 */

/** Deux adresses qui ne diffèrent que par les majuscules désignent le même compte. */
function cleanEmail(email) {
  return String(email).trim().toLowerCase();
}

/** Lit la liste des comptes ; une donnée abîmée est remplacée par une liste vide. */
async function getUsers() {
  const users = await getItem(STORAGE_KEYS.USERS_DB, []);
  return Array.isArray(users) ? users : [];
}

/** Ouvre la session : enregistre un jeton et le profil (sans le mot de passe). */
async function openSession(account) {
  const user = { ...account };
  delete user.password;

  const randomPart = Math.random().toString(36).slice(2, 10);
  const token = `casago_${user.id}_${Date.now()}_${randomPart}`;

  await setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  await setItem(STORAGE_KEYS.USER_PROFILE, user);
  return { token, user };
}

/** Inscription : refuse une adresse déjà utilisée, puis enregistre le compte. */
export async function registerUser({ fullName, email, password }) {
  const users = await getUsers();

  if (users.some((user) => user.email === cleanEmail(email))) {
    throw new Error('Un compte existe déjà avec cette adresse e-mail.');
  }

  const newUser = {
    id: `user_${Date.now()}`,
    fullName: String(fullName).trim(),
    email: cleanEmail(email),
    password,
    createdAt: new Date().toISOString(),
  };

  const saved = await setItem(STORAGE_KEYS.USERS_DB, [...users, newUser]);
  if (!saved) {
    throw new Error("Impossible d'enregistrer le compte localement.");
  }
  return openSession(newUser);
}

/** Connexion : cherche un compte avec cet e-mail et ce mot de passe. */
export async function loginUser({ email, password }) {
  const users = await getUsers();
  const user = users.find((item) => item.email === cleanEmail(email) && item.password === password);

  if (!user) {
    throw new Error('Adresse e-mail ou mot de passe incorrect.');
  }
  return openSession(user);
}

/** Au démarrage : relit la session pour rester connecté après la fermeture de l'application. */
export async function getStoredSession() {
  const token = await getItem(STORAGE_KEYS.AUTH_TOKEN);
  const user = await getItem(STORAGE_KEYS.USER_PROFILE);
  return token && user ? { token, user } : { token: null, user: null };
}

/** Déconnexion : efface la session mais garde les comptes et les favoris. */
export async function logoutUser() {
  await removeItem(STORAGE_KEYS.AUTH_TOKEN);
  await removeItem(STORAGE_KEYS.USER_PROFILE);
}
