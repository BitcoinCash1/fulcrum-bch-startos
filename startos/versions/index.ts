import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_2_1_4_7 } from './v2.1.4_7'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_2_1_4_7],
})
