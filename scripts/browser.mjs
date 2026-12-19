import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
const paths = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean);
export const chromePath = paths.find((p) => existsSync(p));
/** Headless Chrome on the real GPU, so the 3D scenes render as visitors see them. */
export const launch = (args = []) =>
  puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    protocolTimeout: 30_000,
    args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...args],
  });
