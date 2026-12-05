'use strict';
const path=require('node:path'),fs=require('node:fs'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
esbuild.buildSync({entryPoints:[path.join(__dirname,'pitch3d.mjs')],outfile:path.join(__dirname,'pitch3d.bundle.js'),bundle:true,platform:'browser',format:'iife',target:'chrome120',minify:true,legalComments:'eof'});
fs.cpSync(path.join(root,'node_modules','@mediapipe','tasks-vision','wasm'),path.join(__dirname,'vision-wasm'),{recursive:true});
console.log('Motor 3D y runtime de captura preparados.');
