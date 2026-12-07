import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:2',
  releaseNotes: {
    en_US: `- Runs Fulcrum 2.1.4.
- Fulcrum BCH no longer has access to its node’s data volume: it reads only the network and RPC login the node publishes for its dependents, and follows a change to either at once.
- While its node is not installed or is older than Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 or Knuth 1.10.0:1, Fulcrum BCH does not start and says so; it starts by itself once the node is updated. Update your node first.
- The node’s RPC login is no longer stored in Fulcrum’s configuration file or its backups.
- Knuth can be selected as the node, alongside Bitcoin Cash Node, Bitcoin Cash Daemon and Flowee the Hub.
- Electrum clients can connect over IPv6 as well as IPv4.
- Clearing the banner in Configure now gives clients Fulcrum’s built-in banner.
- When the node is on a chain Fulcrum cannot index, such as a temporary test network, Fulcrum waits and names the chain instead of retrying every few seconds, and starts by itself once the node is back on a supported chain.
- On Bitcoin Cash Node, the task asking for the full transaction index no longer comes back after every update once the index is on.`,
    es_ES: `- Ejecuta Fulcrum 2.1.4.
- Fulcrum BCH ya no tiene acceso al volumen de datos de su nodo: solo lee la red y el inicio de sesión RPC que el nodo publica para sus dependientes, y sigue al instante cualquier cambio en ellos.
- Mientras su nodo no esté instalado o sea anterior a Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 o Knuth 1.10.0:1, Fulcrum BCH no se inicia y lo indica; se inicia solo en cuanto el nodo se actualiza. Actualice primero su nodo.
- El inicio de sesión RPC del nodo ya no se guarda en el archivo de configuración de Fulcrum ni en sus copias de seguridad.
- Knuth se puede elegir como nodo, junto a Bitcoin Cash Node, Bitcoin Cash Daemon y Flowee the Hub.
- Los clientes Electrum pueden conectarse por IPv6 además de por IPv4.
- Vaciar el banner en Configurar ahora muestra a los clientes el banner integrado de Fulcrum.
- Cuando el nodo está en una cadena que Fulcrum no puede indexar, como una red de pruebas temporal, Fulcrum espera e indica la cadena en lugar de reintentar cada pocos segundos, y arranca solo cuando el nodo vuelve a una cadena compatible.
- Con Bitcoin Cash Node, la tarea que pide el índice completo de transacciones ya no reaparece tras cada actualización una vez activado el índice.`,
    de_DE: `- Verwendet Fulcrum 2.1.4.
- Fulcrum BCH hat keinen Zugriff mehr auf das Datenvolume seines Knotens: Es liest nur das Netzwerk und die RPC-Anmeldung, die der Knoten für abhängige Dienste veröffentlicht, und folgt einer Änderung daran sofort.
- Solange sein Knoten nicht installiert oder älter als Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 oder Knuth 1.10.0:1 ist, startet Fulcrum BCH nicht und meldet das; sobald der Knoten aktualisiert ist, startet es von selbst. Aktualisieren Sie zuerst Ihren Knoten.
- Die RPC-Anmeldung des Knotens wird nicht mehr in der Konfigurationsdatei von Fulcrum oder in seinen Backups gespeichert.
- Knuth kann als Knoten gewählt werden, neben Bitcoin Cash Node, Bitcoin Cash Daemon und Flowee the Hub.
- Electrum-Clients können sich über IPv6 wie über IPv4 verbinden.
- Ein geleertes Banner unter Konfigurieren zeigt Clients jetzt das eingebaute Banner von Fulcrum.
- Läuft der Knoten auf einer Chain, die Fulcrum nicht indizieren kann, etwa einem temporären Testnetz, wartet Fulcrum und nennt die Chain, statt es alle paar Sekunden erneut zu versuchen, und startet von selbst, sobald der Knoten wieder auf einer unterstützten Chain ist.
- Bei Bitcoin Cash Node kommt die Aufgabe, die den vollständigen Transaktionsindex verlangt, nach einem Update nicht mehr zurück, sobald der Index aktiv ist.`,
    pl_PL: `- Działa na Fulcrum 2.1.4.
- Fulcrum BCH nie ma już dostępu do woluminu danych swojego węzła: odczytuje tylko sieć i dane logowania RPC, które węzeł publikuje dla usług zależnych, i od razu podąża za ich zmianą.
- Dopóki jego węzeł nie jest zainstalowany lub jest starszy niż Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 lub Knuth 1.10.0:1, Fulcrum BCH nie uruchamia się i o tym informuje; uruchamia się sam po aktualizacji węzła. Najpierw zaktualizuj węzeł.
- Dane logowania RPC węzła nie są już przechowywane w pliku konfiguracyjnym Fulcrum ani w jego kopiach zapasowych.
- Knuth można wybrać jako węzeł, obok Bitcoin Cash Node, Bitcoin Cash Daemon i Flowee the Hub.
- Klienci Electrum mogą łączyć się przez IPv6, a nie tylko przez IPv4.
- Wyczyszczenie banera w Konfiguracji pokazuje teraz klientom wbudowany baner Fulcrum.
- Gdy węzeł jest na łańcuchu, którego Fulcrum nie potrafi indeksować, na przykład tymczasowej sieci testowej, Fulcrum czeka i podaje nazwę łańcucha zamiast ponawiać próbę co kilka sekund, a uruchamia się sam, gdy węzeł wróci na obsługiwany łańcuch.
- W przypadku Bitcoin Cash Node zadanie wymagające pełnego indeksu transakcji nie wraca już po każdej aktualizacji, gdy indeks jest włączony.`,
    fr_FR: `- Utilise Fulcrum 2.1.4.
- Fulcrum BCH n’a plus accès au volume de données de son nœud : il lit seulement le réseau et l’identifiant RPC que le nœud publie pour ses dépendants, et suit aussitôt tout changement de l’un ou de l’autre.
- Tant que son nœud n’est pas installé ou est antérieur à Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 ou Knuth 1.10.0:1, Fulcrum BCH ne démarre pas et l’indique ; il démarre de lui-même une fois le nœud mis à jour. Mettez d’abord votre nœud à jour.
- L’identifiant RPC du nœud n’est plus stocké dans le fichier de configuration de Fulcrum ni dans ses sauvegardes.
- Knuth peut être choisi comme nœud, aux côtés de Bitcoin Cash Node, Bitcoin Cash Daemon et Flowee the Hub.
- Les clients Electrum peuvent se connecter en IPv6 comme en IPv4.
- Vider la bannière dans Configurer donne désormais aux clients la bannière intégrée de Fulcrum.
- Quand le nœud est sur une chaîne que Fulcrum ne sait pas indexer, comme un réseau de test temporaire, Fulcrum attend et indique la chaîne au lieu de réessayer toutes les quelques secondes, et démarre de lui-même dès que le nœud revient sur une chaîne prise en charge.
- Avec Bitcoin Cash Node, la tâche demandant l’index complet des transactions ne revient plus après chaque mise à jour une fois l’index activé.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
