import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:4',
  releaseNotes: {
    en_US: `- Fix: a health check could get stuck, and stopping the service could take longer than it should.
- Fix: Configure accepted values that Fulcrum refuses, and Fulcrum then no longer started. Such values are no longer accepted, and saved ones are ignored.
- Fix: a changed performance setting now takes effect when you save it. Fulcrum restarts by itself.
- Fix: while the node is still syncing, Fulcrum no longer reports itself as synced.
- Fix: after restoring a backup or deleting an index, Fulcrum again notifies you when the rebuilt index is ready.
- Fix: Fulcrum no longer restarts itself right after it finishes building its index.
- Index data left in an existing backup by older versions is removed at the next backup.`,
    es_ES: `- Corrección: una comprobación de estado podía quedarse bloqueada y detener el servicio podía tardar más de lo debido.
- Corrección: Configurar aceptaba valores que Fulcrum rechaza, y Fulcrum ya no arrancaba. Esos valores ya no se aceptan y los guardados se ignoran.
- Corrección: un ajuste de rendimiento modificado se aplica ahora al guardarlo. Fulcrum se reinicia por sí solo.
- Corrección: mientras el nodo todavía se sincroniza, Fulcrum ya no se muestra como sincronizado.
- Corrección: tras restaurar una copia de seguridad o eliminar un índice, Fulcrum vuelve a avisarle cuando el índice reconstruido está listo.
- Corrección: Fulcrum ya no se reinicia por sí solo justo después de terminar de construir su índice.
- Los datos del índice que versiones anteriores dejaron en una copia de seguridad existente se eliminan en la próxima copia.`,
    de_DE: `- Korrektur: Eine Zustandsprüfung konnte hängen bleiben, und das Stoppen des Dienstes konnte länger dauern als nötig.
- Korrektur: Konfigurieren nahm Werte an, die Fulcrum ablehnt, und Fulcrum startete dann nicht mehr. Solche Werte werden nicht mehr angenommen, und gespeicherte werden ignoriert.
- Korrektur: Eine geänderte Leistungseinstellung gilt jetzt, sobald Sie sie speichern. Fulcrum startet dazu von selbst neu.
- Korrektur: Solange der Knoten noch synchronisiert, meldet Fulcrum sich nicht mehr als synchronisiert.
- Korrektur: Nach dem Wiederherstellen eines Backups oder dem Löschen eines Index benachrichtigt Fulcrum Sie wieder, sobald der neu aufgebaute Index bereit ist.
- Korrektur: Fulcrum startet nicht mehr von selbst neu, direkt nachdem der Index fertig aufgebaut ist.
- Indexdaten, die ältere Versionen in einem bestehenden Backup hinterlassen haben, werden beim nächsten Backup entfernt.`,
    pl_PL: `- Poprawka: kontrola stanu mogła się zawiesić, a zatrzymanie usługi mogło trwać dłużej, niż powinno.
- Poprawka: akcja Konfiguruj przyjmowała wartości, które Fulcrum odrzuca, i Fulcrum przestawał się uruchamiać. Takie wartości nie są już przyjmowane, a zapisane są pomijane.
- Poprawka: zmienione ustawienie wydajności działa teraz od razu po zapisaniu. Fulcrum sam uruchamia się ponownie.
- Poprawka: gdy węzeł nadal się synchronizuje, Fulcrum nie zgłasza już, że jest zsynchronizowany.
- Poprawka: po przywróceniu kopii zapasowej lub usunięciu indeksu Fulcrum znów powiadamia, gdy odbudowany indeks jest gotowy.
- Poprawka: Fulcrum nie uruchamia się już samoczynnie ponownie zaraz po zbudowaniu indeksu.
- Dane indeksu pozostawione w istniejącej kopii zapasowej przez starsze wersje są usuwane przy następnej kopii.`,
    fr_FR: `- Correction : une vérification d’état pouvait rester bloquée et l’arrêt du service pouvait prendre plus de temps que nécessaire.
- Correction : Configurer acceptait des valeurs que Fulcrum refuse, et Fulcrum ne démarrait alors plus. Ces valeurs ne sont plus acceptées et celles déjà enregistrées sont ignorées.
- Correction : un réglage de performance modifié s’applique désormais dès son enregistrement. Fulcrum redémarre de lui-même.
- Correction : tant que le nœud se synchronise encore, Fulcrum ne se déclare plus synchronisé.
- Correction : après la restauration d’une sauvegarde ou la suppression d’un index, Fulcrum vous avertit à nouveau lorsque l’index reconstruit est prêt.
- Correction : Fulcrum ne redémarre plus de lui-même juste après avoir terminé la construction de son index.
- Les données d’index laissées dans une sauvegarde existante par d’anciennes versions sont supprimées à la prochaine sauvegarde.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
