import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.1.4:0',
  releaseNotes: {
    en_US: `- Updates Fulcrum from 2.1.1 to 2.1.4.
- Wallets get long address histories faster when Fulcrum has to read them from disk.
- Fix: a wallet's request for a block header proof no longer fails at certain checkpoint heights.
- Fix: Configure accepted values that Fulcrum refuses, and Fulcrum then no longer started. Such values are no longer accepted, and saved ones are ignored.
- Fix: a changed performance setting now takes effect when you save it. Fulcrum restarts by itself.
- Fix: while the node is still syncing, Fulcrum no longer reports itself as synced.`,
    es_ES: `- Actualiza Fulcrum de 2.1.1 a 2.1.4.
- Los monederos reciben más rápido los historiales de direcciones largos cuando Fulcrum tiene que leerlos del disco.
- Corrección: la solicitud de un monedero de una prueba de cabecera de bloque ya no falla en ciertas alturas de punto de control.
- Corrección: Configurar aceptaba valores que Fulcrum rechaza, y Fulcrum ya no arrancaba. Esos valores ya no se aceptan y los guardados se ignoran.
- Corrección: un ajuste de rendimiento modificado se aplica ahora al guardarlo. Fulcrum se reinicia por sí solo.
- Corrección: mientras el nodo todavía se sincroniza, Fulcrum ya no se muestra como sincronizado.`,
    de_DE: `- Aktualisiert Fulcrum von 2.1.1 auf 2.1.4.
- Wallets erhalten lange Adressverläufe schneller, wenn Fulcrum sie von der Festplatte lesen muss.
- Korrektur: Fordert eine Wallet einen Nachweis für einen Block-Header an, schlägt das bei bestimmten Checkpoint-Höhen nicht mehr fehl.
- Korrektur: Konfigurieren nahm Werte an, die Fulcrum ablehnt, und Fulcrum startete dann nicht mehr. Solche Werte werden nicht mehr angenommen, und gespeicherte werden ignoriert.
- Korrektur: Eine geänderte Leistungseinstellung gilt jetzt, sobald Sie sie speichern. Fulcrum startet dazu von selbst neu.
- Korrektur: Solange der Knoten noch synchronisiert, meldet Fulcrum sich nicht mehr als synchronisiert.`,
    pl_PL: `- Aktualizuje Fulcrum z 2.1.1 do 2.1.4.
- Portfele szybciej otrzymują długie historie adresów, gdy Fulcrum musi odczytać je z dysku.
- Poprawka: żądanie dowodu nagłówka bloku wysłane przez portfel nie kończy się już błędem przy niektórych wysokościach punktu kontrolnego.
- Poprawka: akcja Konfiguruj przyjmowała wartości, które Fulcrum odrzuca, i Fulcrum przestawał się uruchamiać. Takie wartości nie są już przyjmowane, a zapisane są pomijane.
- Poprawka: zmienione ustawienie wydajności działa teraz od razu po zapisaniu. Fulcrum sam uruchamia się ponownie.
- Poprawka: gdy węzeł nadal się synchronizuje, Fulcrum nie zgłasza już, że jest zsynchronizowany.`,
    fr_FR: `- Met à jour Fulcrum de 2.1.1 à 2.1.4.
- Les portefeuilles reçoivent plus vite les longs historiques d’adresses lorsque Fulcrum doit les lire sur le disque.
- Correction : la demande d’une preuve d’en-tête de bloc par un portefeuille n’échoue plus à certaines hauteurs de point de contrôle.
- Correction : Configurer acceptait des valeurs que Fulcrum refuse, et Fulcrum ne démarrait alors plus. Ces valeurs ne sont plus acceptées et celles déjà enregistrées sont ignorées.
- Correction : un réglage de performance modifié s’applique désormais dès son enregistrement. Fulcrum redémarre de lui-même.
- Correction : tant que le nœud se synchronise encore, Fulcrum ne se déclare plus synchronisé.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
