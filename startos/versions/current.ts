import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '2.1.4:3',
  releaseNotes: {
    en_US: `- Numeric values read from fulcrum.conf are now validated after conversion, so a hand-edited non-numeric value, Infinity or overflow falls back to Fulcrum's default instead of writing NaN back.`,
    es_ES: `- Los valores numéricos leídos de fulcrum.conf ahora se validan tras la conversión, por lo que un valor no numérico editado a mano, Infinity o un desbordamiento vuelve al valor predeterminado de Fulcrum en lugar de escribir NaN.`,
    de_DE: `- Aus fulcrum.conf gelesene Zahlenwerte werden nach der Umwandlung geprüft, sodass ein von Hand eingetragener nicht-numerischer Wert, Infinity oder ein Überlauf auf Fulcrums Standard zurückfällt, statt NaN zurückzuschreiben.`,
    pl_PL: `- Wartości liczbowe odczytane z fulcrum.conf są teraz sprawdzane po konwersji, dzięki czemu ręcznie wpisana wartość nieliczbowa, Infinity lub przepełnienie wraca do domyślnej wartości Fulcrum zamiast zapisywać NaN.`,
    fr_FR: `- Les valeurs numériques lues dans fulcrum.conf sont désormais validées après conversion, afin qu’une valeur non numérique modifiée à la main, Infinity ou un dépassement revienne à la valeur par défaut de Fulcrum au lieu d’écrire NaN.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
