export type Country = {
  iso: string
  dial: string
  en: string
  ar: string
}

export const COUNTRIES: Country[] = [
  { iso: 'SA', dial: '966', en: 'Saudi Arabia', ar: 'السعودية' },
  { iso: 'AE', dial: '971', en: 'United Arab Emirates', ar: 'الإمارات' },
  { iso: 'EG', dial: '20', en: 'Egypt', ar: 'مصر' },
  { iso: 'KW', dial: '965', en: 'Kuwait', ar: 'الكويت' },
  { iso: 'QA', dial: '974', en: 'Qatar', ar: 'قطر' },
  { iso: 'BH', dial: '973', en: 'Bahrain', ar: 'البحرين' },
  { iso: 'OM', dial: '968', en: 'Oman', ar: 'عُمان' },
  { iso: 'JO', dial: '962', en: 'Jordan', ar: 'الأردن' },
  { iso: 'LB', dial: '961', en: 'Lebanon', ar: 'لبنان' },
  { iso: 'IQ', dial: '964', en: 'Iraq', ar: 'العراق' },
  { iso: 'SY', dial: '963', en: 'Syria', ar: 'سوريا' },
  { iso: 'PS', dial: '970', en: 'Palestine', ar: 'فلسطين' },
  { iso: 'YE', dial: '967', en: 'Yemen', ar: 'اليمن' },
  { iso: 'MA', dial: '212', en: 'Morocco', ar: 'المغرب' },
  { iso: 'DZ', dial: '213', en: 'Algeria', ar: 'الجزائر' },
  { iso: 'TN', dial: '216', en: 'Tunisia', ar: 'تونس' },
  { iso: 'LY', dial: '218', en: 'Libya', ar: 'ليبيا' },
  { iso: 'SD', dial: '249', en: 'Sudan', ar: 'السودان' },
  { iso: 'TR', dial: '90', en: 'Turkey', ar: 'تركيا' },
  { iso: 'US', dial: '1', en: 'United States', ar: 'الولايات المتحدة' },
  { iso: 'CA', dial: '1', en: 'Canada', ar: 'كندا' },
  { iso: 'GB', dial: '44', en: 'United Kingdom', ar: 'المملكة المتحدة' },
  { iso: 'FR', dial: '33', en: 'France', ar: 'فرنسا' },
  { iso: 'DE', dial: '49', en: 'Germany', ar: 'ألمانيا' },
  { iso: 'IT', dial: '39', en: 'Italy', ar: 'إيطاليا' },
  { iso: 'ES', dial: '34', en: 'Spain', ar: 'إسبانيا' },
  { iso: 'NL', dial: '31', en: 'Netherlands', ar: 'هولندا' },
  { iso: 'SE', dial: '46', en: 'Sweden', ar: 'السويد' },
  { iso: 'CH', dial: '41', en: 'Switzerland', ar: 'سويسرا' },
  { iso: 'RU', dial: '7', en: 'Russia', ar: 'روسيا' },
  { iso: 'IN', dial: '91', en: 'India', ar: 'الهند' },
  { iso: 'PK', dial: '92', en: 'Pakistan', ar: 'باكستان' },
  { iso: 'BD', dial: '880', en: 'Bangladesh', ar: 'بنغلاديش' },
  { iso: 'ID', dial: '62', en: 'Indonesia', ar: 'إندونيسيا' },
  { iso: 'MY', dial: '60', en: 'Malaysia', ar: 'ماليزيا' },
  { iso: 'PH', dial: '63', en: 'Philippines', ar: 'الفلبين' },
  { iso: 'CN', dial: '86', en: 'China', ar: 'الصين' },
  { iso: 'JP', dial: '81', en: 'Japan', ar: 'اليابان' },
  { iso: 'KR', dial: '82', en: 'South Korea', ar: 'كوريا الجنوبية' },
  { iso: 'AU', dial: '61', en: 'Australia', ar: 'أستراليا' },
  { iso: 'BR', dial: '55', en: 'Brazil', ar: 'البرازيل' },
  { iso: 'MX', dial: '52', en: 'Mexico', ar: 'المكسيك' },
  { iso: 'NG', dial: '234', en: 'Nigeria', ar: 'نيجيريا' },
  { iso: 'KE', dial: '254', en: 'Kenya', ar: 'كينيا' },
  { iso: 'ZA', dial: '27', en: 'South Africa', ar: 'جنوب أفريقيا' },
]

export function flagEmoji(iso: string): string {
  return iso
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join('')
}
