// 키트의 로고 원본에서 투명/단색 여백만 잘라 사이트용 파생 파일을 만든다. 원본은 수정하지 않는다.
// 정식 로고로 교체하면 crop 좌표도 새 원본에 맞게 바꿔야 한다.
import sharp from 'sharp';

const kit = 'astraon-website-kit/assets/brand';
const wordmark = { left: 140, top: 136, width: 1892, height: 408 };
const icon = sharp(`${kit}/brand-icon.png`).extract({ left: 72, top: 77, width: 1108, height: 1108 });

await Promise.all([
  sharp(`${kit}/wordmark-light-bg.png`).extract(wordmark).toFile('src/assets/brand/wordmark-light.png'),
  sharp(`${kit}/wordmark-dark-bg.png`).extract(wordmark).toFile('src/assets/brand/wordmark-dark.png'),
  icon.clone().resize(32, 32).toFile('public/favicon-32.png'),
  icon.clone().resize(192, 192).toFile('public/icon-192.png'),
  icon.clone().resize(180, 180).flatten({ background: '#01012a' }).toFile('public/apple-touch-icon.png'),
]);
