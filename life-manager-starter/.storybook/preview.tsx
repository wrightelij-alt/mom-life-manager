import { definePreview } from '@storybook/react-vite'
import '../src/themes.css';
import '../src/design-system.css';
import '../src/style.css';
import '../src/dashboard.css';
import '../src/bento.css';
import '../src/floating-navigation.css';

export default definePreview({
  addons: [],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});