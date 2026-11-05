import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:1',
  releaseNotes: {
    en_US: `Stops Fulcrum from exhausting the server's memory when its node is on a chain it cannot index, and from refusing to start on Bitcoin Cash Node after an update.

When the node moved to a chain Fulcrum has no index for, such as a temporary test network, Fulcrum failed to start, StartOS retried it every few seconds, and every attempt left a container behind — several gigabytes overnight. Fulcrum now waits instead: its Electrum health check names the chain, and it starts by itself once the node is back on a supported chain. A start that fails for any other reason now cleans up after itself.

On Bitcoin Cash Node, the task asking for an unpruned node with the full transaction index came back after every install and update even when the node already met it, and kept Fulcrum from starting until it was run again. It now stays resolved once the transaction index is on.`,
    es_ES: `Evita que Fulcrum agote la memoria del servidor cuando su nodo está en una cadena que no puede indexar, y que se niegue a arrancar con Bitcoin Cash Node tras una actualización.

Cuando el nodo pasaba a una cadena para la que Fulcrum no tiene índice, como una red de pruebas temporal, Fulcrum no arrancaba, StartOS lo reintentaba cada pocos segundos y cada intento dejaba un contenedor atrás: varios gigabytes en una noche. Ahora Fulcrum espera: su comprobación de salud Electrum indica la cadena, y arranca solo cuando el nodo vuelve a una cadena compatible. Un arranque que falla por cualquier otro motivo ahora limpia lo que creó.

Con Bitcoin Cash Node, la tarea que pide un nodo sin poda y con el índice completo de transacciones reaparecía tras cada instalación y actualización aunque el nodo ya lo cumpliera, e impedía arrancar Fulcrum hasta volver a ejecutarla. Ahora queda resuelta en cuanto el índice de transacciones está activado.`,
    de_DE: `Verhindert, dass Fulcrum den Speicher des Servers aufbraucht, wenn sein Knoten auf einer Chain läuft, die es nicht indizieren kann, und dass es nach einem Update mit Bitcoin Cash Node nicht startet.

Wechselte der Knoten auf eine Chain, für die Fulcrum keinen Index hat, etwa ein temporäres Testnetz, scheiterte der Start, StartOS versuchte es alle paar Sekunden erneut, und jeder Versuch ließ einen Container zurück — über Nacht mehrere Gigabyte. Fulcrum wartet jetzt stattdessen: seine Electrum-Statusprüfung nennt die Chain, und es startet von selbst, sobald der Knoten wieder auf einer unterstützten Chain ist. Ein Start, der aus einem anderen Grund scheitert, räumt jetzt hinter sich auf.

Bei Bitcoin Cash Node kam die Aufgabe, die einen ungeprunten Knoten mit vollständigem Transaktionsindex verlangt, nach jeder Installation und jedem Update zurück, auch wenn der Knoten sie bereits erfüllte, und verhinderte den Start von Fulcrum, bis sie erneut ausgeführt wurde. Sie bleibt jetzt erledigt, sobald der Transaktionsindex aktiv ist.`,
    pl_PL: `Zapobiega wyczerpaniu pamięci serwera przez Fulcrum, gdy jego węzeł jest na łańcuchu, którego Fulcrum nie potrafi indeksować, oraz odmowie startu z Bitcoin Cash Node po aktualizacji.

Gdy węzeł przechodził na łańcuch, dla którego Fulcrum nie ma indeksu, na przykład tymczasową sieć testową, Fulcrum nie startował, StartOS ponawiał próbę co kilka sekund, a każda próba zostawiała po sobie kontener — przez noc kilka gigabajtów. Teraz Fulcrum czeka: jego test zdrowia Electrum podaje nazwę łańcucha, a usługa startuje sama, gdy węzeł wróci na obsługiwany łańcuch. Start, który nie powiedzie się z innego powodu, sprząta teraz po sobie.

W przypadku Bitcoin Cash Node zadanie wymagające węzła bez przycinania i z pełnym indeksem transakcji wracało po każdej instalacji i aktualizacji, nawet gdy węzeł już je spełniał, i blokowało start Fulcrum do czasu ponownego wykonania. Teraz pozostaje rozwiązane, gdy indeks transakcji jest włączony.`,
    fr_FR: `Empêche Fulcrum d'épuiser la mémoire du serveur quand son nœud est sur une chaîne qu'il ne sait pas indexer, et de refuser de démarrer avec Bitcoin Cash Node après une mise à jour.

Quand le nœud passait sur une chaîne pour laquelle Fulcrum n'a pas d'index, comme un réseau de test temporaire, Fulcrum ne démarrait pas, StartOS réessayait toutes les quelques secondes et chaque tentative laissait un conteneur derrière elle — plusieurs gigaoctets en une nuit. Fulcrum attend désormais : son contrôle de santé Electrum indique la chaîne, et il démarre de lui-même dès que le nœud revient sur une chaîne prise en charge. Un démarrage qui échoue pour une autre raison fait maintenant le ménage derrière lui.

Avec Bitcoin Cash Node, la tâche demandant un nœud non élagué avec l'index complet des transactions revenait après chaque installation et mise à jour, même quand le nœud la satisfaisait déjà, et bloquait le démarrage de Fulcrum jusqu'à une nouvelle exécution. Elle reste désormais résolue dès que l'index des transactions est activé.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
