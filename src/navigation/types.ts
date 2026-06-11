/** Tipos de navegacion (param lists). */

export type RootStackParamList = {
  Tabs: undefined;
  DetalleRuta: { rutaId: number };
  DetalleEnvio: { tracking: string };
  EscaneoQR: { tracking?: string } | undefined;
  ConfirmarEntrega: { tracking: string; qrValidado?: boolean };
  AnalizarFoto: { tracking?: string } | undefined;
  ReportarIncidente: { trackingRef?: string } | undefined;
};

export type TabsParamList = {
  Inicio: undefined;
  MiRuta: undefined;
  Avisos: undefined;
  Perfil: undefined;
};
