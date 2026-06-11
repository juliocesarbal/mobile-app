/** Badge de riesgo de retraso (BAJO verde / MEDIO ambar / ALTO rojo). */
import React from 'react';
import { riesgoColors } from '../theme/theme';
import { Pill } from './ui';

export function RiesgoBadge({ riesgo }: { riesgo: string | null | undefined }) {
  if (!riesgo) return null;
  const c = riesgoColors[riesgo] ?? riesgoColors.MEDIO;
  return <Pill label={`Riesgo ${riesgo}`} bg={c.bg} fg={c.fg} />;
}
