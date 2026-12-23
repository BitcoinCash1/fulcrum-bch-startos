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
- Fix: after restoring a backup, Fulcrum again notifies you when its rebuilt index is ready.
- Fix: Fulcrum no longer restarts itself right after it finishes building its index.
- Index data left in an existing backup by older versions is removed at the next backup.`,
    es_ES: `- Corrección: una comprobación de estado podía quedarse bloqueada y detener el servicio podía tardar más de lo debido.
- Corrección: tras restaurar una copia de seguridad, Fulcrum vuelve a avisarle cuando el índice reconstruido está listo.
- Corrección: Fulcrum ya no se reinicia por sí solo justo después de terminar de construir su índice.
- Los datos del índice que versiones anteriores dejaron en una copia de seguridad existente se eliminan en la próxima copia.`,
    de_DE: `- Korrektur: Eine Zustandsprüfung konnte hängen bleiben, und das Stoppen des Dienstes konnte länger dauern als nötig.
- Korrektur: Nach dem Wiederherstellen eines Backups benachrichtigt Fulcrum Sie wieder, sobald der neu aufgebaute Index bereit ist.
- Korrektur: Fulcrum startet nicht mehr von selbst neu, direkt nachdem der Index fertig aufgebaut ist.
- Indexdaten, die ältere Versionen in einem bestehenden Backup hinterlassen haben, werden beim nächsten Backup entfernt.`,
    pl_PL: `- Poprawka: kontrola stanu mogła się zawiesić, a zatrzymanie usługi mogło trwać dłużej, niż powinno.
- Poprawka: po przywróceniu kopii zapasowej Fulcrum znów powiadamia, gdy odbudowany indeks jest gotowy.
- Poprawka: Fulcrum nie uruchamia się już samoczynnie ponownie zaraz po zbudowaniu indeksu.
- Dane indeksu pozostawione w istniejącej kopii zapasowej przez starsze wersje są usuwane przy następnej kopii.`,
    fr_FR: `- Correction : une vérification d’état pouvait rester bloquée et l’arrêt du service pouvait prendre plus de temps que nécessaire.
- Correction : après la restauration d’une sauvegarde, Fulcrum vous avertit à nouveau lorsque l’index reconstruit est prêt.
- Correction : Fulcrum ne redémarre plus de lui-même juste après avoir terminé la construction de son index.
- Les données d’index laissées dans une sauvegarde existante par d’anciennes versions sont supprimées à la prochaine sauvegarde.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
