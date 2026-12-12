const __defs = Object.create(null);
const __cache = Object.create(null);
function __r(id) {
  if (Object.prototype.hasOwnProperty.call(__cache, id)) return __cache[id];
  const factory = __defs[id];
  if (!factory) throw new Error('Missing Chess+ module: ' + id);
  return (__cache[id] = factory());
}
import { register as module1 } from '../packages/engine/src/board.js';
import { register as module2 } from '../packages/engine/src/registry.js';
import { register as module3 } from '../packages/engine/src/state.js';
import { register as module4 } from '../packages/engine/src/movegen.js';
import { register as module5 } from '../packages/engine/src/apply.js';
import { register as module6 } from '../packages/engine/src/legal.js';
import { register as module7 } from '../packages/engine/src/status.js';
import { register as module8 } from '../packages/engine/src/explain.js';
import { register as module9 } from '../packages/engine/src/index.js';
import { register as module10 } from '../apps/web/src/strings.js';
import { register as module11 } from '../apps/web/src/themes.js';
import { register as module12 } from '../apps/web/src/ui-lib.js';
import { register as module13 } from '../apps/web/src/controller.js';
import { register as module14 } from '../apps/web/src/pieces.js';
import { register as module15 } from '../apps/web/src/board.js';
import { register as module16 } from '../apps/web/src/input.js';
import { register as module17 } from '../apps/web/src/guide-data.js';
import { register as module18 } from '../apps/web/src/game-view.js';
import { register as module19 } from '../apps/web/src/guide-view.js';
import { register as module20 } from '../apps/web/src/settings-view.js';
import { register as module21 } from '../apps/web/src/ai-client.js';
import { register as module22 } from '../apps/web/src/net.js';
import { register as module23 } from '../packages/ai/src/levels.js';
import { register as module24 } from '../packages/ai/src/eval.js';
import { register as module25 } from '../packages/ai/src/search.js';
import { register as module26 } from '../packages/ai/src/index.js';
import { register as module27 } from '../apps/web/src/gamekit.js';
import { register as module28 } from '../apps/web/src/extras.js';
import { register as module29 } from '../apps/web/src/app.js';
import { register as module30 } from '../apps/web/src/main.js';
import { register as module31 } from '../apps/web/src/lessons.data.js';
import { register as module32 } from '../apps/web/src/rules.data.js';

for (const module of [module1, module2, module3, module4, module5, module6, module7, module8, module9, module10, module11, module12, module13, module14, module15, module16, module17, module18, module19, module20, module21, module22, module23, module24, module25, module26, module27, module28, module29, module30, module31, module32]) module(__defs, __r);

export { __r as requireModule };
