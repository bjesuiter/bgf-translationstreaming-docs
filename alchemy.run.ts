import alchemy from 'alchemy';
import { D1Database, TanStackStart } from 'alchemy/cloudflare';
import { CloudflareStateStore } from 'alchemy/state';

const app = await alchemy('bgf-streamplan', {
	stateStore: (scope) => new CloudflareStateStore(scope),
});
const name = 'bgf-streamplan-' + app.stage;
const DB = await D1Database(name + '-db', { name: name + '-db', migrationsDir: 'migrations' });
await TanStackStart(name, { name, bindings: { DB, EDITOR_PIN: alchemy.secret.env.EDITOR_PIN } });
await app.finalize();
