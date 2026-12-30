import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:8',
  releaseNotes: {
    en_US:
      '- Fix: if the node finished its sync a few blocks ahead of Fulcrum, the Sync Complete notification and the restart with less database memory came before the index was complete. Fulcrum now waits until its newest block is the same as the node’s.',
    es_ES:
      '- Corrección: si el nodo terminaba su sincronización unos bloques por delante de Fulcrum, la notificación Sincronización completa y el reinicio con menos memoria de base de datos llegaban antes de que el índice estuviera completo. Fulcrum espera ahora hasta que su bloque más reciente sea el mismo que el del nodo.',
    de_DE:
      '- Korrektur: Wenn der Knoten seine Synchronisierung einige Blöcke vor Fulcrum abschloss, kamen die Benachrichtigung Synchronisierung abgeschlossen und der Neustart mit weniger Datenbankspeicher, bevor der Index vollständig war. Fulcrum wartet jetzt, bis sein neuester Block derselbe ist wie der des Knotens.',
    pl_PL:
      '- Poprawka: jeśli węzeł kończył synchronizację kilka bloków przed Fulcrum, powiadomienie Synchronizacja zakończona i ponowne uruchomienie z mniejszą pamięcią bazy danych następowały, zanim indeks był ukończony. Fulcrum czeka teraz, aż jego najnowszy blok będzie taki sam jak najnowszy blok węzła.',
    fr_FR:
      '- Correction : si le nœud terminait sa synchronisation avec quelques blocs d’avance sur Fulcrum, la notification Synchronisation terminée et le redémarrage avec moins de mémoire de base de données arrivaient avant que l’index soit terminé. Fulcrum attend désormais que son bloc le plus récent soit le même que celui du nœud.',
  },
  migrations: {
    up: async () => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
