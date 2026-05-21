#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'data', 'cdnManifest.js');
const THRESHOLD_BYTES = 200 * 1024;
const TARGET_DIRS = ['assets', 'data'];
const ALLOWED_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif',
  '.mp3', '.wav', '.m4a', '.aac',
]);

function walk(dirPath, files) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.forEach((entry) => {
    if (entry.name.startsWith('.')) {
      return;
    }
    const abs = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walk(abs, files);
      return;
    }
    if (!entry.isFile()) {
      return;
    }
    files.push(abs);
  });
}

function buildMap() {
  const allFiles = [];
  TARGET_DIRS.forEach((relDir) => {
    const absDir = path.join(PROJECT_ROOT, relDir);
    if (!fs.existsSync(absDir)) {
      return;
    }
    walk(absDir, allFiles);
  });

  const map = {};
  allFiles.forEach((absFile) => {
    const ext = path.extname(absFile).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return;
    }
    const stat = fs.statSync(absFile);
    if (!stat.isFile() || stat.size <= THRESHOLD_BYTES) {
      return;
    }
    const rel = path.relative(PROJECT_ROOT, absFile).replace(/\\/g, '/');
    if (rel.startsWith('assets/gallery_backup_')) {
      return;
    }
    map[rel] = stat.size;
  });

  return Object.keys(map)
    .sort()
    .reduce((acc, key) => {
      acc[key] = map[key];
      return acc;
    }, {});
}

function writeManifest(sizeMap) {
  const lines = [];
  lines.push('const CDN_THRESHOLD_BYTES = 200 * 1024;');
  lines.push('');
  lines.push('// 配置你的 OSS 源站地址（可选），例如:');
  lines.push('// https://your-bucket.oss-cn-shanghai.aliyuncs.com/acousticgene');
  lines.push("const OSS_BASE_URL = '';");
  lines.push('');
  lines.push('// 配置你的 CDN 回源域名（推荐），例如:');
  lines.push('// https://cdn.example.com/acousticgene');
  lines.push('// 若已配置，将优先于 OSS_BASE_URL 使用。');
  lines.push("const CDN_BASE_URL = '';");
  lines.push('');
  lines.push('// 媒体资源（图片/音频/视频）统一走 OSS/CDN，不再从业务服务器直出。');
  lines.push('const FORCE_CDN_FOR_MEDIA = true;');
  lines.push('');
  lines.push('const CDN_MEDIA_PATH_PREFIXES = [');
  lines.push("  'assets/audios/',");
  lines.push("  'assets/gallery/',");
  lines.push("  'assets/videos/',");
  lines.push('];');
  lines.push('');
  lines.push('const CDN_MEDIA_EXTENSIONS = [');
  lines.push("  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.svg',");
  lines.push("  '.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg',");
  lines.push("  '.mp4', '.mov', '.webm', '.m3u8', '.ts',");
  lines.push('];');
  lines.push('');
  lines.push('// 体积超过 200KB 的静态资源（自动生成）。');
  lines.push('const CDN_ASSET_SIZE_MAP = {');
  Object.keys(sizeMap).forEach((key) => {
    lines.push(`  '${key}': ${sizeMap[key]},`);
  });
  lines.push('};');
  lines.push('');
  lines.push('module.exports = {');
  lines.push('  CDN_THRESHOLD_BYTES,');
  lines.push('  OSS_BASE_URL,');
  lines.push('  CDN_BASE_URL,');
  lines.push('  FORCE_CDN_FOR_MEDIA,');
  lines.push('  CDN_MEDIA_PATH_PREFIXES,');
  lines.push('  CDN_MEDIA_EXTENSIONS,');
  lines.push('  CDN_ASSET_SIZE_MAP,');
  lines.push('};');
  lines.push('');

  fs.writeFileSync(OUTPUT_FILE, `${lines.join('\n')}`, 'utf8');
}

function main() {
  const sizeMap = buildMap();
  writeManifest(sizeMap);
  // eslint-disable-next-line no-console
  console.log(`Generated ${path.relative(PROJECT_ROOT, OUTPUT_FILE)} with ${Object.keys(sizeMap).length} entries.`);
}

main();
