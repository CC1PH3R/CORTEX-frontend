import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { sentryVitePlugin } from '@sentry/vite-plugin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Ensure SENTRY_* and Vercel vars are available when evaluating this config
  const env = loadEnv(mode, process.cwd(), '')

  const sentryRelease =
    env.VITE_SENTRY_RELEASE ||
    process.env.VITE_SENTRY_RELEASE ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    undefined

  // Keep runtime SDK release in sync with uploaded source maps
  if (sentryRelease) {
    process.env.VITE_SENTRY_RELEASE = sentryRelease
  }

  const sentryAuthToken =
    env.SENTRY_AUTH_TOKEN || process.env.SENTRY_AUTH_TOKEN
  const sentryOrg = env.SENTRY_ORG || process.env.SENTRY_ORG
  const sentryProject = env.SENTRY_PROJECT || process.env.SENTRY_PROJECT
  const canUploadSourceMaps = Boolean(
    sentryAuthToken && sentryOrg && sentryProject,
  )

  return {
    build: {
      // Generate maps for Sentry upload without serving them publicly
      sourcemap: 'hidden',
    },
    plugins: [
      react(),
      tailwindcss(),
      // Only upload when all three upload credentials are present
      ...(canUploadSourceMaps
        ? [
            sentryVitePlugin({
              org: sentryOrg,
              project: sentryProject,
              authToken: sentryAuthToken,
              telemetry: false,
              release: sentryRelease
                ? {
                    name: sentryRelease,
                  }
                : undefined,
              sourcemaps: {
                filesToDeleteAfterUpload: ['./dist/**/*.map'],
              },
            }),
          ]
        : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: true,
      port: 5173,
      proxy: {
        '/v1': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          // Long-lived SSE connections must not hit default proxy timeouts
          timeout: 0,
          proxyTimeout: 0,
          // Portal ping resolves tenant from Origin or X-Forwarded-Host.
          // Same-origin /v1 fetch often omits Origin; changeOrigin rewrites Host —
          // forward the browser Host so {slug}.localhost still resolves.
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq, req) => {
              const host = req.headers.host;
              if (host) {
                proxyReq.setHeader('X-Forwarded-Host', host);
              }
            });
          },
        },
      },
    },
  }
})
