export const ACTIVITY_CATEGORIES = [
  'BELAJAR_KERJA',
  'MEDIA_SOSIAL',
  'HIBURAN',
  'GAMING',
  'LAINNYA',
] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  BELAJAR_KERJA: 'Belajar / Kerja',
  MEDIA_SOSIAL: 'Media Sosial',
  HIBURAN: 'Hiburan',
  GAMING: 'Gaming',
  LAINNYA: 'Lainnya',
};

export const ACTIVITY_DEVICES = [
  'LAPTOP',
  'DESKTOP_PC',
  'SMARTPHONE',
  'TABLET',
  'LAINNYA',
] as const;

export type ActivityDevice = (typeof ACTIVITY_DEVICES)[number];

export const ACTIVITY_DEVICE_LABELS: Record<ActivityDevice, string> = {
  LAPTOP: 'Laptop',
  DESKTOP_PC: 'Desktop / PC',
  SMARTPHONE: 'Smartphone',
  TABLET: 'Tablet',
  LAINNYA: 'Lainnya',
};
