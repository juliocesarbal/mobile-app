/**
 * Tema "editorial calido" — misma paleta piedra/ambar del panel web (frontend-web).
 * Ivory + carbon + gris calido, acento ambar/terracota. Sin azules.
 */

export const colors = {
  paper: '#f4f1ea', // fondo, ivory calido
  surface: '#fffdf9', // tarjetas, blanco calido
  surface2: '#faf6ee', // zonas suaves
  ink: '#1c1917', // casi negro calido (texto principal / botones)
  ink2: '#44403c', // texto secundario
  muted: '#837b70', // gris calido
  line: '#e7e1d5', // bordes
  line2: '#d9d2c4',
  accent: '#a8682f', // ambar/terracota tenue
  accentSoft: '#f0e3d2',
  ok: '#4d7c4a',
  warn: '#b45309',
  bad: '#a13b2f',
  white: '#fdfcf9',
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
};

export const font = {
  // Sin fuentes custom para no requerir assets; se usa la del sistema.
  display: undefined as string | undefined,
  body: undefined as string | undefined,
};

/** Colores de cada estado de encomienda (fondo translucido + texto legible). */
export const estadoColors: Record<string, { bg: string; fg: string }> = {
  REGISTRADO: { bg: colors.surface2, fg: colors.ink2 },
  EN_TRANSITO: { bg: colors.accentSoft, fg: colors.accent },
  EN_REPARTO: { bg: 'rgba(120,53,15,0.10)', fg: '#92400e' },
  ENTREGADO: { bg: 'rgba(77,124,74,0.16)', fg: colors.ok },
  RETRASADO: { bg: 'rgba(180,83,9,0.16)', fg: colors.warn },
  CON_INCIDENCIA: { bg: 'rgba(161,59,47,0.14)', fg: colors.bad },
};

/** Colores por nivel de riesgo (BAJO verde / MEDIO ambar / ALTO rojo). */
export const riesgoColors: Record<string, { bg: string; fg: string }> = {
  BAJO: { bg: 'rgba(77,124,74,0.14)', fg: colors.ok },
  MEDIO: { bg: colors.accentSoft, fg: colors.accent },
  ALTO: { bg: 'rgba(161,59,47,0.14)', fg: colors.bad },
};

/** Etiqueta legible para cada estado. */
export const estadoLabel: Record<string, string> = {
  REGISTRADO: 'Registrado',
  EN_TRANSITO: 'En transito',
  EN_REPARTO: 'En reparto',
  ENTREGADO: 'Entregado',
  RETRASADO: 'Retrasado',
  CON_INCIDENCIA: 'Con incidencia',
};
