import { createApp } from 'vue'
import browser from 'webextension-polyfill'

import '~/styles/content.scss'
import { filteredCountRef, isDarkRef, settingsRef } from './state'
import App from './views/App.vue'

// ===== Types =====

export interface XhsbSettings {
  filterSponsored: boolean
  enableKeywordFilter: boolean
  keywords: string[]
  enableUserBlockList: boolean
  blockedUsers: string[]
  cleanMode: boolean
}

const STORAGE_KEY = 'xhsb-settings'

const DEFAULT_SETTINGS: XhsbSettings = {
  filterSponsored: true,
  enableKeywordFilter: false,
  keywords: [],
  enableUserBlockList: false,
  blockedUsers: [],
  cleanMode: false,
}

// Use the shared reactive state (read by Vue components too)
let currentSettings: XhsbSettings = { ...DEFAULT_SETTINGS }

// ===== XHS DOM Selectors =====
// XHS note cards on the explore/search/home pages
const NOTE_CARD_SELECTOR = 'section.note-item, div.note-item'

// Title element inside a note card
const NOTE_TITLE_SELECTOR = [
  '.footer .note-info .title',
  '.footer .info .title',
  '.note-info .title',
  '.note-content .title',
  '.title span',
  '.title',
].join(', ')

// Author name inside a note card
const AUTHOR_NAME_SELECTOR = [
  '.author-wrapper .name',
  '.author-wrapper .author-name',
  '.footer .author .name',
  '.footer .author-wrapper span',
  '.author-name',
  '.name',
].join(', ')

// Known ad/sponsored badge selectors in XHS
const AD_BADGE_SELECTOR = [
  '[class*="promote"]',
  '[class*="tuiguang"]',
  '[class*="brand-card"]',
  '[class*="commercial"]',
  '[class*="ad-tag"]',
  '[class*="ad-label"]',
  '[class*="sponsor"]',
  '[class*="advert"]',
  '.note-detail-modal .badge',
].join(', ')

// Explicit ad/promotion text that reliably indicates a sponsored post
const AD_TEXT_PATTERNS = /^\[广告\]|^#广告\b|^赞助商|^【广告】|^推广|^合作推广|^广告:/

// ===== Detection Functions =====

function isSponsored(note: Element): boolean {
  if (note.querySelector(AD_BADGE_SELECTOR))
    return true

  if (
    note.getAttribute('data-type') === 'ad'
    || note.getAttribute('data-note-type') === 'ad'
  )
    return true

  const badgeElements = note.querySelectorAll('span, em, i, .tag, .label, [class*="tag"], [class*="badge"], [class*="label"]')
  for (const el of Array.from(badgeElements)) {
    const text = (el.textContent || '').trim()
    if (text === '广告' || text === '赞助' || text === '商业推广' || text === '推广' || text === '合作推广')
      return true
  }

  const titleEl = note.querySelector(NOTE_TITLE_SELECTOR)
  const titleText = (titleEl?.textContent || '').trim()
  if (AD_TEXT_PATTERNS.test(titleText))
    return true

  return false
}

function matchesKeyword(note: Element, keywords: string[]): boolean {
  const titleEl = note.querySelector(NOTE_TITLE_SELECTOR)
  if (!titleEl)
    return false
  const titleText = (titleEl.textContent || '').toLowerCase().trim()
  return keywords.some(kw => kw.trim() && titleText.includes(kw.toLowerCase().trim()))
}

function isBlockedUser(note: Element, blockedUsers: string[]): boolean {
  const authorEl = note.querySelector(AUTHOR_NAME_SELECTOR)
  if (!authorEl)
    return false
  const authorText = (authorEl.textContent || '').trim()
  return blockedUsers.some(u => u.trim() && authorText === u.trim())
}

// ===== Filter Application =====

function processNote(note: HTMLElement): void {
  let shouldHide = false
  let reason = ''

  if (currentSettings.filterSponsored && isSponsored(note)) {
    shouldHide = true
    reason = 'sponsored'
  }
  if (!shouldHide && currentSettings.enableKeywordFilter && currentSettings.keywords.length > 0) {
    if (matchesKeyword(note, currentSettings.keywords)) {
      shouldHide = true
      reason = 'keyword'
    }
  }
  if (!shouldHide && currentSettings.enableUserBlockList && currentSettings.blockedUsers.length > 0) {
    if (isBlockedUser(note, currentSettings.blockedUsers)) {
      shouldHide = true
      reason = 'user'
    }
  }

  const wasFiltered = note.getAttribute('data-xhsb') !== null

  if (shouldHide && !wasFiltered) {
    note.setAttribute('data-xhsb', reason)
    filteredCountRef.value++
    updateBadge()
  }
  else if (!shouldHide && wasFiltered) {
    note.removeAttribute('data-xhsb')
  }
}

