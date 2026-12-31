import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { fulcrumConf } from '../fileModels/fulcrum.conf'
import { storeJson } from '../fileModels/store.json'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const v_2_1_4_7 = VersionInfo.of({
  version: '2.1.4:7',
  releaseNotes: {
    en_US: `- New: the Electrum interface has an encrypted address, ssl://, beside the plain one, tcp://. The plain address and its port stay as they were.
- New: once the index of a chain is complete, Fulcrum restarts once and runs with 512 MiB of database memory instead of up to 2048 MiB. A value you set in Configure stays. The 2048 that older versions entered there by themselves is removed. If you chose 2048 yourself, check that it is still set.
- New: Max Address History in Configure. An address with more than 125000 transactions shows an empty or partial history and balance. Raise the limit if you use one.
- Fix: other services on the server and wallets connected through Tor shared one limit of 12 connections, and Fulcrum refused every further one. The limit no longer applies to them.
- Change: the Sync Complete notification now comes for every chain, not only for the first one. After this update it also comes once for an index that was already complete.
- Fix for 2.1.4:6: after an update during an index build, that index could count as complete. The rest of the build then ran with less memory, and no Sync Complete notification came at its end.`,
    es_ES: `- Nuevo: la interfaz Electrum tiene una dirección cifrada, ssl://, junto a la dirección sin cifrar, tcp://. La dirección sin cifrar y su puerto siguen siendo los mismos.
- Nuevo: cuando el índice de una cadena está completo, Fulcrum se reinicia una vez y funciona con 512 MiB de memoria de base de datos en lugar de hasta 2048 MiB. Un valor que hayas fijado en Configurar se conserva. El 2048 que las versiones antiguas ponían allí por sí mismas se elimina. Si elegiste tú mismo 2048, comprueba que sigue fijado.
- Nuevo: Historial máximo por dirección en Configurar. Una dirección con más de 125000 transacciones muestra un historial y un saldo vacíos o parciales. Aumenta el límite si usas una.
- Corrección: los demás servicios del servidor y las carteras conectadas por Tor compartían un único límite de 12 conexiones, y Fulcrum rechazaba todas las siguientes. El límite ya no se les aplica.
- Cambio: la notificación Sincronización completa llega ahora para cada cadena, no solo para la primera. Tras esta actualización llega también una vez para un índice que ya estaba completo.
- Corrección de 2.1.4:6: tras una actualización durante la construcción de un índice, este podía contar como completo. El resto de la construcción se hacía entonces con menos memoria, y al final no llegaba la notificación Sincronización completa.`,
    de_DE: `- Neu: Die Schnittstelle Electrum hat neben der unverschlüsselten Adresse, tcp://, eine verschlüsselte, ssl://. Die unverschlüsselte Adresse und ihr Port bleiben, wie sie waren.
- Neu: Sobald der Index einer Chain vollständig ist, startet Fulcrum einmal neu und läuft mit 512 MiB Datenbankspeicher statt mit bis zu 2048 MiB. Ein Wert, den du unter Konfigurieren gesetzt hast, bleibt. Die 2048, die ältere Versionen dort von selbst eingetragen hatten, wird entfernt. Wenn du 2048 selbst gewählt hast, prüfe, ob der Wert noch gesetzt ist.
- Neu: Maximaler Adressverlauf unter Konfigurieren. Eine Adresse mit mehr als 125000 Transaktionen zeigt einen leeren oder unvollständigen Verlauf und Kontostand. Erhöhe die Grenze, wenn du eine solche nutzt.
- Korrektur: Über Tor verbundene Wallets und andere Dienste auf dem Server teilten sich eine Grenze von 12 Verbindungen, und Fulcrum lehnte jede weitere ab. Die Grenze gilt für sie nicht mehr.
- Änderung: Die Benachrichtigung Synchronisierung abgeschlossen kommt jetzt für jede Chain, nicht nur für die erste. Nach diesem Update kommt sie auch einmal für einen Index, der schon vollständig war.
- Korrektur zu 2.1.4:6: Nach einem Update während des Indexaufbaus konnte dieser Index als vollständig gelten. Der Rest des Aufbaus lief dann mit weniger Speicher, und am Ende kam keine Benachrichtigung Synchronisierung abgeschlossen.`,
    pl_PL: `- Nowość: interfejs Electrum ma obok nieszyfrowanego adresu, tcp://, także szyfrowany, ssl://. Nieszyfrowany adres i jego port pozostają bez zmian.
- Nowość: gdy indeks łańcucha jest ukończony, Fulcrum uruchamia się raz ponownie i działa z 512 MiB pamięci bazy danych zamiast nawet 2048 MiB. Wartość ustawiona przez ciebie w Konfiguruj pozostaje. Wartość 2048, którą starsze wersje wpisywały tam same, zostaje usunięta. Jeśli 2048 to twój wybór, sprawdź, czy ta wartość nadal jest ustawiona.
- Nowość: Maksymalna historia adresu w Konfiguruj. Adres z ponad 125000 transakcji pokazuje pustą lub niepełną historię i saldo. Zwiększ limit, jeśli używasz takiego adresu.
- Poprawka: inne usługi na serwerze i portfele połączone przez Tor dzieliły jeden limit 12 połączeń, a Fulcrum odrzucał każde kolejne. Limit już ich nie dotyczy.
- Zmiana: powiadomienie Synchronizacja zakończona pojawia się teraz dla każdego łańcucha, nie tylko dla pierwszego. Po tej aktualizacji pojawi się też raz dla indeksu, który był już ukończony.
- Poprawka do 2.1.4:6: po aktualizacji w trakcie budowy indeksu mógł on zostać uznany za ukończony. Dalsza budowa przebiegała wtedy z mniejszą pamięcią, a na jej końcu nie pojawiało się powiadomienie Synchronizacja zakończona.`,
    fr_FR: `- Nouveau : l’interface Electrum a une adresse chiffrée, ssl://, à côté de l’adresse non chiffrée, tcp://. L’adresse non chiffrée et son port restent les mêmes.
- Nouveau : une fois l’index d’une chaîne terminé, Fulcrum redémarre une fois et fonctionne avec 512 Mio de mémoire de base de données au lieu de 2048 Mio au plus. Une valeur que vous avez définie dans Configurer est conservée. La valeur 2048 que les anciennes versions y inscrivaient d’elles-mêmes est supprimée. Si vous aviez choisi 2048 vous-même, vérifiez que cette valeur est toujours définie.
- Nouveau : Historique maximal par adresse dans Configurer. Une adresse de plus de 125000 transactions affiche un historique et un solde vides ou partiels. Augmentez la limite si vous en utilisez une.
- Correction : les autres services du serveur et les portefeuilles connectés par Tor partageaient une seule limite de 12 connexions, et Fulcrum refusait toutes les suivantes. La limite ne s’applique plus à eux.
- Changement : la notification Synchronisation terminée arrive désormais pour chaque chaîne, et non plus seulement pour la première. Après cette mise à jour, elle arrive aussi une fois pour un index déjà terminé.
- Correction de 2.1.4:6 : après une mise à jour pendant la construction d’un index, celui-ci pouvait être considéré comme terminé. La suite de la construction se faisait alors avec moins de mémoire, et aucune notification Synchronisation terminée n’arrivait à la fin.`,
  },
  migrations: {
    up: async ({ effects }) => {
      // Versions before 2.1.1:17 wrote five defaults together, 2048 MiB among
      // them. A 2048 without the other four was set in Configure and stays.
      const conf = await fulcrumConf.read().once()
      const defaults = [
        conf?.bitcoind_timeout,
        conf?.bitcoind_clients,
        conf?.worker_threads,
        conf?.db_max_open_files,
      ]
      if (conf?.db_mem === 2048 && !defaults.includes(undefined)) {
        await fulcrumConf.merge(effects, { db_mem: undefined })
      }
      // 2.1.4:6 could mark an index that was still being built.
      await storeJson.update(
        effects,
        (store) => store && { ...store, indexed: {} },
      )
    },
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
