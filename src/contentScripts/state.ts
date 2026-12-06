/**
 * Shared reactive state between filter logic (index.ts) and Vue components.
 * Since everything is bundled into one IIFE, plain Vue refs work fine.
 */
import type { Ref } from 'vue'

import type { XhsbSettings } from './index'

export interface XhsbState {
  filteredCount: Ref<number>
  settings: Ref<XhsbSettings>
  isDark: Ref<boolean>
}

export const filteredCountRef = ref(0)
export const settingsRef = ref<XhsbSettings>({
  filterSponsored: true,
  enableKeywordFilter: false,
  keywords: [],
  enableUserBlockList: false,
  blockedUsers: [],
  cleanMode: false,
})
export const isDarkRef = ref(false)
