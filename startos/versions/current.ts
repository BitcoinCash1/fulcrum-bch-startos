import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.1.1:24',
  releaseNotes: {
    en_US: `- Numeric values read from fulcrum.conf are now validated after conversion, so a hand-edited non-numeric value, Infinity or overflow falls back to Fulcrum's default instead of writing NaN back.
- Fix: a health check could get stuck, and stopping the service could take longer than it should.
- Fix: after restoring a backup, Fulcrum again notifies you when its rebuilt index is ready.
- Fix: Fulcrum no longer restarts itself right after it finishes building its index.
- Index data left in an existing backup by older versions is removed at the next backup.`,
    es_ES: `- Los valores numéricos leídos de fulcrum.conf ahora se validan tras la conversión, por lo que un valor no numérico editado a mano, Infinity o un desbordamiento vuelve al valor predeterminado de Fulcrum en lugar de escribir NaN.
- Corrección: una comprobación de estado podía quedarse bloqueada y detener el servicio podía tardar más de lo debido.
- Corrección: tras restaurar una copia de seguridad, Fulcrum vuelve a avisarle cuando el índice reconstruido está listo.
- Corrección: Fulcrum ya no se reinicia por sí solo justo después de terminar de construir su índice.
- Los datos del índice que versiones anteriores dejaron en una copia de seguridad existente se eliminan en la próxima copia.`,
    de_DE: `- Aus fulcrum.conf gelesene Zahlenwerte werden nach der Umwandlung geprüft, sodass ein von Hand eingetragener nicht-numerischer Wert, Infinity oder ein Überlauf auf Fulcrums Standard zurückfällt, statt NaN zurückzuschreiben.
- Korrektur: Eine Zustandsprüfung konnte hängen bleiben, und das Stoppen des Dienstes konnte länger dauern als nötig.
- Korrektur: Nach dem Wiederherstellen eines Backups benachrichtigt Fulcrum Sie wieder, sobald der neu aufgebaute Index bereit ist.
- Korrektur: Fulcrum startet nicht mehr von selbst neu, direkt nachdem der Index fertig aufgebaut ist.
- Indexdaten, die ältere Versionen in einem bestehenden Backup hinterlassen haben, werden beim nächsten Backup entfernt.`,
    pl_PL: `- Wartości liczbowe odczytane z fulcrum.conf są teraz sprawdzane po konwersji, dzięki czemu ręcznie wpisana wartość nieliczbowa, Infinity lub przepełnienie wraca do domyślnej wartości Fulcrum zamiast zapisywać NaN.
- Poprawka: kontrola stanu mogła się zawiesić, a zatrzymanie usługi mogło trwać dłużej, niż powinno.
- Poprawka: po przywróceniu kopii zapasowej Fulcrum znów powiadamia, gdy odbudowany indeks jest gotowy.
- Poprawka: Fulcrum nie uruchamia się już samoczynnie ponownie zaraz po zbudowaniu indeksu.
- Dane indeksu pozostawione w istniejącej kopii zapasowej przez starsze wersje są usuwane przy następnej kopii.`,
    fr_FR: `- Les valeurs numériques lues dans fulcrum.conf sont désormais validées après conversion, afin qu’une valeur non numérique modifiée à la main, Infinity ou un dépassement revienne à la valeur par défaut de Fulcrum au lieu d’écrire NaN.
- Correction : une vérification d’état pouvait rester bloquée et l’arrêt du service pouvait prendre plus de temps que nécessaire.
- Correction : après la restauration d’une sauvegarde, Fulcrum vous avertit à nouveau lorsque l’index reconstruit est prêt.
- Correction : Fulcrum ne redémarre plus de lui-même juste après avoir terminé la construction de son index.
- Les données d’index laissées dans une sauvegarde existante par d’anciennes versions sont supprimées à la prochaine sauvegarde.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
