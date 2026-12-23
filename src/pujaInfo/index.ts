// Info pages for every puja listed in the Pujas tab, keyed by the name shown on its tile.
// SAMPLE content: the religious team must check every line before launch.
import { GRAHA_PUJAS, type PujaInfo } from '../grahaPuja';
import devi from './devi';
import adhyatm from './adhyatm';
import havan from './havan';
import griha from './griha';
import janm from './janm';
import shiksha from './shiksha';
import dhan from './dhan';
import vrat from './vrat';
import path from './path';
import pitru from './pitru';
import swasthya from './swasthya';
import yatra from './yatra';
import prakriti from './prakriti';

export const PUJA_INFO: Record<string, PujaInfo> = {
  ...devi, ...adhyatm, ...havan, ...griha, ...janm, ...shiksha, ...dhan,
  ...vrat, ...path, ...pitru, ...swasthya, ...yatra, ...prakriti,
  ...GRAHA_PUJAS,
};
