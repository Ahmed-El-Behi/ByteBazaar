// Description <meta> de chaque page, par chemin de route, en français et en anglais côte à côte.
// Chargée à la demande par TranslatedTitleStrategy : elle n'alourdit pas le chargement initial (budget 500 kB),
// la description par défaut de index.html couvre les premiers instants.
// La fiche produit ('produits/:slug') n'y figure pas : elle décrit elle-même le produit affiché.
export const PAGE_DESCRIPTIONS: Record<string, { fr: string; en: string }> = {
  '': {
    fr: 'Composants PC et périphériques en Tunisie : cartes graphiques, processeurs, écrans… Prix en TND et configurateur PC 3D qui garantit la compatibilité.',
    en: 'PC components and peripherals in Tunisia: graphics cards, processors, monitors… Prices in TND and a 3D PC configurator that guarantees compatibility.',
  },
  produits: {
    fr: 'Près de 3 900 composants et périphériques à filtrer par catégorie, marque, prix et disponibilité. Prix en dinars tunisiens.',
    en: 'Nearly 3,900 components and peripherals to filter by category, brand, price and availability. Prices in Tunisian dinars.',
  },
  configurateur: {
    fr: 'Composez votre PC en 3D : seules les pièces compatibles sont proposées (socket, mémoire, format, alimentation), avec le total en TND.',
    en: 'Build your PC in 3D: only compatible parts are offered (socket, memory, form factor, power supply), with the total in TND.',
  },
  contact: {
    fr: 'Une question sur un composant ou une commande ? Contactez le support ByteBazaar par formulaire ou par e-mail.',
    en: 'A question about a component or an order? Contact ByteBazaar support through the form or by e-mail.',
  },
  'a-propos': {
    fr: 'ByteBazaar, le bazar des composants PC en Tunisie : produits authentiques, prix transparents et support réactif.',
    en: 'ByteBazaar, the PC components bazaar in Tunisia: genuine products, transparent prices and responsive support.',
  },
  conditions: {
    fr: 'Conditions générales de vente de ByteBazaar : commande, paiement, livraison, retours et garanties.',
    en: 'ByteBazaar terms and conditions of sale: ordering, payment, delivery, returns and warranties.',
  },
  confidentialite: {
    fr: 'Politique de confidentialité de ByteBazaar : données collectées, utilisation, conservation et vos droits.',
    en: 'ByteBazaar privacy policy: data collected, how it is used and kept, and your rights.',
  },
  connexion: {
    fr: 'Connectez-vous à votre compte ByteBazaar pour suivre vos commandes et retrouver vos adresses et configurations.',
    en: 'Sign in to your ByteBazaar account to track your orders and find your addresses and builds.',
  },
  inscription: {
    fr: 'Créez votre compte ByteBazaar en une minute pour commander, suivre vos livraisons et enregistrer vos configurations PC.',
    en: 'Create your ByteBazaar account in a minute to order, track your deliveries and save your PC builds.',
  },
  'reset-password': {
    fr: 'Choisissez un nouveau mot de passe pour votre compte ByteBazaar.',
    en: 'Choose a new password for your ByteBazaar account.',
  },
  panier: {
    fr: 'Votre panier ByteBazaar : quantités, sous-total et frais de livraison avant de commander.',
    en: 'Your ByteBazaar basket: quantities, subtotal and delivery charges before you order.',
  },
  checkout: {
    fr: 'Finalisez votre commande : adresse de livraison, puis paiement à la livraison, par carte, PayPal ou virement.',
    en: 'Complete your order: delivery address, then cash on delivery, card, PayPal or bank transfer.',
  },
  'commandes/:id': {
    fr: 'Suivi de votre commande ByteBazaar : étapes datées, articles, livraison et paiement.',
    en: 'Track your ByteBazaar order: dated steps, items, delivery and payment.',
  },
  'commandes/:id/facture': {
    fr: 'Facture de votre commande ByteBazaar, imprimable, avec le détail de la TVA.',
    en: 'Printable invoice for your ByteBazaar order, with the VAT breakdown.',
  },
  compte: {
    fr: 'Votre espace client ByteBazaar : profil, adresses de livraison, commandes et configurations enregistrées.',
    en: 'Your ByteBazaar account: profile, delivery addresses, orders and saved builds.',
  },
  admin: {
    fr: 'Administration de ByteBazaar : tableau de bord, commandes et stock.',
    en: 'ByteBazaar administration: dashboard, orders and stock.',
  },
  '**': {
    fr: 'Cette page n’existe pas ou a été déplacée. Retrouvez le catalogue de composants PC ByteBazaar.',
    en: 'This page does not exist or has been moved. Browse the ByteBazaar PC components catalogue.',
  },
};
