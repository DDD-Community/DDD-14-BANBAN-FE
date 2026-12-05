import '../src/styles/app.css'
import type { Preview } from '@storybook/react-vite'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 접근성 위반은 Accessibility 패널에 표시만 한다.
      // 나중에 Storybook 테스트(@storybook/addon-vitest)를 붙이면 'error'로 바꿔 위반 시 실패하게 한다.
      test: 'todo',
    },
  },
}

export default preview
