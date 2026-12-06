<script lang="ts" setup>
import browser from 'webextension-polyfill'

import type { XhsbSettings } from '~/contentScripts/index'

const STORAGE_KEY = 'xhsb-settings'

const DEFAULT_SETTINGS: XhsbSettings = {
  filterSponsored: true,
  enableKeywordFilter: false,
  keywords: [],
  enableUserBlockList: false,
  blockedUsers: [],
  cleanMode: false,
}

const settings = ref<XhsbSettings>({ ...DEFAULT_SETTINGS })
const newKeyword = ref('')
const newBlockedUser = ref('')
const saved = ref(false)

onMounted(async () => {
  const result = await browser.storage.local.get(STORAGE_KEY)
  const raw = result[STORAGE_KEY]
  if (raw)
    settings.value = { ...DEFAULT_SETTINGS, ...JSON.parse(raw as string) }
})

watch(settings, async (newVal) => {
  await browser.storage.local.set({ [STORAGE_KEY]: JSON.stringify(newVal) })
  saved.value = true
  setTimeout(() => { saved.value = false }, 1500)
}, { deep: true })

function addKeyword() {
  const kw = newKeyword.value.trim()
  if (kw && !settings.value.keywords.includes(kw)) {
    settings.value.keywords = [...settings.value.keywords, kw]
    newKeyword.value = ''
  }
}

function removeKeyword(keyword: string) {
  settings.value.keywords = settings.value.keywords.filter(k => k !== keyword)
}

function addBlockedUser() {
  const user = newBlockedUser.value.trim()
  if (user && !settings.value.blockedUsers.includes(user)) {
    settings.value.blockedUsers = [...settings.value.blockedUsers, user]
    newBlockedUser.value = ''
  }
}

function removeBlockedUser(user: string) {
  settings.value.blockedUsers = settings.value.blockedUsers.filter(u => u !== user)
}
</script>

