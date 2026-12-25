import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2.1.4:0',
  releaseNotes: {
    en_US: `- Updates Fulcrum from 2.1.1 to 2.1.4.
- Wallets get long address histories faster when Fulcrum has to read them from disk.
- Fix: a wallet's request for a block header proof no longer fails at certain checkpoint heights.`,
    es_ES: `- Actualiza Fulcrum de 2.1.1 a 2.1.4.
- Los monederos reciben más rápido los historiales de direcciones largos cuando Fulcrum tiene que leerlos del disco.
- Corrección: la solicitud de un monedero de una prueba de cabecera de bloque ya no falla en ciertas alturas de punto de control.`,
    de_DE: `- Aktualisiert Fulcrum von 2.1.1 auf 2.1.4.
- Wallets erhalten lange Adressverläufe schneller, wenn Fulcrum sie von der Festplatte lesen muss.
- Korrektur: Fordert eine Wallet einen Nachweis für einen Block-Header an, schlägt das bei bestimmten Checkpoint-Höhen nicht mehr fehl.`,
    pl_PL: `- Aktualizuje Fulcrum z 2.1.1 do 2.1.4.
- Portfele szybciej otrzymują długie historie adresów, gdy Fulcrum musi odczytać je z dysku.
- Poprawka: żądanie dowodu nagłówka bloku wysłane przez portfel nie kończy się już błędem przy niektórych wysokościach punktu kontrolnego.`,
    fr_FR: `- Met à jour Fulcrum de 2.1.1 à 2.1.4.
- Les portefeuilles reçoivent plus vite les longs historiques d’adresses lorsque Fulcrum doit les lire sur le disque.
- Correction : la demande d’une preuve d’en-tête de bloc par un portefeuille n’échoue plus à certaines hauteurs de point de contrôle.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
