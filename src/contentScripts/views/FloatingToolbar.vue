<script setup lang="ts">
import { filteredCountRef, isDarkRef, settingsRef } from "../state";

const expanded = ref(false);
const savedFlash = ref(false);
let savedTimer: ReturnType<typeof setTimeout> | null = null;

// Mirror shared state locally for the toolbar
const count = filteredCountRef;
const settings = settingsRef;
const isDark = isDarkRef;

// Show "saved" flash whenever a toggle changes.
// Actual storage write is handled by the watch in index.ts to avoid duplicate saves.
watch(
  settings,
  () => {
    savedFlash.value = true;
    if (savedTimer) clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
      savedFlash.value = false;
    }, 1400);
  },
  { deep: true },
);
</script>

<template>
  <div class="xhsb-toolbar" :class="{ dark: isDark, expanded }">
    <!-- Collapsed pill -->
    <button class="pill" title="XhsBeautify Settings" @click="expanded = !expanded">
      <span class="pill-icon">🌸</span>
      <transition name="count-fade">
        <span v-if="count > 0" class="pill-count">{{ count }}</span>
      </transition>
      <span class="pill-chevron" :class="{ rotated: expanded }">
        <svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor">
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
          />
        </svg>
      </span>
    </button>

    <!-- Expanded panel -->
    <transition name="panel-slide">
      <div v-if="expanded" class="panel">
        <div class="panel-header">
          <span class="panel-title">XhsBeautify</span>
          <transition name="saved">
            <span v-if="savedFlash" class="panel-saved">✓ 已保存</span>
          </transition>
        </div>

        <div class="panel-body">
          <!-- Filter Sponsored -->
          <div class="row">
            <span class="row-label">
              <span class="icon icon-red">🚫</span>
              过滤广告
            </span>
            <button
              class="sw"
              :class="{ on: settings.filterSponsored }"
              @click="settings.filterSponsored = !settings.filterSponsored"
            />
          </div>

          <!-- Keyword Filter -->
          <div class="row">
            <span class="row-label">
              <span class="icon icon-orange">🔑</span>
              关键词过滤
            </span>
            <button
              class="sw"
              :class="{ on: settings.enableKeywordFilter }"
              @click="
                settings.enableKeywordFilter = !settings.enableKeywordFilter
              "
            />
          </div>

          <!-- Block Users -->
          <div class="row">
            <span class="row-label">
              <span class="icon icon-purple">🙈</span>
              屏蔽用户
            </span>
            <button
              class="sw"
              :class="{ on: settings.enableUserBlockList }"
              @click="
                settings.enableUserBlockList = !settings.enableUserBlockList
              "
            />
          </div>

          <!-- Clean Mode -->
          <div class="row">
            <span class="row-label">
              <span class="icon icon-teal">✨</span>
              简洁模式
            </span>
            <button
              class="sw"
              :class="{ on: settings.cleanMode }"
              @click="settings.cleanMode = !settings.cleanMode"
            />
          </div>

          <!-- Stats -->
          <div v-if="count > 0" class="stats">
            本页已过滤 <strong>{{ count }}</strong> 条笔记
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* ── Host / Reset ── */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* ── Toolbar wrapper ── */
.xhsb-toolbar {
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 2147483647;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  font-family:
    -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei",
    sans-serif;
  font-size: 13px;
  color: #1c1c1e;
  pointer-events: none;
}

.xhsb-toolbar.dark {
  color: #f0f0f0;
}