function runFilters(): void {
  document.querySelectorAll<HTMLElement>(NOTE_CARD_SELECTOR).forEach(processNote)
}

function applyCleanMode(): void {
  if (currentSettings.cleanMode)
    document.documentElement.classList.add('xhsb-clean-mode')
  else
    document.documentElement.classList.remove('xhsb-clean-mode')
}

function updateBadge(): void {
  browser.runtime.sendMessage({ type: 'UPDATE_BADGE', count: filteredCountRef.value }).catch(() => {})
}

// ===== Settings Management =====

function syncSettingsToState(): void {
  settingsRef.value = { ...currentSettings }
}

async function loadSettings(): Promise<void> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY)
    const raw = result[STORAGE_KEY]
    if (raw)
      currentSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw as string) }
  }
  catch (e) {
    console.warn('[XhsBeautify] Could not load settings:', e)
  }
  syncSettingsToState()
}

function resetAndRefilter(): void {
  document.querySelectorAll<HTMLElement>('[data-xhsb]').forEach(el => el.removeAttribute('data-xhsb'))
  filteredCountRef.value = 0
  runFilters()
  applyCleanMode()
  updateBadge()
  // Notify XHS's masonry/waterfall layout engine to recalculate positions
  window.dispatchEvent(new Event('resize'))
}

// ===== Design & Dark Mode (BewlyBewly-inspired) =====

function applyDesignClass(): void {
  document.documentElement.classList.add('xhsb-design')
}

function applyDarkClass(): void {
  const isDark
    = document.documentElement.dataset.theme === 'dark'
    || document.documentElement.classList.contains('dark')
    || document.body?.classList.contains('dark')
    || window.matchMedia('(prefers-color-scheme: dark)').matches

  document.documentElement.classList.toggle('xhsb-dark', isDark)
  isDarkRef.value = isDark
}

function setupDarkModeWatcher(): void {
  const darkObserver = new MutationObserver(() => applyDarkClass())
  darkObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyDarkClass)
}

// ===== Vue App Injection (Shadow DOM, like BewlyBewly) =====

function injectApp(): void {
  // Avoid double-mounting
  if (document.getElementById('xhsb-root'))
    return

  const container = document.createElement('div')
  container.id = 'xhsb-root'
  // Mount directly — style.css is already injected by the manifest's css field,
  // so Vue scoped styles work without Shadow DOM.
  document.body.appendChild(container)

  createApp(App).mount(container)
}

// ===== MutationObserver for infinite scroll =====

let debounceTimer: ReturnType<typeof setTimeout> | null = null

const observer = new MutationObserver(() => {
  if (debounceTimer)
    clearTimeout(debounceTimer)
  debounceTimer = setTimeout(runFilters, 150)
})

// ===== SPA Route Change Handling =====

function onRouteChange(): void {
  filteredCountRef.value = 0
  updateBadge()
  setTimeout(() => {
    runFilters()
    applyCleanMode()
    applyDarkClass()
  }, 500)
}

function patchHistory(): void {
  const originalPushState = history.pushState.bind(history)
  history.pushState = function (...args: Parameters<typeof history.pushState>) {
    originalPushState(...args)
    onRouteChange()
  }

  const originalReplaceState = history.replaceState.bind(history)
  history.replaceState = function (...args: Parameters<typeof history.replaceState>) {
    originalReplaceState(...args)
    onRouteChange()
  }

  window.addEventListener('popstate', onRouteChange)
}

// ===== Watch popup settings changes in state → apply to filters =====
// When the user changes a toggle in the FloatingToolbar component, settingsRef updates.
// We need to sync that back to currentSettings and re-filter.

// Guard flag: prevents storage.onChanged from re-triggering when we ourselves write to storage
let _isSavingFromThisScript = false

watch(settingsRef, async (newVal) => {
  currentSettings = { ...newVal }
  _isSavingFromThisScript = true
  try {
    await browser.storage.local.set({ [STORAGE_KEY]: JSON.stringify(newVal) })
  }
  finally {
    _isSavingFromThisScript = false
  }
  resetAndRefilter()
}, { deep: true })

// ===== Initialisation =====

async function init(): Promise<void> {
  applyDesignClass()
  applyDarkClass()
  setupDarkModeWatcher()

  await loadSettings()
  runFilters()
  applyCleanMode()

  // Mount Vue toolbar into the page
  injectApp()

  observer.observe(document.body, { childList: true, subtree: true })

  patchHistory()

  // Re-apply when settings change from the Popup (extension popup, not the in-page toolbar)
  // Skip changes that we ourselves triggered to avoid an infinite update loop
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
      if (_isSavingFromThisScript)
        return
      try {
        currentSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(changes[STORAGE_KEY].newValue as string) }
        settingsRef.value = { ...currentSettings }
        resetAndRefilter()
      }
      catch (e) {
        console.warn('[XhsBeautify] Could not apply updated settings:', e)
      }
    }
  })
}

init()
