import type { IGRPChromeStrings } from './strings.js';

export const IGRP_CHROME_STRINGS_FR: IGRPChromeStrings = {
  shell: { skipToContent: 'Aller au contenu' },
  header: { settings: 'Paramètres' },
  navUser: {
    profile: 'Profil',
    notifications: 'Notifications',
    settings: 'Paramètres',
    logout: 'Se déconnecter',
    unknownUser: 'N/D',
    menuTrigger: 'Menu utilisateur, {name}',
  },
  notifications: {
    title: 'Notifications',
    markAllRead: 'Tout marquer comme lu',
    empty: 'Aucune notification',
    viewAll: 'Toutes les notifications',
    unreadCount: '{count} non lue(s)',
  },
  modeSwitcher: {
    toggle: 'Changer de thème',
    switchToLight: 'Passer au thème clair',
    switchToDark: 'Passer au thème sombre',
  },
  commandSearch: {
    trigger: 'Rechercher…',
    triggerName: 'Rechercher',
    placeholder: 'Saisissez une commande ou une recherche…',
    empty: 'Aucun résultat.',
    dialogTitle: 'Palette de commandes',
    dialogDescription: 'Recherchez et exécutez une commande.',
  },
  breadcrumbs: { home: 'Accueil', ellipsis: 'Afficher les niveaux restants' },
  appSwitcher: { appCenter: 'Centre des applications', unknown: 'N/D' },
  menus: {
    navAriaLabel: 'Menu principal',
    searchPlaceholder: 'Rechercher dans les menus...',
    searchAriaLabel: 'Rechercher dans les menus',
    clearSearch: 'Effacer la recherche',
    emptyMenus: "Cette application n'a pas de menus.",
    noResults: 'Aucun résultat pour "{query}".',
    resultCountOne: '{count} résultat',
    resultCountOther: '{count} résultats',
    toggleSubmenu: 'Ouvrir ou fermer le sous-menu {name}',
    folderMenu: 'Menu {name}',
    opensInNewTab: "{name} (s'ouvre dans un nouvel onglet)",
  },
  loading: { text: 'Veuillez patienter...' },
  authCarousel: {
    region: 'À la une',
    goToSlide: "Aller à l'élément {index}",
    pause: 'Mettre en pause',
    play: 'Reprendre la lecture',
  },
  authForm: {
    loginButton: 'Se connecter',
    signInError: 'Connexion impossible. Veuillez réessayer.',
    footerJoin: 'chez',
  },
  layoutError: {
    header: "Impossible de charger l'en-tête.",
    sidebar: 'Impossible de charger la navigation.',
    retry: 'Réessayer',
    retrying: 'Nouvelle tentative…',
  },
  forbidden: {
    title: 'Accès refusé',
    description: "Vous n'avez pas la permission d'accéder à ce contenu.",
    home: "Retour à la page d'accueil",
  },
  notFound: {
    subtitle: 'Page introuvable',
    description: "Désolé, la page n'a pas été trouvée.",
    home: "Retour à la page d'accueil",
    imageAlt: 'Page introuvable',
  },
  globalError: {
    title: "Une erreur inattendue s'est produite.",
    description:
      "Veuillez réessayer. Si le problème persiste, contactez l'équipe d'assistance en indiquant l'identifiant de référence ci-dessous.",
    reset: 'Réessayer',
    retrying: 'Nouvelle tentative...',
    errorRef: 'Identifiant de référence :',
  },
  errorPage: {
    unauthorizedTitle: 'Votre session est terminée',
    unauthorizedDescription:
      'Par sécurité, la session se termine après une période d’inactivité. Connectez-vous pour reprendre là où vous étiez.',
    forbiddenTitle: 'Pas d’accès à cette zone',
    forbiddenDescription:
      'Votre profil ne donne pas accès à cette page. Demandez l’accès à l’administrateur de votre entité.',
    notFoundTitle: 'Cette page n’existe pas',
    notFoundDescription: 'Le lien est peut-être incomplet ou la page a été déplacée.',
    serverErrorTitle: 'Impossible de charger cette page',
    serverErrorDescription:
      'Réessayez. Si le problème persiste, contactez le support et indiquez la référence.',
    unavailableTitle: 'Service en maintenance',
    unavailableDescription:
      'Le service est temporairement indisponible. Le travail enregistré n’est pas perdu.',
    unknownTitle: 'Une erreur est survenue',
    unknownDescription:
      'Réessayez dans un instant. Si le problème persiste, contactez le support et indiquez la référence.',
    signIn: 'Se connecter',
    home: 'Aller à l’accueil',
    back: 'Revenir à la page précédente',
    retry: 'Réessayer',
    reference: 'réf.',
  },
  sessionTimeout: {
    title: 'Session sur le point de se terminer',
    description:
      'Par sécurité, la session se termine après {minutes} minutes d’inactivité. Continuez pour conserver ce que vous faites.',
    remaining: 'Temps restant : {time}',
    continue: 'Continuer la session',
    end: 'Terminer la session',
    continueFailed: 'Impossible de prolonger la session. Réessayez.',
    announce: 'La session se termine dans {time}.',
  },
  segmentError: {
    title: "Une erreur s'est produite dans cette section.",
    description:
      "Réessayez ou revenez à l'accueil. Si le problème persiste, contactez l'équipe d'assistance.",
    home: "Retour à l'accueil",
    reset: 'Réessayer',
    retrying: 'Nouvelle tentative...',
    errorRef: 'Identifiant de référence :',
  },
  errorCodes: {
    IGRP_CONFIG_NOT_INITIALIZED: {
      title: 'Configuration IGRP non initialisée',
      description:
        "Le fichier de configuration de l'application n'a pas été chargé. Contactez l'équipe technique pour vérifier le démarrage du serveur.",
    },
    IGRP_CONFIG_INVALID: {
      title: 'Configuration IGRP invalide',
      description:
        "La configuration de l'application contient des valeurs manquantes ou invalides. Vérifiez le fichier de configuration IGRP et les variables d'environnement.",
    },
    IGRP_ACCESS_MANAGEMENT_CONFIG_MISSING: {
      title: 'Gestion des accès non configurée',
      description:
        "L'URL de l'API de gestion des accès n'est pas définie. Définissez la variable d'environnement de l'application ou activez le mode aperçu pour continuer.",
    },
    IGRP_APP_CODE_MISSING: {
      title: "Code de l'application manquant",
      description:
        "L'application n'a pas déclaré son code d'identification. Vérifiez le fichier de configuration IGRP.",
    },
    IGRP_APP_HOME_SLUG_INVALID: {
      title: "URL d'accueil de l'application invalide",
      description:
        'NEXT_PUBLIC_IGRP_APP_HOME_SLUG ne commence pas par "/". Corrigez la variable d\'environnement et redémarrez le serveur.',
    },
    IGRP_AUTH_CONFIG_INVALID: {
      title: "Configuration d'authentification invalide",
      description:
        "Une ou plusieurs variables d'environnement requises par le fournisseur d'authentification sont manquantes ou incorrectes.",
    },
    IGRP_LAYOUT_DATA_FAILED: {
      title: 'Échec du chargement des données de mise en page',
      description:
        "Impossible de charger les menus ou les données de l'utilisateur. Réessayez ; si le problème persiste, contactez l'assistance.",
    },
    IGRP_I18N_CONFIG_INVALID: {
      title: 'Configuration des langues invalide',
      description:
        "Les paramètres de langue de l'application (IGRP_FORMAT_LOCALES ou i18n) contiennent des valeurs manquantes ou invalides. Corrigez la configuration et redémarrez le serveur.",
    },
  },
};
