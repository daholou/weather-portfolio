import type { Translations } from './en';

export const fr = {
  app: {
    title: 'Indice de confiance météo',
    subtitle: 'Dans quelle mesure ECMWF, DWD ICON et NOAA GFS concordent, heure par heure.',
    demoBanner:
      'Mode démo : données d’exemple générées, aucune requête réseau. Essayez Paris, Berlin, New York, Tokyo ou Cotonou.',
    emptyPrompt: 'Recherchez une ville pour comparer les trois modèles de prévision.',
    loading: 'Chargement des prévisions pour {{city}}…',
    loadError: 'Impossible de charger les prévisions : {{message}}',
  },
  controls: {
    demoMode: 'Mode démo',
    language: 'Langue',
  },
  theme: {
    label: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    system: 'Système',
  },
  search: {
    label: 'Rechercher une ville',
    placeholder: 'Rechercher une ville…',
    searching: 'Recherche…',
    noResults: 'Aucune ville trouvée.',
  },
  summary: {
    outlook_one: '{{place}} · {{count}} prochain jour',
    outlook_other: '{{place}} · {{count}} prochains jours',
    explanation:
      'Score de concordance : 100 signifie que les trois modèles sont très proches ; 0 qu’ils divergent fortement.',
    noScoredHours: 'Aucune heure n’a de données d’au moins deux modèles.',
  },
  trust: {
    labels: { High: 'Élevée', Medium: 'Moyenne', Low: 'Faible' },
    noData: 'Aucune donnée',
  },
  variables: {
    label: 'Variable',
    temperature: 'Température',
    precipitation: 'Précipitations',
    wind: 'Vent',
  },
  chart: {
    heading: 'Écart entre modèles',
    bandLegend: 'Écart entre modèles (min–max)',
    caption: 'Bande du bas : score de concordance horaire (0–100), coloré Élevée / Moyenne / Faible.',
    spread: 'Écart',
  },
  table: {
    toggle: 'Afficher le tableau de données',
    time: 'Heure',
    spread: 'Écart',
    score: 'Score',
  },
  errors: {
    request: 'Échec de la requête Open-Meteo ({{status}}) : {{reason}}',
    network: 'Erreur réseau : vérifiez votre connexion et réessayez.',
    generic: 'Une erreur est survenue.',
  },
} satisfies Translations;
