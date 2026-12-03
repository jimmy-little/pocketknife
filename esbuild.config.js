const esbuild = require('esbuild');

esbuild.build({
  entryPoints: ['src/app.js'],
  bundle: true,
  outfile: 'renderer/bundle.js',
  platform: 'browser',
  format: 'iife',
  target: 'chrome120',
  logLevel: 'info'
}).catch(() => process.exit(1));
