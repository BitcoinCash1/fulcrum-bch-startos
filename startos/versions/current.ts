import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'
import { fulcrumConf } from '../fileModels/fulcrum.conf'

export const current = VersionInfo.of({
  version: '2.1.4:0',
  releaseNotes: {
    en_US: `- Updates Fulcrum from 2.1.1 to 2.1.4.
- Wallets get long address histories faster when Fulcrum has to read them from disk.
- New: the Electrum interface has an encrypted address, ssl://, beside the plain one, tcp://. The plain address and its port stay as they were.
- New: once the index of a chain is complete, Fulcrum restarts once and runs with 512 MiB of database memory instead of up to 2048 MiB. A value you set in Configure stays. The 2048 that older versions entered there by themselves is removed. If you chose 2048 yourself, check that it is still set.
- New: Max Address History in Configure. An address with more than 125000 transactions shows an empty or partial history and balance. Raise the limit if you use one.
- Fix: a wallet's request for a block header proof no longer fails at certain checkpoint heights.
- Fix: Configure accepted values that Fulcrum refuses, and Fulcrum then no longer started. Such values are no longer accepted, and saved ones are ignored.
- Fix: a changed performance setting now takes effect when you save it. Fulcrum restarts by itself.
- Fix: while the node is still syncing, Fulcrum no longer reports itself as synced.
- Fix: other services on the server and wallets connected through Tor shared one limit of 12 connections, and Fulcrum refused every further one. The limit no longer applies to them.
- Change: the Sync Complete notification now comes for every chain, not only for the first one. After this update it also comes once for an index that was already complete.

[Full release notes of Fulcrum](https://github.com/cculianu/Fulcrum/releases)`,
    es_ES: `- Actualiza Fulcrum de 2.1.1 a 2.1.4.
- Las carteras reciben más rápido los historiales de direcciones largos cuando Fulcrum tiene que leerlos del disco.
- Nuevo: la interfaz Electrum tiene una dirección cifrada, ssl://, junto a la dirección sin cifrar, tcp://. La dirección sin cifrar y su puerto siguen siendo los mismos.
- Nuevo: cuando el índice de una cadena está completo, Fulcrum se reinicia una vez y funciona con 512 MiB de memoria de base de datos en lugar de hasta 2048 MiB. Un valor que haya fijado en Configurar se conserva. El 2048 que las versiones antiguas ponían allí por sí mismas se elimina. Si eligió usted mismo 2048, compruebe que sigue fijado.
- Nuevo: Historial máximo por dirección en Configurar. Una dirección con más de 125000 transacciones muestra un historial y un saldo vacíos o parciales. Aumente el límite si usa una.
- Corrección: la solicitud de una cartera de una prueba de cabecera de bloque ya no falla en ciertas alturas de punto de control.
- Corrección: Configurar aceptaba valores que Fulcrum rechaza, y Fulcrum ya no arrancaba. Esos valores ya no se aceptan y los guardados se ignoran.
- Corrección: un ajuste de rendimiento modificado se aplica ahora al guardarlo. Fulcrum se reinicia por sí solo.
- Corrección: mientras el nodo todavía se sincroniza, Fulcrum ya no se muestra como sincronizado.
- Corrección: los demás servicios del servidor y las carteras conectadas por Tor compartían un único límite de 12 conexiones, y Fulcrum rechazaba todas las siguientes. El límite ya no se les aplica.
- Cambio: la notificación Sincronización completa llega ahora para cada cadena, no solo para la primera. Tras esta actualización llega también una vez para un índice que ya estaba completo.

[Notas de versión completas de Fulcrum](https://github.com/cculianu/Fulcrum/releases)`,
    de_DE: `- Aktualisiert Fulcrum von 2.1.1 auf 2.1.4.
- Wallets erhalten lange Adressverläufe schneller, wenn Fulcrum sie von der Festplatte lesen muss.
- Neu: Die Schnittstelle Electrum hat neben der unverschlüsselten Adresse, tcp://, eine verschlüsselte, ssl://. Die unverschlüsselte Adresse und ihr Port bleiben, wie sie waren.
- Neu: Sobald der Index einer Chain vollständig ist, startet Fulcrum einmal neu und läuft mit 512 MiB Datenbankspeicher statt mit bis zu 2048 MiB. Ein Wert, den Sie unter Konfigurieren gesetzt haben, bleibt. Die 2048, die ältere Versionen dort von selbst eingetragen hatten, wird entfernt. Wenn Sie 2048 selbst gewählt haben, prüfen Sie, ob der Wert noch gesetzt ist.
- Neu: Maximaler Adressverlauf unter Konfigurieren. Eine Adresse mit mehr als 125000 Transaktionen zeigt einen leeren oder unvollständigen Verlauf und Kontostand. Erhöhen Sie die Grenze, wenn Sie eine solche nutzen.
- Korrektur: Fordert eine Wallet einen Nachweis für einen Block-Header an, schlägt das bei bestimmten Checkpoint-Höhen nicht mehr fehl.
- Korrektur: Konfigurieren nahm Werte an, die Fulcrum ablehnt, und Fulcrum startete dann nicht mehr. Solche Werte werden nicht mehr angenommen, und gespeicherte werden ignoriert.
- Korrektur: Eine geänderte Leistungseinstellung gilt jetzt, sobald Sie sie speichern. Fulcrum startet dazu von selbst neu.
- Korrektur: Solange der Knoten noch synchronisiert, meldet Fulcrum sich nicht mehr als synchronisiert.
- Korrektur: Über Tor verbundene Wallets und andere Dienste auf dem Server teilten sich eine Grenze von 12 Verbindungen, und Fulcrum lehnte jede weitere ab. Die Grenze gilt für sie nicht mehr.
- Änderung: Die Benachrichtigung Synchronisierung abgeschlossen kommt jetzt für jede Chain, nicht nur für die erste. Nach diesem Update kommt sie auch einmal für einen Index, der schon vollständig war.

[Vollständige Versionshinweise von Fulcrum](https://github.com/cculianu/Fulcrum/releases)`,
    pl_PL: `- Aktualizuje Fulcrum z 2.1.1 do 2.1.4.
- Portfele szybciej otrzymują długie historie adresów, gdy Fulcrum musi odczytać je z dysku.
- Nowość: interfejs Electrum ma obok nieszyfrowanego adresu, tcp://, także szyfrowany, ssl://. Nieszyfrowany adres i jego port pozostają bez zmian.
- Nowość: gdy indeks łańcucha jest ukończony, Fulcrum uruchamia się raz ponownie i działa z 512 MiB pamięci bazy danych zamiast nawet 2048 MiB. Wartość ustawiona przez ciebie w Konfiguruj pozostaje. Wartość 2048, którą starsze wersje wpisywały tam same, zostaje usunięta. Jeśli 2048 to twój wybór, sprawdź, czy ta wartość nadal jest ustawiona.
- Nowość: Maksymalna historia adresu w Konfiguruj. Adres z ponad 125000 transakcji pokazuje pustą lub niepełną historię i saldo. Zwiększ limit, jeśli używasz takiego adresu.
- Poprawka: żądanie dowodu nagłówka bloku wysłane przez portfel nie kończy się już błędem przy niektórych wysokościach punktu kontrolnego.
- Poprawka: akcja Konfiguruj przyjmowała wartości, które Fulcrum odrzuca, i Fulcrum przestawał się uruchamiać. Takie wartości nie są już przyjmowane, a zapisane są pomijane.
- Poprawka: zmienione ustawienie wydajności działa teraz od razu po zapisaniu. Fulcrum sam uruchamia się ponownie.
- Poprawka: gdy węzeł nadal się synchronizuje, Fulcrum nie zgłasza już, że jest zsynchronizowany.
- Poprawka: inne usługi na serwerze i portfele połączone przez Tor dzieliły jeden limit 12 połączeń, a Fulcrum odrzucał każde kolejne. Limit już ich nie dotyczy.
- Zmiana: powiadomienie Synchronizacja zakończona pojawia się teraz dla każdego łańcucha, nie tylko dla pierwszego. Po tej aktualizacji pojawi się też raz dla indeksu, który był już ukończony.

[Pełne informacje o wydaniach Fulcrum](https://github.com/cculianu/Fulcrum/releases)`,
    fr_FR: `- Met à jour Fulcrum de 2.1.1 à 2.1.4.
- Les portefeuilles reçoivent plus vite les longs historiques d’adresses lorsque Fulcrum doit les lire sur le disque.
- Nouveau : l’interface Electrum a une adresse chiffrée, ssl://, à côté de l’adresse non chiffrée, tcp://. L’adresse non chiffrée et son port restent les mêmes.
- Nouveau : une fois l’index d’une chaîne terminé, Fulcrum redémarre une fois et fonctionne avec 512 Mio de mémoire de base de données au lieu de 2048 Mio au plus. Une valeur que vous avez définie dans Configurer est conservée. La valeur 2048 que les anciennes versions y inscrivaient d’elles-mêmes est supprimée. Si vous aviez choisi 2048 vous-même, vérifiez que cette valeur est toujours définie.
- Nouveau : Historique maximal par adresse dans Configurer. Une adresse de plus de 125000 transactions affiche un historique et un solde vides ou partiels. Augmentez la limite si vous en utilisez une.
- Correction : la demande d’une preuve d’en-tête de bloc par un portefeuille n’échoue plus à certaines hauteurs de point de contrôle.
- Correction : Configurer acceptait des valeurs que Fulcrum refuse, et Fulcrum ne démarrait alors plus. Ces valeurs ne sont plus acceptées et celles déjà enregistrées sont ignorées.
- Correction : un réglage de performance modifié s’applique désormais dès son enregistrement. Fulcrum redémarre de lui-même.
- Correction : tant que le nœud se synchronise encore, Fulcrum ne se déclare plus synchronisé.
- Correction : les autres services du serveur et les portefeuilles connectés par Tor partageaient une seule limite de 12 connexions, et Fulcrum refusait toutes les suivantes. La limite ne s’applique plus à eux.
- Changement : la notification Synchronisation terminée arrive désormais pour chaque chaîne, et non plus seulement pour la première. Après cette mise à jour, elle arrive aussi une fois pour un index déjà terminé.

[Notes de version complètes de Fulcrum](https://github.com/cculianu/Fulcrum/releases)`,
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
    },
    down: IMPOSSIBLE,
  },
})
