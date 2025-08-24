import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	build: {
		rollupOptions: {
			input: {
				popup: 'popup/index.html',
				options: 'options/index.html',
				content: 'content/index.ts',
				background: 'background/index.ts'
			},
			output: {
				entryFileNames: (chunk) => `${chunk.name}/index.js`,
				assetFileNames: (assetInfo) => {
					if (assetInfo.name && assetInfo.name.endsWith('.css')) {
						return '[name].[ext]'
					}
					return 'assets/[name]-[hash].[ext]'
				}
			}
		}
	},
	publicDir: 'public'
})