/* ── Collapsed pill button ── */
.pill {
  pointer-events: all;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  border: none;
  border-radius: 9999px;
  background: linear-gradient(135deg, #d90026 0%, #ff2442 50%, #ff7090 100%);
  color: white;
  cursor: pointer;
  box-shadow:
    0 4px 16px rgba(255, 36, 66, 0.35),
    0 2px 6px rgba(0, 0, 0, 0.12),
    inset 1px 1px 1px rgba(255, 255, 255, 0.25);
  transition:
    transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.18s ease;
  user-select: none;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 500;
}

.pill:hover {
  transform: scale(1.06) translateY(-1px);
  box-shadow:
    0 6px 22px rgba(255, 36, 66, 0.45),
    0 3px 8px rgba(0, 0, 0, 0.16),
    inset 1px 1px 1px rgba(255, 255, 255, 0.3);
}

.pill:active {
  transform: scale(0.96);
}

.pill-icon {
  font-size: 15px;
  line-height: 1;
}

.pill-count {
  background: rgba(255, 255, 255, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 9999px;
  padding: 1px 7px;
  font-size: 11px;
  font-weight: 600;
  min-width: 20px;
  text-align: center;
}

.pill-chevron {
  opacity: 0.8;
  transition: transform 0.22s ease;
  display: flex;
}

.pill-chevron.rotated {
  transform: rotate(180deg);
}

/* ── Expanded panel ── */
.panel {
  pointer-events: all;
  width: 230px;
  border-radius: 18px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(22px) saturate(180%);
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  box-shadow:
    0 16px 48px rgba(0, 0, 0, 0.14),
    0 4px 12px rgba(0, 0, 0, 0.08),
    inset 1px 1px 1px rgba(255, 255, 255, 0.6),
    inset -1px -1px 1px rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.dark .panel {
  background: rgba(28, 28, 36, 0.88);
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow:
    0 16px 48px rgba(0, 0, 0, 0.4),
    0 4px 12px rgba(0, 0, 0, 0.3),
    inset 1px 1px 1px rgba(255, 255, 255, 0.08),
    inset -1px -1px 1px rgba(255, 255, 255, 0.04);
}

/* ── Panel header ── */
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px 10px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.dark .panel-header {
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

.panel-title {
  font-size: 13px;
  font-weight: 700;
  background: linear-gradient(90deg, #d90026, #ff7090);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.2px;
}

.panel-saved {
  font-size: 11px;
  color: #34c759;
  font-weight: 500;
}

/* ── Panel body ── */
.panel-body {
  padding: 6px 0 8px;
}

/* ── Setting row ── */
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  gap: 10px;
}

.row:hover {
  background: rgba(0, 0, 0, 0.03);
}

.dark .row:hover {
  background: rgba(255, 255, 255, 0.04);
}

.row-label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 500;
  color: #1c1c1e;
}

.dark .row-label {
  color: #f0f0f0;
}

.icon {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.icon-red {
  background: linear-gradient(135deg, #ff2442, #ff7090);
}
.icon-orange {
  background: linear-gradient(135deg, #f97316, #fbbf24);
}
.icon-purple {
  background: linear-gradient(135deg, #7c3aed, #a78bfa);
}
.icon-teal {
  background: linear-gradient(135deg, #0891b2, #38bdf8);
}

/* ── Toggle switch ── */
.sw {
  position: relative;
  width: 38px;
  height: 22px;
  flex-shrink: 0;
  border: none;
  border-radius: 22px;
  background: #d1d1d6;
  cursor: pointer;
  padding: 0;
  transition: background 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.sw::before {
  content: "";
  position: absolute;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: white;
  top: 2px;
  left: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.sw.on {
  background: #34c759;
}

.sw.on::before {
  transform: translateX(16px);
}

/* ── Stats ── */
.stats {
  padding: 6px 14px 4px;
  font-size: 11px;
  color: #8e8e93;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  margin-top: 4px;
}

.dark .stats {
  color: #636370;
  border-top-color: rgba(255, 255, 255, 0.06);
}

.stats strong {
  color: #ff2442;
}

/* ── Transitions ── */
.panel-slide-enter-active,
.panel-slide-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(8px);
  transform-origin: bottom right;
}

.count-fade-enter-active,
.count-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.count-fade-enter-from,
.count-fade-leave-to {
  opacity: 0;
  transform: scale(0.6);
}

.saved-enter-active,
.saved-leave-active {
  transition: opacity 0.2s ease;
}
.saved-enter-from,
.saved-leave-to {
  opacity: 0;
}
</style>