<template>
  <div class="app">
    <!-- ── Hero Header ── -->
    <div class="hero">
      <div class="hero-inner">
        <div class="hero-brand">
          <div class="hero-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm3.5 13.5-4-2.5V7h1.5v6.2l3.25 2.03-0.75 1.27z" fill="currentColor"/>
            </svg>
          </div>
          <div class="hero-text">
            <h1>XhsBeautify</h1>
            <p>小红书净化助手</p>
          </div>
        </div>
        <transition name="toast">
          <div v-if="saved" class="save-pill">✓ 已保存</div>
        </transition>
      </div>
      <!-- decorative circles -->
      <div class="deco deco-1" />
      <div class="deco deco-2" />
    </div>

    <!-- ── Main Content ── -->
    <div class="content">

      <!-- Section: 内容过滤 -->
      <div class="section-label">内容过滤</div>
      <div class="group">

        <!-- Sponsored -->
        <div class="row">
          <div class="row-icon icon-red">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <div class="row-body">
            <span class="row-name">过滤广告推广</span>
            <span class="row-desc">自动隐藏含广告标签的笔记</span>
          </div>
          <label class="sw">
            <input v-model="settings.filterSponsored" type="checkbox">
            <span class="sw-track" />
          </label>
        </div>

        <div class="sep" />

        <!-- Keywords -->
        <div class="row">
          <div class="row-icon icon-orange">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/>
            </svg>
          </div>
          <div class="row-body">
            <span class="row-name">关键词过滤</span>
            <span class="row-desc">按标题关键词屏蔽笔记</span>
          </div>
          <label class="sw">
            <input v-model="settings.enableKeywordFilter" type="checkbox">
            <span class="sw-track" />
          </label>
        </div>

        <transition name="slide">
          <div v-if="settings.enableKeywordFilter" class="sub">
            <div class="sub-input-row">
              <input
                v-model="newKeyword"
                class="sub-input"
                type="text"
                placeholder="输入关键词，回车添加"
                @keydown.enter="addKeyword"
              >
              <button class="sub-btn" @click="addKeyword">
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd"/></svg>
              </button>
            </div>
            <div v-if="settings.keywords.length" class="tags">
              <span v-for="kw in settings.keywords" :key="kw" class="tag tag-red">
                {{ kw }}
                <button class="tag-remove" @click="removeKeyword(kw)">×</button>
              </span>
            </div>
            <p v-else class="sub-empty">暂无关键词，添加后匹配笔记标题</p>
          </div>
        </transition>

        <div class="sep" />

        <!-- Block Users -->
        <div class="row">
          <div class="row-icon icon-purple">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/>
            </svg>
          </div>
          <div class="row-body">
            <span class="row-name">屏蔽用户</span>
            <span class="row-desc">隐藏指定用户的所有笔记</span>
          </div>
          <label class="sw">
            <input v-model="settings.enableUserBlockList" type="checkbox">
            <span class="sw-track" />
          </label>
        </div>

        <transition name="slide">
          <div v-if="settings.enableUserBlockList" class="sub">
            <div class="sub-input-row">
              <input
                v-model="newBlockedUser"
                class="sub-input"
                type="text"
                placeholder="输入用户昵称，回车屏蔽"
                @keydown.enter="addBlockedUser"
              >
              <button class="sub-btn" @click="addBlockedUser">
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd"/></svg>
              </button>
            </div>
            <div v-if="settings.blockedUsers.length" class="tags">
              <span v-for="user in settings.blockedUsers" :key="user" class="tag tag-purple">
                {{ user }}
                <button class="tag-remove" @click="removeBlockedUser(user)">×</button>
              </span>
            </div>
            <p v-else class="sub-empty">暂无屏蔽用户，精确匹配用户昵称</p>
          </div>
        </transition>

      </div>

      <!-- Section: 界面优化 -->
      <div class="section-label">界面优化</div>
      <div class="group">
        <div class="row">
          <div class="row-icon icon-teal">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z"/>
            </svg>
          </div>
          <div class="row-body">
            <span class="row-name">简洁模式</span>
            <span class="row-desc">隐藏登录弹窗与下载引导浮层</span>
          </div>
          <label class="sw">
            <input v-model="settings.cleanMode" type="checkbox">
            <span class="sw-track" />
          </label>
        </div>
      </div>

    </div>

    <footer class="footer">XhsBeautify · v0.1.0</footer>
  </div>
</template>

<style scoped>
/* ── Reset ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ── App Shell ── */
.app {
  width: 360px;
  background: #f2f2f7;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #1c1c1e;
}

/* ── Hero ── */
.hero {
  position: relative;
  padding: 22px 18px 24px;
  background: linear-gradient(135deg, #d90026 0%, #ff2442 40%, #ff7090 100%);
  overflow: hidden;
}

.hero-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hero-brand {
  display: flex;
  align-items: center;
  gap: 13px;
}

.hero-icon {
  width: 46px;
  height: 46px;
  background: rgba(255, 255, 255, 0.18);
  border: 1.5px solid rgba(255, 255, 255, 0.3);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.hero-icon svg { width: 26px; height: 26px; }

.hero-text h1 {
  font-size: 19px;
  font-weight: 700;
  color: white;
  letter-spacing: -0.4px;
  line-height: 1.2;
}

.hero-text p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.78);
  margin-top: 3px;
}

.save-pill {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.38);
  border-radius: 20px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  white-space: nowrap;
}

/* decorative blobs */
.deco {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
  pointer-events: none;
}
.deco-1 { width: 170px; height: 170px; top: -60px; right: -40px; }
.deco-2 { width: 110px; height: 110px; bottom: -55px; left: -20px; }

/* ── Content ── */
.content {
  padding: 12px 12px 4px;
  display: flex;
  flex-direction: column;
}

/* ── Section label ── */
.section-label {
  font-size: 11.5px;
  font-weight: 600;
  color: #6c6c72;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  padding: 10px 5px 6px;
}

