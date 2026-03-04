export type Category = 'portrait' | 'wedding' | 'fashion' | 'commercial' | 'street';

export interface Photo {
  id: number;
  src: string;
  category: Category;
  alt: string;
  width: number;
  height: number;
  rotation: number;
  swayDuration: number;
  swayDelay: number;
}

const SIZES = [
  { w: 220, h: 280 },
  { w: 240, h: 300 },
  { w: 200, h: 260 },
  { w: 260, h: 320 },
];

const ROTATIONS = [-7, -5, -3, -2, 2, 3, 5, 7];

const URLS = [
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5065c0000d9c41dcc/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a506710028254bbfb0/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a50682002059357976/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5069b001a225a330a/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a506bf003235b5dcda/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a50625000cf9096b03/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5061400155659f14c/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a505fd001367e2e6ef/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a505ec001edc417569/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a505da003c7c04ad1f/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a505c00015e518827e/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a505b1003255cd00a4/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5059d00090b924928/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5058c0036d5ca342a/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5057e0035ae29f89f/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a50572002ca3461f4e/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a50562000fd269cf9b/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5054e003e6d1cce91/view?project=68b765ab0028e0280e9e&mode=admin',
  'https://fra.cloud.appwrite.io/v1/storage/buckets/68b76e71002102e8029a/files/69a5053700189550cc9b/view?project=68b765ab0028e0280e9e&mode=admin',
];

function makePhoto(id: number, urlIndex: number, category: Category): Photo {
  const size = SIZES[id % SIZES.length];
  return {
    id,
    src: URLS[urlIndex],
    category,
    alt: `${category} photo ${id}`,
    width:  size.w,
    height: size.h,
    rotation:     ROTATIONS[id % ROTATIONS.length],
    swayDuration: 3 + (id % 4) * 0.6,
    swayDelay:    (id % 5) * 0.4,
  };
}

export const photos: Photo[] = [
  // Portrait (4)
  makePhoto(1,  0,  'portrait'),
  makePhoto(2,  5,  'portrait'),
  makePhoto(3,  10, 'portrait'),
  makePhoto(4,  15, 'portrait'),
  // Wedding (4)
  makePhoto(5,  1,  'wedding'),
  makePhoto(6,  6,  'wedding'),
  makePhoto(7,  11, 'wedding'),
  makePhoto(8,  16, 'wedding'),
  // Fashion (4)
  makePhoto(9,  2,  'fashion'),
  makePhoto(10, 7,  'fashion'),
  makePhoto(11, 12, 'fashion'),
  makePhoto(12, 17, 'fashion'),
  // Commercial (4)
  makePhoto(13, 3,  'commercial'),
  makePhoto(14, 8,  'commercial'),
  makePhoto(15, 13, 'commercial'),
  makePhoto(16, 18, 'commercial'),
  // Street (3)
  makePhoto(17, 4,  'street'),
  makePhoto(18, 9,  'street'),
  makePhoto(19, 14, 'street'),
];

export const CATEGORIES: { key: Category | 'all'; label: string }[] = [
  { key: 'all',        label: 'All' },
  { key: 'portrait',   label: 'Portrait' },
  { key: 'wedding',    label: 'Wedding' },
  { key: 'fashion',    label: 'Fashion' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'street',     label: 'Street' },
];
