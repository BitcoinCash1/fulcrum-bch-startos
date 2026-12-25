import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { existsSync } from 'node:fs'
import { fulcrumConf } from '../fileModels/fulcrum.conf'
import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { networkDir, NETWORKS } from '../utils'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:6',
  releaseNotes: {
    en_US: `- New: the Electrum interface has an encrypted address, ssl://, beside the plain one, tcp://. The plain address and its port stay as they were.
- New: once the index of a chain is complete, Fulcrum restarts once and runs with 512 MiB of database memory instead of up to 2048 MiB. A value set in Configure stays, except 2048, which older versions had set by themselves. If you chose 2048 yourself, set it again.
- New: Max Address History in Configure. An address with more than 125000 transactions shows an empty or partial history and balance. Raise the limit if you use one.
- Fix: wallets connected through Tor and other services on the server shared one limit of 12 connections, and Fulcrum refused every further one. The limit no longer applies to them.
- Change: the Sync Complete notification now comes for every chain, not only for the first one.`,
    es_ES: `- Nuevo: la interfaz Electrum tiene una dirección cifrada, ssl://, junto a la dirección sin cifrar, tcp://. La dirección sin cifrar y su puerto siguen siendo los mismos.
- Nuevo: cuando el índice de una cadena está completo, Fulcrum se reinicia una vez y funciona con 512 MiB de memoria de base de datos en lugar de hasta 2048 MiB. Un valor fijado en Configurar se conserva, salvo 2048, que las versiones antiguas fijaban por sí mismas. Si 2048 fue tu elección, vuelve a establecerlo.
- Nuevo: Historial máximo por dirección en Configurar. Una dirección con más de 125000 transacciones muestra un historial y un saldo vacíos o parciales. Aumenta el límite si usas una.
- Corrección: las carteras conectadas por Tor y los demás servicios del servidor compartían un único límite de 12 conexiones, y Fulcrum rechazaba todas las siguientes. El límite ya no se les aplica.
- Cambio: la notificación Sincronización completa llega ahora para cada cadena, no solo para la primera.`,
    de_DE: `- Neu: Die Schnittstelle Electrum hat neben der unverschlüsselten Adresse, tcp://, eine verschlüsselte, ssl://. Die unverschlüsselte Adresse und ihr Port bleiben, wie sie waren.
- Neu: Sobald der Index einer Chain vollständig ist, startet Fulcrum einmal neu und läuft mit 512 MiB Datenbankspeicher statt mit bis zu 2048 MiB. Ein unter Konfigurieren gesetzter Wert bleibt, außer 2048, das ältere Versionen von selbst gesetzt hatten. Wenn du 2048 selbst gewählt hast, setze den Wert erneut.
- Neu: Maximaler Adressverlauf unter Konfigurieren. Eine Adresse mit mehr als 125000 Transaktionen zeigt einen leeren oder unvollständigen Verlauf und Kontostand. Erhöhe die Grenze, wenn du eine solche nutzt.
- Korrektur: Über Tor verbundene Wallets und andere Dienste auf dem Server teilten sich eine Grenze von 12 Verbindungen, und Fulcrum lehnte jede weitere ab. Die Grenze gilt für sie nicht mehr.
- Änderung: Die Benachrichtigung Synchronisierung abgeschlossen kommt jetzt für jede Chain, nicht nur für die erste.`,
    pl_PL: `- Nowość: interfejs Electrum ma obok nieszyfrowanego adresu, tcp://, także szyfrowany, ssl://. Nieszyfrowany adres i jego port pozostają bez zmian.
- Nowość: gdy indeks łańcucha jest ukończony, Fulcrum uruchamia się raz ponownie i działa z 512 MiB pamięci bazy danych zamiast nawet 2048 MiB. Wartość ustawiona w Konfiguruj pozostaje, z wyjątkiem 2048, którą starsze wersje ustawiały same. Jeśli 2048 to twój wybór, ustaw tę wartość ponownie.
- Nowość: Maksymalna historia adresu w Konfiguruj. Adres z ponad 125000 transakcji pokazuje pustą lub niepełną historię i saldo. Zwiększ limit, jeśli używasz takiego adresu.
- Poprawka: portfele połączone przez Tor i inne usługi na serwerze dzieliły jeden limit 12 połączeń, a Fulcrum odrzucał każde kolejne. Limit już ich nie dotyczy.
- Zmiana: powiadomienie Synchronizacja zakończona pojawia się teraz dla każdego łańcucha, nie tylko dla pierwszego.`,
    fr_FR: `- Nouveau : l’interface Electrum a une adresse chiffrée, ssl://, à côté de l’adresse non chiffrée, tcp://. L’adresse non chiffrée et son port restent les mêmes.
- Nouveau : une fois l’index d’une chaîne terminé, Fulcrum redémarre une fois et fonctionne avec 512 Mio de mémoire de base de données au lieu de 2048 Mio au plus. Une valeur définie dans Configurer est conservée, sauf 2048, que les anciennes versions définissaient d’elles-mêmes. Si vous aviez choisi 2048 vous-même, définissez-la à nouveau.
- Nouveau : Historique maximal par adresse dans Configurer. Une adresse de plus de 125000 transactions affiche un historique et un solde vides ou partiels. Augmentez la limite si vous en utilisez une.
- Correction : les portefeuilles connectés par Tor et les autres services du serveur partageaient une seule limite de 12 connexions, et Fulcrum refusait toutes les suivantes. La limite ne s’applique plus à eux.
- Changement : la notification Synchronisation terminée arrive désormais pour chaque chaîne, et non plus seulement pour la première.`,
  },
  migrations: {
    up: async ({ effects }) => {
      const conf = await fulcrumConf
        .read(({ datadir, db_mem }) => ({ datadir, db_mem }))
        .once()
      // The default that versions before 2.1.1:17 wrote.
      if (conf?.db_mem === 2048) {
        await fulcrumConf.merge(effects, { db_mem: undefined })
      }
      // Until now one flag for all chains. It counts for the one Fulcrum ran on
      // last, unless that index has been deleted since.
      const last = NETWORKS.find((n) => networkDir(n) === conf?.datadir)
      const kept = last && existsSync(sdk.volumes.main.subpath(last))
      await storeJson.update(effects, (store) => {
        if (!store) return null
        const { syncNotified, ...others } = store
        return {
          ...others,
          indexed: syncNotified && kept ? { [last]: true } : {},
        }
      })
    },
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
