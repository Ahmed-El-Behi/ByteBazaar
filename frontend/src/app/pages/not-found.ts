import { Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '../components/icon';
import { TPipe } from '../core/i18n/i18n';

@Component({
  selector: 'app-not-found-page',
  imports: [Icon, RouterLink, TPipe],
  template: `
    <div class="container page">
      <section class="card box">
        <p class="code" aria-hidden="true">404</p>
        <h1>{{ 'Page introuvable' | t }}</h1>
        <p class="muted">
          {{ 'La page que vous cherchez n’existe pas ou a été déplacée.' | t }}
        </p>
        <p class="path">
          <code>{{ path }}</code>
        </p>

        <form class="search" role="search" (submit)="search($event, q.value)">
          <app-icon name="search" [size]="18" />
          <input
            #q
            type="search"
            [placeholder]="'Rechercher un produit…' | t"
            [attr.aria-label]="'Rechercher un produit' | t"
          />
          <button type="submit" class="btn primary">{{ 'Rechercher' | t }}</button>
        </form>

        <nav class="links" [attr.aria-label]="'Pages principales' | t">
          <a routerLink="/" class="btn">
            <app-icon name="arrowLeft" [size]="16" /> {{ 'Retour à l’accueil' | t }}
          </a>
          <a routerLink="/produits" class="btn">
            <app-icon name="grid" [size]="16" /> {{ 'Voir le catalogue' | t }}
          </a>
          <a routerLink="/configurateur" class="btn">
            <app-icon name="cpu" [size]="16" /> {{ 'Configurateur PC' | t }}
          </a>
        </nav>
      </section>
    </div>
  `,
  styles: `
    .page {
      display: grid;
      place-items: center;
      min-height: 60vh;
      padding-block: 3rem;
    }
    .box {
      width: min(640px, 100%);
      padding: clamp(1.6rem, 5vw, 3rem);
      text-align: center;
    }
    .code {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(4.5rem, 16vw, 7.5rem);
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.04em;
      background: linear-gradient(120deg, var(--accent), var(--violet), var(--pink));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    h1 {
      margin: 0.6rem 0 0.5rem;
      font-size: var(--fs-3xl);
    }
    .box > p.muted {
      margin: 0 auto;
      max-width: 42ch;
    }
    .path {
      margin: 0.9rem 0 1.6rem;
    }
    code {
      display: inline-block;
      max-width: 100%;
      padding: 0.2rem 0.6rem;
      border-radius: var(--r-sm);
      background: var(--surface-2);
      color: var(--text-2);
      font-size: var(--fs-sm);
      overflow-wrap: anywhere;
    }
    .search {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0 auto 1.2rem;
      max-width: 460px;
      padding: 0.3rem 0.3rem 0.3rem 0.9rem;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: var(--surface);
      color: var(--muted);
    }
    .search:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 4px var(--accent-soft);
    }
    .search input {
      flex: 1;
      min-width: 0;
      border: 0 !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent;
      color: var(--text);
      font: inherit;
    }
    .search .btn {
      border-radius: 999px;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.6rem;
    }
    @media (max-width: 480px) {
      .links .btn {
        flex: 1 1 100%;
        justify-content: center;
      }
    }
  `,
})
export class NotFoundPage {
  private readonly router = inject(Router);
  /** Adresse demandée, affichée pour que le visiteur repère une faute de frappe */
  readonly path = this.router.url;

  constructor() {
    // Une adresse inconnue ne doit pas être indexée par les moteurs de recherche
    const meta = inject(Meta);
    meta.updateTag({ name: 'robots', content: 'noindex' });
    inject(DestroyRef).onDestroy(() => meta.removeTag('name="robots"'));
  }

  search(event: Event, query: string) {
    event.preventDefault();
    const q = query.trim();
    this.router.navigate(['/produits'], { queryParams: q ? { q } : {} });
  }
}
