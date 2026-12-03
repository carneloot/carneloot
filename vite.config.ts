import { plugin as htmlServer } from '@effect/ui/html/HtmlServerVite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		paraglideVitePlugin({ project: './project.inlang' }),
		htmlServer({ entry: '/src/entry.server.ts' }),
	],
});
