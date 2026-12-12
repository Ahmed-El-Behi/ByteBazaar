// Traduction FR (par défaut) / EN. La clé est le texte français :
//   {{ 'Voir le catalogue' | t }}   {{ '{n} produits' | t: { n: total } }}   translate('Panier vide')
// Les traductions anglaises sont dans i18n-en.ts ; un texte absent s'affiche en français.
// Ce dictionnaire (35 ko) est chargé à la demande : la plupart des visiteurs restent en français.

import { Injectable, Pipe, PipeTransform, effect, inject, isDevMode, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export type Lang = 'fr' | 'en';
export type TParams = Record<string, string | number | null | undefined>;

const KEY = 'bytebazaar_lang';

function readLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
}

/** Langue courante, lisible hors injection (intercepteur HTTP, utilitaires). */
let current: Lang = readLang();
export const currentLang = () => current;

/** Dictionnaire anglais, vide tant qu'il n'est pas chargé */
let EN: Record<string, string> = {};
let englishLoaded: Promise<void> | null = null;

/** Charge le dictionnaire anglais une seule fois (avant le démarrage si l'anglais est choisi, sinon au calme) */
export function loadEnglish(): Promise<void> {
  englishLoaded ??= import('./i18n-en').then((m) => {
    EN = m.EN;
  });
  return englishLoaded;
}

const warned = new Set<string>();

/** Traduit un texte français dans la langue courante, puis remplace les {paramètres}. */
export function translate(fr: string, params?: TParams, lang: Lang = current): string {
  let text = fr;
  if (lang === 'en') {
    const en = EN[fr];
    if (en !== undefined) text = en;
    else if (isDevMode() && !warned.has(fr)) {
      warned.add(fr);
      console.warn(`[i18n] traduction anglaise manquante : « ${fr} »`);
    }
  }
  if (params) text = text.replace(/\{(\w+)\}/g, (_, k: string) => (params[k] ?? '').toString());
  return text;
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(current);

  constructor() {
    // Visiteur en français : dictionnaire anglais récupéré une fois la page affichée et le navigateur
    // au repos, pour que le bouton FR / EN reste instantané sans alourdir le premier chargement
    if (typeof window !== 'undefined' && current === 'fr') {
      const later = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 3000));
      later(() => void loadEnglish());
    }
    effect(() => {
      const lang = this.lang();
      current = lang;
      document.documentElement.lang = lang;
      try {
        localStorage.setItem(KEY, lang);
      } catch {
        // stockage indisponible : le choix vaut pour la session
      }
    });
  }

  toggle() {
    if (this.lang() === 'en') this.lang.set('fr');
    // Le dictionnaire est d'ordinaire déjà là (préchargé au calme) : la bascule est alors immédiate
    else void loadEnglish().then(() => this.lang.set('en'));
  }

  /** Traduction (lit la langue : à utiliser dans un computed ou un template pour suivre le changement). */
  t(fr: string, params?: TParams): string {
    return translate(fr, params, this.lang());
  }

  name(item: { nameFr: string; nameEn?: string | null } | null | undefined): string {
    if (!item) return '';
    return this.lang() === 'en' && item.nameEn ? item.nameEn : item.nameFr;
  }

  locale(): string {
    return this.lang() === 'en' ? 'en-GB' : 'fr-FR';
  }
}

/** {{ 'Texte français' | t }} — impur : se met à jour quand on change de langue. */
@Pipe({ name: 't', pure: false })
export class TPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  transform(fr: string | null | undefined, params?: TParams): string {
    return fr ? this.i18n.t(fr, params) : '';
  }
}

@Pipe({ name: 'localName', pure: false })
export class LocalNamePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  transform(item: { nameFr: string; nameEn?: string | null } | null | undefined): string {
    return this.i18n.name(item);
  }
}

// Couleurs écrites en français à la fin du nom des produits : « Souris X (Noir) », « Clavier Y (Bleu / Teal) »
const COLOURS_EN: Record<string, string> = {
  Noir: 'Black',
  Blanc: 'White',
  Argent: 'Silver',
  Gris: 'Grey',
  Bleu: 'Blue',
  Rouge: 'Red',
  Violet: 'Purple',
  Vert: 'Green',
  Or: 'Gold',
  Jaune: 'Yellow',
  Rose: 'Pink',
  Marron: 'Brown',
  Beige: 'Beige',
  Orange: 'Orange',
  Transparent: 'Clear',
  Multicolore: 'Multicolour',
};

/** Nom du produit dans la langue courante : seule la couleur finale entre parenthèses est traduite. */
export function localProductName(name: string, lang: Lang = current): string {
  if (lang !== 'en') return name;
  return name.replace(/\(([^()]*)\)\s*$/, (all, inner: string) => {
    const parts = inner.split(/(\s*[/,]\s*)/);
    if (!parts.some((p) => COLOURS_EN[p])) return all;
    return `(${parts.map((p) => COLOURS_EN[p] ?? p).join('')})`;
  });
}

@Pipe({ name: 'productName', pure: false })
export class ProductNamePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  transform(name: string | null | undefined): string {
    return name ? localProductName(name, this.i18n.lang()) : '';
  }
}

/**
 * Titre de l'onglet (écrit en français dans les routes, traduit ici) et description <meta> de chaque page
 * (core/content/page-descriptions.ts, chargé à la demande). La fiche produit pose elle-même la sienne.
 */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private descriptions?: Promise<Record<string, { fr: string; en: string }>>;
  private readonly i18n = inject(I18nService);
  private last: RouterStateSnapshot | null = null;

  constructor() {
    super();
    effect(() => {
      this.i18n.lang();
      if (this.last) this.updateTitle(this.last);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.last = snapshot;
    const title = this.buildTitle(snapshot);
    if (title) this.title.setTitle(this.i18n.t(title));

    const paths: string[] = [];
    for (let route = snapshot.root.firstChild; route; route = route.firstChild)
      if (route.routeConfig?.path !== undefined) paths.push(route.routeConfig.path);
    if (paths.includes('produits/:slug')) return; // la fiche décrit elle-même le produit affiché

    this.descriptions ??= import('../content/page-descriptions').then((m) => m.PAGE_DESCRIPTIONS);
    void this.descriptions.then((all) => {
      if (this.last !== snapshot) return; // une autre navigation a eu lieu entre-temps
      // La page la plus profonde l'emporte (ex. /compte/profil reprend la description de /compte)
      const key =
        [...paths].reverse().find((path) => all[path]) ??
        (paths[0]?.startsWith('admin') ? 'admin' : undefined);
      const description = key === undefined ? undefined : all[key];
      if (description)
        this.meta.updateTag({
          name: 'description',
          content: this.i18n.lang() === 'en' ? description.en : description.fr,
        });
    });
  }
}
