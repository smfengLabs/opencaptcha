import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const W = 620
const H = 517

const photos = [
  {
    id: 'desert-road',
    name: { zh: '荒漠公路', en: 'Desert Road' },
    photo: '1500530855697-b586d89ba3ee',
    tags: ['landscape', 'warm'],
  },
  {
    id: 'starry-peaks',
    name: { zh: '星夜雪山', en: 'Starry Peaks' },
    photo: '1519681393784-d120267933ba',
    tags: ['night', 'mountain'],
  },
  {
    id: 'valley-dawn',
    name: { zh: '晨光山谷', en: 'Valley Dawn' },
    photo: '1470071459604-3b5ec3a7fe05',
    tags: ['landscape', 'dawn'],
  },
  {
    id: 'turquoise-lake',
    name: { zh: '碧色湖面', en: 'Turquoise Lake' },
    photo: '1501785888041-af3ef285b470',
    tags: ['water', 'travel'],
  },
  {
    id: 'forest-path',
    name: { zh: '森林小径', en: 'Forest Path' },
    photo: '1441974231531-c6227db76b6e',
    tags: ['forest', 'green'],
  },
  {
    id: 'misty-ridge',
    name: { zh: '云雾山脊', en: 'Misty Ridge' },
    photo: '1469474968028-56623f02e42e',
    tags: ['mist', 'mountain'],
  },
  {
    id: 'green-hills',
    name: { zh: '绿丘日落', en: 'Green Hills' },
    photo: '1472214103451-9374bd1c798e',
    tags: ['green', 'sunset'],
  },
  {
    id: 'boardwalk',
    name: { zh: '林间栈道', en: 'Boardwalk' },
    photo: '1447752875215-b2761acb3c5d',
    tags: ['forest', 'path'],
  },
  {
    id: 'coast-sunset',
    name: { zh: '海岸日落', en: 'Coast Sunset' },
    photo: '1507525428034-b723cf961d3e',
    tags: ['coast', 'sunset'],
  },
  {
    id: 'ocean-wave',
    name: { zh: '海面波纹', en: 'Ocean Wave' },
    photo: '1518837695005-2083093ee35b',
    tags: ['water', 'blue'],
  },
  {
    id: 'layered-hills',
    name: { zh: '层峦', en: 'Layered Hills' },
    photo: '1500534314209-a25ddb2bd429',
    tags: ['mist', 'pastel'],
  },
  {
    id: 'city-geometry',
    name: { zh: '城市几何', en: 'City Geometry' },
    photo: '1487958449943-2429e8be8625',
    tags: ['architecture', 'light'],
  },
  {
    id: 'skyline',
    name: { zh: '仰望', en: 'Skyline' },
    photo: '1486406146926-c627a92ad1ab',
    tags: ['architecture', 'blue'],
  },
  {
    id: 'violet',
    name: { zh: '紫夜', en: 'Violet' },
    photo: '1557682250-33bd709cbe85',
    tags: ['abstract', 'gradient'],
  },
  {
    id: 'fluid',
    name: { zh: '流体', en: 'Fluid' },
    photo: '1618005182384-a83a8bd57fbe',
    tags: ['abstract', '3d'],
  },
  {
    id: 'blue-wave',
    name: { zh: '蓝色波浪', en: 'Blue Wave' },
    photo: '1620121692029-d088224ddc74',
    tags: ['abstract', '3d'],
  },
  {
    id: 'alpine-sunrise',
    name: { zh: '晨曦山峦', en: 'Alpine Sunrise' },
    photo: '1506905925346-21bda4d32df4',
    tags: ['mountain', 'sunrise'],
  },
  {
    id: 'snow-peak',
    name: { zh: '雪峰', en: 'Snow Peak' },
    photo: '1454496522488-7a8e488e8606',
    tags: ['snow', 'mountain'],
  },
  {
    id: 'waterfall',
    name: { zh: '瀑布', en: 'Waterfall' },
    photo: '1433086966358-54859d0ed716',
    tags: ['water', 'green'],
  },
  {
    id: 'lake-dock',
    name: { zh: '湖畔栈桥', en: 'Lake Dock' },
    photo: '1439066615861-d1af74d74000',
    tags: ['lake', 'calm'],
  },
  {
    id: 'beach-dusk',
    name: { zh: '暮色海滩', en: 'Beach Dusk' },
    photo: '1475924156734-496f6cac6ec1',
    tags: ['beach', 'dusk'],
  },
  {
    id: 'alpine-lake',
    name: { zh: '高山湖', en: 'Alpine Lake' },
    photo: '1493246507139-91e8fad9978e',
    tags: ['lake', 'mountain'],
  },
  {
    id: 'snow-cabin',
    name: { zh: '雪中小屋', en: 'Snow Cabin' },
    photo: '1510798831971-661eb04b3739',
    tags: ['snow', 'cabin'],
  },
  {
    id: 'wooden-bridge',
    name: { zh: '木桥', en: 'Wooden Bridge' },
    photo: '1476514525535-07fb3b4ae5f1',
    tags: ['bridge', 'forest'],
  },
  {
    id: 'lake-reflection',
    name: { zh: '湖面倒影', en: 'Lake Reflection' },
    photo: '1464278533981-50106e6176b1',
    tags: ['lake', 'reflection'],
  },
  {
    id: 'misty-forest',
    name: { zh: '雾林', en: 'Misty Forest' },
    photo: '1482192596544-9eb780fc7f66',
    tags: ['forest', 'mist'],
  },
  {
    id: 'turquoise-coast',
    name: { zh: '碧色海岸', en: 'Turquoise Coast' },
    photo: '1497436072909-60f360e1d4b1',
    tags: ['coast', 'blue'],
  },
  {
    id: 'forest-sunset',
    name: { zh: '林间落日', en: 'Forest Sunset' },
    photo: '1511497584788-876760111969',
    tags: ['forest', 'sunset'],
  },
  {
    id: 'lone-tree',
    name: { zh: '旷野孤树', en: 'Lone Tree' },
    photo: '1502082553048-f009c37129b9',
    tags: ['field', 'minimal'],
  },
  {
    id: 'palm-canopy',
    name: { zh: '棕榈树冠', en: 'Palm Canopy' },
    photo: '1513836279014-a89f7a76ae86',
    tags: ['palm', 'green'],
  },
  {
    id: 'sand-dunes',
    name: { zh: '沙丘', en: 'Sand Dunes' },
    photo: '1473580044384-7ba9967e16a0',
    tags: ['desert', 'minimal'],
  },
  {
    id: 'palm-beach',
    name: { zh: '椰林海滩', en: 'Palm Beach' },
    photo: '1519046904884-53103b34b206',
    tags: ['beach', 'tropical'],
  },
  {
    id: 'underwater',
    name: { zh: '水下', en: 'Underwater' },
    photo: '1530053969600-caed2596d242',
    tags: ['water', 'blue'],
  },
  {
    id: 'white-architecture',
    name: { zh: '白色建筑', en: 'White Architecture' },
    photo: '1479839672679-a46483c0e7c8',
    tags: ['architecture', 'minimal'],
  },
  {
    id: 'city-street',
    name: { zh: '城市街道', en: 'City Street' },
    photo: '1449824913935-59a10b8d2000',
    tags: ['city', 'urban'],
  },
  {
    id: 'geometric-ceiling',
    name: { zh: '几何穹顶', en: 'Geometric Ceiling' },
    photo: '1496307653780-42ee777d4833',
    tags: ['architecture', 'geometry'],
  },
  {
    id: 'blue-lines',
    name: { zh: '蓝色曲线', en: 'Blue Lines' },
    photo: '1634017839464-5c339ebe3cb4',
    tags: ['abstract', 'lines'],
  },
  {
    id: 'circuit',
    name: { zh: '电路板', en: 'Circuit' },
    photo: '1635070041078-e363dbe005cb',
    tags: ['technology', 'texture'],
  },
  {
    id: 'neon-hardware',
    name: { zh: '霓虹硬件', en: 'Neon Hardware' },
    photo: '1550745165-9bc0b252726f',
    tags: ['technology', 'neon'],
  },
  {
    id: 'galaxy',
    name: { zh: '星河', en: 'Galaxy' },
    photo: '1464802686167-b939a6910659',
    tags: ['space', 'night'],
  },
]

