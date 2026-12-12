// Le jeton de session est dans un cookie httpOnly posé par l'API : JavaScript ne peut pas le lire, donc un
// script injecté dans la page ne peut pas le voler. Le site garde seulement cet indicateur « connecté », sans
// valeur secrète, pour afficher l'interface sans attendre l'API ; c'est GET /auth/me qui fait foi.
const KEY = 'bytebazaar_session';
// Ancien stockage du jeton lui-même (avant le cookie httpOnly) : effacé au premier passage
const LEGACY_TOKEN = 'bytebazaar_token';

export function readSessionHint(): boolean {
  try {
    localStorage.removeItem(LEGACY_TOKEN);
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false; // stockage indisponible : on considère l'utilisateur déconnecté
  }
}

export function writeSessionHint(loggedIn: boolean): void {
  try {
    if (loggedIn) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // stockage indisponible : rien à faire
  }
}
