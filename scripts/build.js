#!/usr/bin/env node

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('🏗️  Building the application...');

// Run the vite build command
const viteBuild = spawn('npm', ['run', 'build'], { stdio: 'inherit' });

viteBuild.on('close', (code) => {
  if (code !== 0) {
    console.error('❌ Build failed');
    process.exit(1);
  }

  console.log('✅ Build completed successfully');
  
  // Create server/public directory if it doesn't exist
  const serverPublicDir = path.resolve(__dirname, '..', 'server', 'public');
  const distPublicDir = path.resolve(__dirname, '..', 'dist', 'public');
  
  // Remove existing server/public if it exists
  if (fs.existsSync(serverPublicDir)) {
    fs.rmSync(serverPublicDir, { recursive: true, force: true });
  }
  
  // Copy dist/public to server/public
  if (fs.existsSync(distPublicDir)) {
    fs.cpSync(distPublicDir, serverPublicDir, { recursive: true });
    console.log('📁 Static files copied to server/public');
  } else {
    console.error('❌ dist/public directory not found');
    process.exit(1);
  }
  
  console.log('🎉 Production build ready for deployment!');
});