const vignette = Buffer.from(
  `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="v" cx="50%" cy="46%" r="76%">
        <stop offset="55%" stop-color="#000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0.32"/>
      </radialGradient>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="${H}">
        <stop stop-color="#000" stop-opacity="0.08"/>
        <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect width="${W}" height="${H}" fill="url(#v)"/>
  </svg>`,
)

const backgroundDir = resolve(root, 'resources/backgrounds')
mkdirSync(backgroundDir, { recursive: true })

const keep = new Set(photos.map((entry) => `${entry.id}.webp`))
for (const file of readdirSync(backgroundDir)) {
  if (file.endsWith('.webp') && !keep.has(file)) unlinkSync(resolve(backgroundDir, file))
}

const backgrounds = []
for (const entry of photos) {
  const url = `https://images.unsplash.com/photo-${entry.photo}?auto=format&fit=crop&w=1240&q=85`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${entry.id}: ${response.status}`)
  const buffer = Buffer.from(await response.arrayBuffer())
  const file = `${entry.id}.webp`

  await sharp(buffer)
    .resize(W, H, { fit: 'cover', position: 'attention' })
    .modulate({ brightness: 0.95, saturation: 0.98 })
    .composite([{ input: vignette, blend: 'over' }])
    .webp({ quality: 84, effort: 5 })
    .toFile(resolve(backgroundDir, file))

  backgrounds.push({
    id: entry.id,
    name: entry.name,
    file,
    mime: 'image/webp',
    width: W,
    height: H,
    tags: entry.tags,
    source: 'Unsplash',
    license: 'Unsplash License',
    sourceUrl: `https://images.unsplash.com/photo-${entry.photo}`,
  })
  console.log(`background ${file}`)
}

