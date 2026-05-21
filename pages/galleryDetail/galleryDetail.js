const { getResonanceDescriptionByTitle, getRelationTitleByImageKey } = require('../../utils/algorithm');
const { resolveStaticAsset } = require('../../utils/staticAsset');

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'PNG', 'JPG', 'JPEG'];

function uniqueList(list) {
  const out = [];
  const seen = new Set();
  (Array.isArray(list) ? list : []).forEach((item) => {
    const value = String(item || '').trim();
    if (!value || seen.has(value)) {
      return;
    }
    seen.add(value);
    out.push(value);
  });
  return out;
}

function buildImageSources(imageKey) {
  const key = String(imageKey || '').trim();
  if (!key) {
    return [];
  }
  return uniqueList(IMAGE_EXTENSIONS.map((ext) => resolveStaticAsset(`assets/gallery/${key}.${ext}`)));
}

Page({
  data: {
    title: '',
    imageKey: '',
    desc: '',
    imageSources: [],
    imageCursor: 0,
    imageSrc: '',
  },

  onLoad(options) {
    const rawTitle = String(options && options.title ? options.title : '');
    const rawImageKey = String(options && options.imageKey ? options.imageKey : '');
    const imageKey = decodeURIComponent(rawImageKey).trim() || decodeURIComponent(rawTitle).trim();
    const title = decodeURIComponent(rawTitle).trim() || getRelationTitleByImageKey(imageKey);
    const desc = getResonanceDescriptionByTitle(title || imageKey);
    const imageSources = buildImageSources(imageKey);

    this.setData({
      title,
      imageKey,
      desc,
      imageSources,
      imageCursor: 0,
      imageSrc: imageSources[0] || '',
    });

    if (title) {
      wx.setNavigationBarTitle({
        title,
      });
    }
  },

  onImageError() {
    const nextCursor = (this.data.imageCursor || 0) + 1;
    const sources = this.data.imageSources || [];
    if (nextCursor >= sources.length) {
      return;
    }
    this.setData({
      imageCursor: nextCursor,
      imageSrc: sources[nextCursor],
    });
  },
});
