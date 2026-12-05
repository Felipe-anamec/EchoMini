export const appLanguageNames = {
  en: 'English',
  'es-419': 'Español (Latinoamérica)',
};

export type AppLanguage = keyof typeof appLanguageNames;

export const isAppLanguage = (value: unknown): value is AppLanguage =>
  typeof value === 'string' && Object.hasOwn(appLanguageNames, value);

const english = {
  language: 'Language',
  appearance: 'Appearance',
  color: 'Color',
  themeModes: {
    system: { label: 'System', title: 'Follow system' },
    light: { label: 'Light', title: 'Light theme' },
    dark: { label: 'Dark', title: 'Dark theme' },
  },
  themeColors: {
    default: 'Default',
    blue: 'Blue',
    red: 'Red',
    rose: 'Rose',
    orange: 'Orange',
    green: 'Green',
    yellow: 'Yellow',
    violet: 'Violet',
  },
  settings: {
    workspace: 'Workspace settings',
    account: 'Account settings',
    app: 'App settings',
    general: 'General',
    users: 'Users',
    uploads: 'Uploads',
    downloads: 'Downloads',
    info: 'Info',
    logout: 'Logout',
  },
};

export const appTranslations: Record<AppLanguage, typeof english> = {
  en: english,
  'es-419': {
    language: 'Idioma',
    appearance: 'Apariencia',
    color: 'Color',
    themeModes: {
      system: { label: 'Sistema', title: 'Usar el tema del sistema' },
      light: { label: 'Claro', title: 'Tema claro' },
      dark: { label: 'Oscuro', title: 'Tema oscuro' },
    },
    themeColors: {
      default: 'Predeterminado',
      blue: 'Azul',
      red: 'Rojo',
      rose: 'Rosa',
      orange: 'Naranja',
      green: 'Verde',
      yellow: 'Amarillo',
      violet: 'Violeta',
    },
    settings: {
      workspace: 'Configuración del espacio de trabajo',
      account: 'Configuración de la cuenta',
      app: 'Configuración de la app',
      general: 'General',
      users: 'Usuarios',
      uploads: 'Cargas',
      downloads: 'Descargas',
      info: 'Información',
      logout: 'Cerrar sesión',
    },
  },
};