const iconNames = [
  ['star', '星星'],
  ['heart', '爱心'],
  ['sun', '太阳'],
  ['moon', '月亮'],
  ['cloud', '云朵'],
  ['zap', '闪电'],
  ['rocket', '火箭'],
  ['key', '钥匙'],
  ['lock', '锁'],
  ['shield', '盾牌'],
  ['leaf', '叶子'],
  ['flower-2', '花朵'],
  ['fish', '鱼'],
  ['cat', '猫'],
  ['music', '音乐'],
  ['camera', '相机'],
  ['anchor', '锚'],
  ['apple', '苹果'],
  ['award', '奖章'],
  ['bell', '铃铛'],
  ['bird', '小鸟'],
  ['bone', '骨头'],
  ['book', '书本'],
  ['box', '盒子'],
  ['brush', '画笔'],
  ['cake', '蛋糕'],
  ['car', '汽车'],
  ['clock', '时钟'],
  ['coffee', '咖啡'],
  ['compass', '指南针'],
  ['crown', '王冠'],
  ['diamond', '钻石'],
  ['feather', '羽毛'],
  ['flame', '火焰'],
  ['gem', '宝石'],
  ['gift', '礼物'],
  ['globe', '地球'],
  ['headphones', '耳机'],
  ['umbrella', '雨伞'],
  ['waves', '波浪'],
]

const iconDir = resolve(root, 'resources/icons')
mkdirSync(iconDir, { recursive: true })

const icons = []
for (const [name, zh] of iconNames) {
  const source = readFileSync(
    resolve(root, 'node_modules/lucide-static/icons', `${name}.svg`),
    'utf8',
  ).replaceAll('currentColor', '#ffffff')
  const svgFile = `${name}.svg`
  const pngFile = `${name}.png`
  writeFileSync(resolve(iconDir, svgFile), source)
  await sharp(Buffer.from(source)).resize(96, 96).png().toFile(resolve(iconDir, pngFile))
  icons.push({
    id: name,
    name,
    label: {
      zh,
      en: name.replace(
        /(^|-)([a-z])/g,
        (_, dash, char) => `${dash ? ' ' : ''}${char.toUpperCase()}`,
      ),
    },
    svg: svgFile,
    png: pngFile,
    width: 96,
    height: 96,
  })
  console.log(`icon ${name}`)
}

const manifest = {
  name: '@opencaptcha/assets',
  version: 1,
  generatedAt: new Date().toISOString(),
  backgrounds,
  icons,
  fonts: [],
  shapes: [],
}
mkdirSync(resolve(root, 'src'), { recursive: true })
writeFileSync(resolve(root, 'resources/manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)

const photosDoc = [
  '# Photo credits',
  '',
  'Default backgrounds are from [Unsplash](https://unsplash.com) under the',
  '[Unsplash License](https://unsplash.com/license). They are not covered by the',
  'package MIT license. Source files:',
  '',
  ...backgrounds.map(
    (item) => `- **${item.name.zh} / ${item.name.en}** — ${item.id} — ${item.sourceUrl}`,
  ),
  '',
  'Icons are from [Lucide](https://lucide.dev) under the ISC license.',
  '',
].join('\n')
writeFileSync(resolve(root, 'resources/PHOTOS.md'), photosDoc)

const manifestTs = `// Generated by scripts/generate-assets.mjs. Do not edit by hand.
export interface CaptchaAssetName {
  zh: string
  en: string
}

export interface CaptchaBackgroundAsset {
  id: string
  name: CaptchaAssetName
  file: string
  mime: string
  width: number
  height: number
  tags: string[]
  source: string
  license: string
  sourceUrl: string
}

export interface CaptchaIconAsset {
  id: string
  name: string
  label: CaptchaAssetName
  svg: string
  png: string
  width: number
  height: number
}

export interface CaptchaAssetManifest {
  name: string
  version: number
  generatedAt: string
  backgrounds: CaptchaBackgroundAsset[]
  icons: CaptchaIconAsset[]
  fonts: unknown[]
  shapes: unknown[]
}

export const manifest: CaptchaAssetManifest = ${JSON.stringify(manifest, null, 2)}
`
writeFileSync(resolve(root, 'src/manifest.ts'), manifestTs)

console.log(`generated ${backgrounds.length} backgrounds and ${icons.length} icons`)
