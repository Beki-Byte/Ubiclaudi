import { createWorld } from '../src/world/index.js';
window.start = async () => { const t = performance.now(); window.w = await createWorld(document.getElementById('c'), { reduced: true }); return performance.now() - t; };
import { garn } from '../src/decke.js';
window.garn = garn;
