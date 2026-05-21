const CDN_THRESHOLD_BYTES = 200 * 1024;

// 配置你的 OSS 源站地址（可选），例如:
// https://your-bucket.oss-cn-shanghai.aliyuncs.com/acousticgene
const OSS_BASE_URL = '';

// 配置你的 CDN 回源域名（推荐），例如:
// https://cdn.example.com/acousticgene
// 若已配置，将优先于 OSS_BASE_URL 使用。
const CDN_BASE_URL = '';

// 媒体资源（图片/音频/视频）统一走 OSS/CDN，不再从业务服务器直出。
const FORCE_CDN_FOR_MEDIA = true;

const CDN_MEDIA_PATH_PREFIXES = [
  'assets/audios/',
  'assets/gallery/',
  'assets/videos/',
];

const CDN_MEDIA_EXTENSIONS = [
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.svg',
  '.mp3', '.wav', '.m4a', '.aac', '.flac', '.ogg',
  '.mp4', '.mov', '.webm', '.m3u8', '.ts',
];

// 体积超过 200KB 的静态资源（自动生成）。
const CDN_ASSET_SIZE_MAP = {
  'assets/audios/01.mp3': 296832,
  'assets/audios/01_v2.mp3': 296832,
  'assets/audios/02.mp3': 248832,
  'assets/audios/03.mp3': 259968,
  'assets/audios/04.mp3': 254592,
  'assets/audios/05.mp3': 252288,
  'assets/audios/06.mp3': 253824,
  'assets/audios/07.mp3': 250752,
  'assets/audios/08.mp3': 238848,
  'assets/audios/09.mp3': 251012,
  'assets/audios/10.mp3': 253056,
  'assets/audios/11.mp3': 248448,
  'assets/audios/12.mp3': 296064,
  'assets/audios/13.mp3': 248832,
  'assets/audios/14.mp3': 307968,
  'assets/audios/15.mp3': 240384,
  'assets/audios/16.mp3': 296832,
};

module.exports = {
  CDN_THRESHOLD_BYTES,
  OSS_BASE_URL,
  CDN_BASE_URL,
  FORCE_CDN_FOR_MEDIA,
  CDN_MEDIA_PATH_PREFIXES,
  CDN_MEDIA_EXTENSIONS,
  CDN_ASSET_SIZE_MAP,
};
