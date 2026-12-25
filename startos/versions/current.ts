import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.1.4:1',
  releaseNotes: {
    en_US: `- Fix: Configure accepted values that Fulcrum refuses, and Fulcrum then no longer started. Such values are no longer accepted, and saved ones are ignored.
- Fix: a changed performance setting now takes effect when you save it. Fulcrum restarts by itself.
- Fix: while the node is still syncing, Fulcrum no longer reports itself as synced.`,
    es_ES: `- Corrección: Configurar aceptaba valores que Fulcrum rechaza, y Fulcrum ya no arrancaba. Esos valores ya no se aceptan y los guardados se ignoran.
- Corrección: un ajuste de rendimiento modificado se aplica ahora al guardarlo. Fulcrum se reinicia por sí solo.
- Corrección: mientras el nodo todavía se sincroniza, Fulcrum ya no se muestra como sincronizado.`,
    de_DE: `- Korrektur: Konfigurieren nahm Werte an, die Fulcrum ablehnt, und Fulcrum startete dann nicht mehr. Solche Werte werden nicht mehr angenommen, und gespeicherte werden ignoriert.
- Korrektur: Eine geänderte Leistungseinstellung gilt jetzt, sobald Sie sie speichern. Fulcrum startet dazu von selbst neu.
- Korrektur: Solange der Knoten noch synchronisiert, meldet Fulcrum sich nicht mehr als synchronisiert.`,
    pl_PL: `- Poprawka: akcja Konfiguruj przyjmowała wartości, które Fulcrum odrzuca, i Fulcrum przestawał się uruchamiać. Takie wartości nie są już przyjmowane, a zapisane są pomijane.
- Poprawka: zmienione ustawienie wydajności działa teraz od razu po zapisaniu. Fulcrum sam uruchamia się ponownie.
- Poprawka: gdy węzeł nadal się synchronizuje, Fulcrum nie zgłasza już, że jest zsynchronizowany.`,
    fr_FR: `- Correction : Configurer acceptait des valeurs que Fulcrum refuse, et Fulcrum ne démarrait alors plus. Ces valeurs ne sont plus acceptées et celles déjà enregistrées sont ignorées.
- Correction : un réglage de performance modifié s’applique désormais dès son enregistrement. Fulcrum redémarre de lui-même.
- Correction : tant que le nœud se synchronise encore, Fulcrum ne se déclare plus synchronisé.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
