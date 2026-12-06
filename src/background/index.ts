import browser from 'webextension-polyfill'

// Handle badge update messages from content scripts
browser.runtime.onMessage.addListener((message) => {
  const msg = message as { type: string, count: number }
  if (msg.type === 'UPDATE_BADGE') {
    const text = msg.count > 0 ? String(msg.count) : ''
    browser.action.setBadgeText({ text })
    browser.action.setBadgeBackgroundColor({ color: '#FF2442' })
  }
})
