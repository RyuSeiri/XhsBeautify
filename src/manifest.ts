import fs from 'fs-extra'
import type { Manifest } from 'webextension-polyfill'

import type PkgType from '../package.json'
import { isDev, port, r } from '../scripts/utils'

export async function getManifest() {
  const pkg = await fs.readJSON(r('package.json')) as typeof PkgType

  const manifest: Manifest.WebExtensionManifest = {
    manifest_version: 3,
    name: `${pkg.displayName}${isDev ? ' Dev' : ''}`,
    version: pkg.version,
    description: pkg.description,

    action: {
      default_popup: './dist/popup/index.html',
    },

    background: {
      service_worker: './dist/background/index.js',
      type: 'module',
    },

    permissions: [
      'storage',
    ],

    host_permissions: [
      '*://*.xiaohongshu.com/*',
    ],

    // Allow localhost scripts in dev mode (MV3 CSP blocks http:// by default)
    ...(isDev
      ? {
          content_security_policy: {
            extension_pages: `script-src 'self' http://localhost:${port}; object-src 'self'`,
          },
        }
      : {}),

    content_scripts: [
      {
        matches: [
          '*://www.xiaohongshu.com/*',
          '*://xiaohongshu.com/*',
        ],
        js: [
          './dist/contentScripts/index.global.js',
        ],
        css: [
          './dist/contentScripts/style.css',
        ],
        run_at: 'document_idle',
      },
    ],
  }

  return manifest
}
