import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:5',
  releaseNotes: {
    en_US: `- Fix: Configure could not be saved, not even for a new banner, while a setting had a value that Fulcrum accepts but the form did not, such as a timeout of 10 seconds. The form now has the limits of Fulcrum itself, and 0 open files means no limit.
- Fix: a refused value typed into fulcrum.conf by hand kept Fulcrum from starting again. It is now removed before every start.
- Fix: Sync Progress and the Sync Complete notification now wait for the Blockchain Sync check of the node. Before, both could come too early while a node was catching up after some time offline.`,
    es_ES: `- Corrección: Configurar no se podía guardar, ni siquiera para un banner nuevo, mientras un ajuste tuviera un valor que Fulcrum acepta pero el formulario no, como un tiempo de espera de 10 segundos. El formulario tiene ahora los límites del propio Fulcrum, y 0 archivos abiertos significa sin límite.
- Corrección: un valor no admitido escrito a mano en fulcrum.conf impedía que Fulcrum volviera a arrancar. Ahora se elimina antes de cada arranque.
- Corrección: Progreso de sincronización y la notificación Sincronización completa esperan ahora a la comprobación Sincronización de la cadena del nodo. Antes, ambas podían llegar demasiado pronto mientras un nodo se ponía al día tras un tiempo sin conexión.`,
    de_DE: `- Korrektur: Konfigurieren ließ sich nicht speichern, nicht einmal für ein neues Banner, solange eine Einstellung einen Wert hatte, den Fulcrum annimmt, das Formular aber nicht, etwa ein Zeitlimit von 10 Sekunden. Das Formular hat jetzt die Grenzen von Fulcrum selbst, und 0 offene Dateien heißt kein Limit.
- Korrektur: Ein abgelehnter Wert, der von Hand in fulcrum.conf eingetragen war, verhinderte, dass Fulcrum wieder startete. Er wird jetzt vor jedem Start entfernt.
- Korrektur: Synchronisierungsfortschritt und die Benachrichtigung Synchronisierung abgeschlossen warten jetzt auf die Prüfung Blockchain-Synchronisierung des Knotens. Bisher konnten beide zu früh kommen, während ein Knoten nach einer Pause aufholte.`,
    pl_PL: `- Poprawka: akcji Konfiguruj nie dało się zapisać, nawet dla nowego banera, gdy ustawienie miało wartość, którą Fulcrum przyjmuje, a formularz nie, na przykład limit czasu 10 sekund. Formularz ma teraz limity samego Fulcrum, a 0 otwartych plików oznacza brak limitu.
- Poprawka: odrzucana wartość wpisana ręcznie do fulcrum.conf uniemożliwiała ponowne uruchomienie Fulcrum. Teraz jest usuwana przed każdym uruchomieniem.
- Poprawka: Postęp synchronizacji i powiadomienie Synchronizacja zakończona czekają teraz na kontrolę Synchronizacja łańcucha węzła. Wcześniej mogły pojawić się za wcześnie, gdy węzeł nadrabiał zaległości po przerwie.`,
    fr_FR: `- Correction : Configurer ne pouvait pas être enregistré, pas même pour une nouvelle bannière, tant qu’un réglage avait une valeur que Fulcrum accepte mais pas le formulaire, comme un délai de 10 secondes. Le formulaire a désormais les limites de Fulcrum lui-même, et 0 fichier ouvert signifie aucune limite.
- Correction : une valeur refusée, saisie à la main dans fulcrum.conf, empêchait Fulcrum de redémarrer. Elle est désormais retirée avant chaque démarrage.
- Correction : Progression de la synchronisation et la notification Synchronisation terminée attendent désormais le contrôle Synchronisation de la chaîne du nœud. Auparavant, les deux pouvaient arriver trop tôt pendant qu’un nœud rattrapait son retard après une période hors ligne.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
