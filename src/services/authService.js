import { getItem, removeItem, setItem } from './storageService';
import { STORAGE_KEYS } from '../utils/constants';

/**
 * Extrait les informations publiques d'un utilisateur (sans mot de passe).
 */
function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

/**
 * Génère un jeton de session local unique.
 */
function generateSessionToken(userId) {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `casago_${userId}_${Date.now()}_${randomPart}`;
}

/**
 * Enregistre la session active dans AsyncStorage.
 */
async function persistSession(user) {
  const safeUser = sanitizeUser(user);
  const token = generateSessionToken(safeUser.id);

  await Promise.all([
    setItem(STORAGE_KEYS.AUTH_TOKEN, token),
    setItem(STORAGE_KEYS.USER_PROFILE, safeUser),
  ]);

  return { token, user: safeUser };
}

/**
 * Inscrit un nouvel utilisateur en vérifiant l'unicité de l'e-mail.
 */
export async function registerUser({ fullName, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const storedUsers = await getItem(STORAGE_KEYS.USERS_DB, []);
  const users = Array.isArray(storedUsers) ? storedUsers : [];

  const alreadyExists = users.some((u) => u.email === normalizedEmail);
  if (alreadyExists) {
    throw new Error('Un compte existe déjà avec cette adresse e-mail.');
  }

  const newUser = {
    id: `user_${Date.now()}`,
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  const saved = await setItem(STORAGE_KEYS.USERS_DB, [...users, newUser]);
  if (!saved) {
    throw new Error("Impossible d'enregistrer le compte localement.");
  }

  return persistSession(newUser);
}

/**
 * Vérifie les identifiants dans AsyncStorage et ouvre une session.
 */
export async function loginUser({ email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const storedUsers = await getItem(STORAGE_KEYS.USERS_DB, []);
  const users = Array.isArray(storedUsers) ? storedUsers : [];

  const matchedUser = users.find(
    (u) => u.email === normalizedEmail && u.password === password
  );

  if (!matchedUser) {
    throw new Error('Adresse e-mail ou mot de passe incorrect.');
  }

  return persistSession(matchedUser);
}

/**
 * Récupère la session active au démarrage de l'application.
 */
export async function getStoredSession() {
  const [token, user] = await Promise.all([
    getItem(STORAGE_KEYS.AUTH_TOKEN, null),
    getItem(STORAGE_KEYS.USER_PROFILE, null),
  ]);

  if (!token || !user) {
    return { token: null, user: null };
  }

  return { token, user };
}

/**
 * Ferme la session utilisateur en conservant les comptes et les favoris.
 */
export async function logoutUser() {
  await Promise.all([
    removeItem(STORAGE_KEYS.AUTH_TOKEN),
    removeItem(STORAGE_KEYS.USER_PROFILE),
  ]);
}
