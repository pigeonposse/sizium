import { defineConfig } from 'binarium'

import core from '../../.dovenv/const.js'

export default defineConfig( {
	input       : './src/binarium.ts',
	name        : core.corePkg.name,
	nodeOptions : {
		esbuild : {
			noDefaultPlugins : true,
			treeShaking      : false,
		},
		pkg : {
			// Cross-platform binaries need bytecode disabled: pkg generates V8
			// bytecode with the host binary, which is incompatible with other
			// platforms/architectures (for example Linux binaries built on macOS).
			flags : [
				'--no-bytecode',
				'--public-packages',
				'*',
				'--public',
			],
		},
	},
	// nodeOptions : { esbuild: { plugins: false } },
} )
