// English translations, one file per area of the app. Key = the Hindi text exactly as
// written in the screen (with {placeholders}), value = the English text.
import { bhavishya } from './bhavishya';
import { chat } from './chat';
import { common } from './common';
import { home } from './home';
import { pujas } from './pujas';

export const EN: Record<string, string> = {
  ...common,
  ...home,
  ...pujas,
  ...chat,
  ...bhavishya,
};
