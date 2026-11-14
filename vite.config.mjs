import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],build:{outDir:'dist/modern',emptyOutDir:true,target:'es2022',lib:{entry:'frontend/main.tsx',name:'ConlangStudioUI',formats:['iife'],fileName:()=> 'studio-modern.js',cssFileName:'studio-modern'},sourcemap:false},define:{'process.env.NODE_ENV':JSON.stringify('production')}});
