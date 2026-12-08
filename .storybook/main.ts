import type { StorybookConfig } from '@storybook/react-vite'
import type { PluginOption } from 'vite'

/**
 * Storybook 설정.
 *
 * 공통 컴포넌트는 src/shared/ui 에 두고, 컴포넌트 옆 *.stories.tsx 로 상태·동작을 확인한다.
 * vite.config.ts 를 그대로 읽어 오되 tanstackStart 플러그인은 뺀다.
 * 프리렌더·SSR·라우트 생성용 플러그인이라 컴포넌트만 띄우는 Storybook에는 필요 없다.
 */
function withoutTanstackStart(plugins: PluginOption[] = []): PluginOption[] {
  return plugins.flatMap((plugin): PluginOption[] => {
    if (Array.isArray(plugin)) return [withoutTanstackStart(plugin)]
    if (plugin && typeof plugin === 'object' && 'name' in plugin) {
      return plugin.name.startsWith('tanstack') ? [] : [plugin]
    }
    return [plugin]
  })
}

const config: StorybookConfig = {
  stories: ['./*.mdx', '../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-mcp'],
  framework: '@storybook/react-vite',
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: withoutTanstackStart(viteConfig.plugins),
  }),
}

export default config
