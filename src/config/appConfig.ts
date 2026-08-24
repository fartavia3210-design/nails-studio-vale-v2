export const appConfig = {
  appName: 'Nails Studio Vale',
  shortName: 'NailsVale',
  locale: 'es-CR',
  timezone: 'America/Costa_Rica',
  defaultCurrency: 'CRC'
} as const;

export type TabKey = 'home' | 'calendar' | 'appointments' | 'clients' | 'services' | 'settings';

export const navigationTabs: ReadonlyArray<{ key: TabKey; label: string; to: string }> = [
  { key: 'home', label: 'Inicio', to: '/' },
  { key: 'calendar', label: 'Calendario', to: '/calendario' },
  { key: 'appointments', label: 'Citas', to: '/citas' },
  { key: 'clients', label: 'Clientes', to: '/clientes' },
  { key: 'services', label: 'Servicios', to: '/servicios' },
  { key: 'settings', label: 'Ajustes', to: '/ajustes' }
];