/* ── Group (card) ── */
.group {
  background: #ffffff;
  border-radius: 13px;
  overflow: hidden;
  box-shadow: 0 1px 0 rgba(0,0,0,0.07), 0 2px 10px rgba(0,0,0,0.04);
  margin-bottom: 4px;
}

/* ── Row ── */
.row {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  gap: 12px;
  cursor: default;
  transition: background 0.12s;
}
.row:active { background: #f7f7f7; }

/* ── Icon badge ── */
.row-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: white;
}
.row-icon svg { width: 17px; height: 17px; }

.icon-red    { background: linear-gradient(145deg, #ff2442 0%, #ff7090 100%); }
.icon-orange { background: linear-gradient(145deg, #f97316 0%, #fbbf24 100%); }
.icon-purple { background: linear-gradient(145deg, #7c3aed 0%, #a78bfa 100%); }
.icon-teal   { background: linear-gradient(145deg, #0891b2 0%, #38bdf8 100%); }

/* ── Row body ── */
.row-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.row-name {
  font-size: 14px;
  font-weight: 500;
  color: #1c1c1e;
}

.row-desc {
  font-size: 11.5px;
  color: #8e8e93;
  line-height: 1.35;
}

/* ── Toggle Switch ── */
.sw {
  position: relative;
  width: 46px;
  height: 27px;
  flex-shrink: 0;
  cursor: pointer;
}

.sw input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 0;
  height: 0;
}

.sw-track {
  position: absolute;
  inset: 0;
  border-radius: 27px;
  background: #e0e0e5;
  transition: background 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.sw-track::before {
  content: '';
  position: absolute;
  width: 23px;
  height: 23px;
  border-radius: 50%;
  background: #fff;
  top: 2px;
  left: 2px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
  transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.sw input:checked + .sw-track {
  background: #34c759;
}

.sw input:checked + .sw-track::before {
  transform: translateX(19px);
}

/* ── Separator ── */
.sep {
  height: 1px;
  background: #f0f0f5;
  margin-left: 60px;
}

/* ── Sub Panel ── */
.sub {
  padding: 2px 14px 14px 60px;
}

.sub-input-row {
  display: flex;
  gap: 7px;
  margin-bottom: 10px;
}

.sub-input {
  flex: 1;
  height: 34px;
  padding: 0 11px;
  border: 1.5px solid #e3e3e8;
  border-radius: 9px;
  font-size: 13px;
  color: #1c1c1e;
  background: #f9f9fb;
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  min-width: 0;
}

.sub-input:focus {
  border-color: #ff2442;
  background: #fff;
}

.sub-btn {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: none;
  border-radius: 9px;
  background: #ff2442;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.15s, transform 0.1s;
}
.sub-btn:hover { opacity: 0.85; }
.sub-btn:active { transform: scale(0.92); }

/* ── Tags ── */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 26px;
  padding: 0 5px 0 10px;
  border-radius: 13px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
}

.tag-remove {
  border: none;
  background: none;
  cursor: pointer;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: inherit;
  opacity: 0.55;
  padding: 0;
  transition: opacity 0.14s;
}
.tag-remove:hover { opacity: 1; }

.tag-red    { background: #fff0f3; color: #e0203a; border: 1px solid #ffd0d8; }
.tag-purple { background: #f4f0ff; color: #6d28d9; border: 1px solid #ddd6fe; }

.sub-empty {
  font-size: 12px;
  color: #b8b8c0;
  font-style: italic;
}

/* ── Footer ── */
.footer {
  text-align: center;
  padding: 8px 0 12px;
  font-size: 11px;
  color: #c7c7cc;
  letter-spacing: 0.2px;
}

/* ── Transitions ── */
.toast-enter-active,
.toast-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: scale(0.85); }

.slide-enter-active,
.slide-leave-active {
  transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease;
  overflow: hidden;
  max-height: 300px;
}
.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
