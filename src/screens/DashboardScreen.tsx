/** Inicio / Dashboard: KPIs del dia + ruta activa (CU-07 visualizacion). */
import React from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../store/AuthContext';
import { useRutas } from '../hooks/useRutas';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme/theme';
import { AppButton, Card, EmptyState, Loading, PageHead, Pill, Screen, text } from '../components/ui';
import { KpiCard } from '../components/KpiCard';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { session } = useAuth();
  const { kpis, rutaActiva, loading, refreshing, error, refresh } = useRutas();

  if (loading) return <Loading text="Cargando tu dia..." />;

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.ink} />}
    >
      <PageHead title={`Hola, ${primerNombre(session?.nombre)}`} subtitle="Resumen de tu jornada" />

      {error ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : null}

      <View style={styles.kpiGrid}>
        <KpiCard value={kpis.pendientes} label="Pendientes" tone="accent" />
        <KpiCard value={kpis.enReparto} label="En reparto" tone="warn" />
        <KpiCard value={kpis.entregadas} label="Entregadas" tone="ok" />
        <KpiCard value={kpis.conIncidencia} label="Con incidencia" tone="bad" />
      </View>

      <Text style={[text.h3, styles.sectionTitle]}>Ruta activa</Text>
      {rutaActiva ? (
        <Card>
          <View style={styles.rutaHead}>
            <Text style={text.h3}>Ruta #{rutaActiva.id}</Text>
            <Pill label={rutaActiva.estado} bg={colors.surface2} fg={colors.ink2} />
          </View>
          <Text style={styles.rutaMeta}>
            {rutaActiva.zona_ref ? `Zona: ${rutaActiva.zona_ref}` : 'Zona: —'} ·{' '}
            {rutaActiva.encomiendas.length} parada(s)
          </Text>
          <AppButton
            title="Ver mi ruta"
            variant="outline"
            onPress={() => navigation.navigate('Tabs', { screen: 'MiRuta' } as never)}
            style={styles.rutaBtn}
          />
        </Card>
      ) : (
        <Card>
          <EmptyState text="No tienes una ruta asignada todavia. El administrador la asigna desde el panel web." />
        </Card>
      )}

      <Text style={[text.h3, styles.sectionTitle]}>Acciones rapidas</Text>
      <View style={styles.actions}>
        <AppButton title="Escanear QR" variant="accent" onPress={() => navigation.navigate('EscaneoQR')} style={styles.action} />
        <AppButton title="Reportar incidente" variant="outline" onPress={() => navigation.navigate('ReportarIncidente')} style={styles.action} />
        <AppButton title="Analizar foto (IA)" variant="outline" onPress={() => navigation.navigate('AnalizarFoto')} style={styles.action} />
      </View>
    </Screen>
  );
}

function primerNombre(nombre?: string): string {
  if (!nombre) return 'asesor';
  return nombre.split(' ')[0];
}

const styles = StyleSheet.create({
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  sectionTitle: { marginTop: spacing.xl, marginBottom: spacing.md },
  rutaHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rutaMeta: { color: colors.muted, marginTop: 6, fontSize: 14 },
  rutaBtn: { marginTop: spacing.md },
  actions: { gap: spacing.sm },
  action: {},
  errorCard: { backgroundColor: 'rgba(161,59,47,0.08)', borderColor: 'rgba(161,59,47,0.3)', marginBottom: spacing.md },
  errorText: { color: colors.bad, fontSize: 13 },
});
