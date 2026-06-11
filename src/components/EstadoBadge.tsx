/** Badge de estado de encomienda con el color del panel web. */
import React from 'react';
import { estadoColors, estadoLabel } from '../theme/theme';
import { Pill } from './ui';

export function EstadoBadge({ estado }: { estado: string }) {
  const c = estadoColors[estado] ?? estadoColors.REGISTRADO;
  return <Pill label={estadoLabel[estado] ?? estado} bg={c.bg} fg={c.fg} />;
}
