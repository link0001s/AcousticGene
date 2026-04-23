const audioTracks = [
  // 顺序调整：16 号音频置顶，1 号音频置底
  { id: 16, title: 'Acoustic Sad', caption: '舒缓 / 深沉 / 原声 / 线性', path: '/assets/audios/16.mp3', features: { energy: 0, emotion: 0, medium: 0, structure: 0 } },

  // 第一组：高能 + 积极 (Upbeat & Happy)
  { id: 2, title: 'EDM Pop', caption: '高能 / 积极 / 电子 / 线性', path: '/assets/audios/02.mp3', features: { energy: 1, emotion: 1, medium: 1, structure: 0 } },
  { id: 3, title: 'Big Band Jazz', caption: '高能 / 积极 / 原声 / 复杂', path: '/assets/audios/03.mp3', features: { energy: 1, emotion: 1, medium: 0, structure: 1 } },
  { id: 4, title: 'Acoustic Folk', caption: '高能 / 积极 / 原声 / 线性', path: '/assets/audios/04.mp3', features: { energy: 1, emotion: 1, medium: 0, structure: 0 } },

  // 第二组：高能 + 深沉 (Energetic & Dark)
  { id: 5, title: 'Cyberpunk Dark', caption: '高能 / 深沉 / 电子 / 复杂', path: '/assets/audios/05.mp3', features: { energy: 1, emotion: 0, medium: 1, structure: 1 } },
  { id: 6, title: 'Phonk Dark', caption: '高能 / 深沉 / 电子 / 线性', path: '/assets/audios/06.mp3', features: { energy: 1, emotion: 0, medium: 1, structure: 0 } },
  { id: 7, title: 'Classical Orchestra', caption: '高能 / 深沉 / 原声 / 复杂', path: '/assets/audios/07.mp3', features: { energy: 1, emotion: 0, medium: 0, structure: 1 } },
  { id: 8, title: 'Epic Percussion', caption: '高能 / 深沉 / 原声 / 线性', path: '/assets/audios/08.mp3', features: { energy: 1, emotion: 0, medium: 0, structure: 0 } },

  // 第三组：舒缓 + 积极 (Chill & Uplifting)
  { id: 9, title: 'Ambient Electronic', caption: '舒缓 / 积极 / 电子 / 复杂', path: '/assets/audios/09.mp3', features: { energy: 0, emotion: 1, medium: 1, structure: 1 } },
  { id: 10, title: '8-bit Chill', caption: '舒缓 / 积极 / 电子 / 线性', path: '/assets/audios/10.mp3', features: { energy: 0, emotion: 1, medium: 1, structure: 0 } },
  { id: 11, title: 'Classical Harp', caption: '舒缓 / 积极 / 原声 / 复杂', path: '/assets/audios/11.mp3', features: { energy: 0, emotion: 1, medium: 0, structure: 1 } },
  { id: 12, title: 'Solo Piano', caption: '舒缓 / 积极 / 原声 / 线性', path: '/assets/audios/12.mp3', features: { energy: 0, emotion: 1, medium: 0, structure: 0 } },

  // 第四组：舒缓 + 深沉 (Slow & Sad)
  { id: 13, title: 'Sci-Fi Suspense', caption: '舒缓 / 深沉 / 电子 / 复杂', path: '/assets/audios/13.mp3', features: { energy: 0, emotion: 0, medium: 1, structure: 1 } },
  { id: 14, title: 'Dark Drone', caption: '舒缓 / 深沉 / 电子 / 线性', path: '/assets/audios/14.mp3', features: { energy: 0, emotion: 0, medium: 1, structure: 0 } },
  { id: 15, title: 'Dark Jazz', caption: '舒缓 / 深沉 / 原声 / 复杂', path: '/assets/audios/15.mp3', features: { energy: 0, emotion: 0, medium: 0, structure: 1 } },
  { id: 1, title: 'Glitch Hop', caption: '高能 / 积极 / 电子 / 复杂', path: '/assets/audios/01_v2.mp3', features: { energy: 1, emotion: 1, medium: 1, structure: 1 } },
];

const AUDIO_TRACKS = audioTracks;

module.exports = {
  audioTracks,
  AUDIO_TRACKS,
  AUDIO_MOCKS: AUDIO_TRACKS,
};
