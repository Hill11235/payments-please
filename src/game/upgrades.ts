import type { UpgradeState } from './types'

export const UPGRADE_COSTS: Record<keyof UpgradeState, number> = {
  shortcutHints: 150,
  attributeHighlighting: 300,
  graphNetwork: 800,
  mlSystem: 1200,
  autoPilot: 2000,
}
