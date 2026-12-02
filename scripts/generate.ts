// Lance le pipeline depuis le terminal : `npm run generate`
import { executerPipeline } from "../lib/pipeline";
import { modeStockage } from "../lib/store";

console.log(`Stockage : ${modeStockage()}`);
executerPipeline()
  .then((r) => {
    console.log(`\n✅ ${r.crees.length} brouillon(s), ${r.ignores.length} écarté(s), ${r.erreurs.length} erreur(s)`);
    for (const e of r.erreurs) console.log(`   ⚠️  ${e.url} — ${e.message}`);
    process.exit(r.erreurs.length && !r.crees.length ? 1 : 0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
