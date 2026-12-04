/**
 * ISO 15924 script codes used by the bundled language catalog. The selection
 * heuristic compares these with the dominant script of a selection.
 */
export type ScriptCode =
  | 'Latn'
  | 'Cyrl'
  | 'Arab'
  | 'Hebr'
  | 'Deva'
  | 'Beng'
  | 'Guru'
  | 'Gujr'
  | 'Orya'
  | 'Taml'
  | 'Telu'
  | 'Knda'
  | 'Mlym'
  | 'Sinh'
  | 'Thai'
  | 'Laoo'
  | 'Mymr'
  | 'Geor'
  | 'Armn'
  | 'Ethi'
  | 'Grek'
  | 'Hang'
  | 'Hani'
  | 'Kana'
  | 'Khmr'
  | 'Mtei'
  | 'Thaa';

export interface Language {
  /** The code the translation endpoint accepts. */
  readonly code: string;
  readonly englishName: string;
  readonly nativeName: string;
  readonly rtl: boolean;
  readonly scripts: readonly ScriptCode[];
}

/**
 * The bundled UI source of truth for languages. It is ordered by English name
 * so the options list and search results have a stable, readable order.
 * Nothing here is fetched at runtime.
 */
export const LANGUAGES: readonly Language[] = [
  { code: 'af', englishName: 'Afrikaans', nativeName: 'Afrikaans', rtl: false, scripts: ['Latn'] },
  { code: 'sq', englishName: 'Albanian', nativeName: 'Shqip', rtl: false, scripts: ['Latn'] },
  { code: 'am', englishName: 'Amharic', nativeName: 'አማርኛ', rtl: false, scripts: ['Ethi'] },
  { code: 'ar', englishName: 'Arabic', nativeName: 'العربية', rtl: true, scripts: ['Arab'] },
  { code: 'hy', englishName: 'Armenian', nativeName: 'Հայերեն', rtl: false, scripts: ['Armn'] },
  { code: 'as', englishName: 'Assamese', nativeName: 'অসমীয়া', rtl: false, scripts: ['Beng'] },
  { code: 'ay', englishName: 'Aymara', nativeName: 'Aymar aru', rtl: false, scripts: ['Latn'] },
  {
    code: 'az',
    englishName: 'Azerbaijani',
    nativeName: 'Azərbaycan dili',
    rtl: false,
    scripts: ['Latn', 'Cyrl'],
  },
  { code: 'bm', englishName: 'Bambara', nativeName: 'Bamanankan', rtl: false, scripts: ['Latn'] },
  { code: 'eu', englishName: 'Basque', nativeName: 'Euskara', rtl: false, scripts: ['Latn'] },
  {
    code: 'be',
    englishName: 'Belarusian',
    nativeName: 'Беларуская',
    rtl: false,
    scripts: ['Cyrl'],
  },
  { code: 'bn', englishName: 'Bengali', nativeName: 'বাংলা', rtl: false, scripts: ['Beng'] },
  { code: 'bho', englishName: 'Bhojpuri', nativeName: 'भोजपुरी', rtl: false, scripts: ['Deva'] },
  { code: 'bs', englishName: 'Bosnian', nativeName: 'Bosanski', rtl: false, scripts: ['Latn'] },
  { code: 'bg', englishName: 'Bulgarian', nativeName: 'Български', rtl: false, scripts: ['Cyrl'] },
  { code: 'ca', englishName: 'Catalan', nativeName: 'Català', rtl: false, scripts: ['Latn'] },
  { code: 'ceb', englishName: 'Cebuano', nativeName: 'Cebuano', rtl: false, scripts: ['Latn'] },
  { code: 'ny', englishName: 'Chichewa', nativeName: 'Chichewa', rtl: false, scripts: ['Latn'] },
  {
    code: 'zh-CN',
    englishName: 'Chinese (Simplified)',
    nativeName: '简体中文',
    rtl: false,
    scripts: ['Hani'],
  },
  {
    code: 'zh-TW',
    englishName: 'Chinese (Traditional)',
    nativeName: '繁體中文',
    rtl: false,
    scripts: ['Hani'],
  },
  { code: 'co', englishName: 'Corsican', nativeName: 'Corsu', rtl: false, scripts: ['Latn'] },
  { code: 'hr', englishName: 'Croatian', nativeName: 'Hrvatski', rtl: false, scripts: ['Latn'] },
  { code: 'cs', englishName: 'Czech', nativeName: 'Čeština', rtl: false, scripts: ['Latn'] },
  { code: 'da', englishName: 'Danish', nativeName: 'Dansk', rtl: false, scripts: ['Latn'] },
  { code: 'dv', englishName: 'Dhivehi', nativeName: 'ދިވެހި', rtl: true, scripts: ['Thaa'] },
  { code: 'doi', englishName: 'Dogri', nativeName: 'डोगरी', rtl: false, scripts: ['Deva'] },
  { code: 'nl', englishName: 'Dutch', nativeName: 'Nederlands', rtl: false, scripts: ['Latn'] },
  { code: 'en', englishName: 'English', nativeName: 'English', rtl: false, scripts: ['Latn'] },
  { code: 'eo', englishName: 'Esperanto', nativeName: 'Esperanto', rtl: false, scripts: ['Latn'] },
  { code: 'et', englishName: 'Estonian', nativeName: 'Eesti', rtl: false, scripts: ['Latn'] },
  { code: 'ee', englishName: 'Ewe', nativeName: 'Eʋegbe', rtl: false, scripts: ['Latn'] },
  { code: 'tl', englishName: 'Filipino', nativeName: 'Filipino', rtl: false, scripts: ['Latn'] },
  { code: 'fi', englishName: 'Finnish', nativeName: 'Suomi', rtl: false, scripts: ['Latn'] },
  { code: 'fr', englishName: 'French', nativeName: 'Français', rtl: false, scripts: ['Latn'] },
  { code: 'fy', englishName: 'Frisian', nativeName: 'Frysk', rtl: false, scripts: ['Latn'] },
  { code: 'gl', englishName: 'Galician', nativeName: 'Galego', rtl: false, scripts: ['Latn'] },
  { code: 'ka', englishName: 'Georgian', nativeName: 'ქართული', rtl: false, scripts: ['Geor'] },
  { code: 'de', englishName: 'German', nativeName: 'Deutsch', rtl: false, scripts: ['Latn'] },
  { code: 'el', englishName: 'Greek', nativeName: 'Ελληνικά', rtl: false, scripts: ['Grek'] },
  { code: 'gn', englishName: 'Guarani', nativeName: "Avañe'ẽ", rtl: false, scripts: ['Latn'] },
  { code: 'gu', englishName: 'Gujarati', nativeName: 'ગુજરાતી', rtl: false, scripts: ['Gujr'] },
  {
    code: 'ht',
    englishName: 'Haitian Creole',
    nativeName: 'Kreyòl ayisyen',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'ha', englishName: 'Hausa', nativeName: 'Hausa', rtl: false, scripts: ['Latn'] },
  {
    code: 'haw',
    englishName: 'Hawaiian',
    nativeName: 'ʻŌlelo Hawaiʻi',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'he', englishName: 'Hebrew', nativeName: 'עברית', rtl: true, scripts: ['Hebr'] },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', rtl: false, scripts: ['Deva'] },
  { code: 'hmn', englishName: 'Hmong', nativeName: 'Hmoob', rtl: false, scripts: ['Latn'] },
  { code: 'hu', englishName: 'Hungarian', nativeName: 'Magyar', rtl: false, scripts: ['Latn'] },
  { code: 'is', englishName: 'Icelandic', nativeName: 'Íslenska', rtl: false, scripts: ['Latn'] },
  { code: 'ig', englishName: 'Igbo', nativeName: 'Igbo', rtl: false, scripts: ['Latn'] },
  { code: 'ilo', englishName: 'Ilocano', nativeName: 'Ilokano', rtl: false, scripts: ['Latn'] },
  {
    code: 'id',
    englishName: 'Indonesian',
    nativeName: 'Bahasa Indonesia',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'ga', englishName: 'Irish', nativeName: 'Gaeilge', rtl: false, scripts: ['Latn'] },
  { code: 'it', englishName: 'Italian', nativeName: 'Italiano', rtl: false, scripts: ['Latn'] },
  {
    code: 'ja',
    englishName: 'Japanese',
    nativeName: '日本語',
    rtl: false,
    scripts: ['Hani', 'Kana'],
  },
  { code: 'jv', englishName: 'Javanese', nativeName: 'Basa Jawa', rtl: false, scripts: ['Latn'] },
  { code: 'kn', englishName: 'Kannada', nativeName: 'ಕನ್ನಡ', rtl: false, scripts: ['Knda'] },
  { code: 'kk', englishName: 'Kazakh', nativeName: 'Қазақ тілі', rtl: false, scripts: ['Cyrl'] },
  { code: 'km', englishName: 'Khmer', nativeName: 'ខ្មែរ', rtl: false, scripts: ['Khmr'] },
  {
    code: 'rw',
    englishName: 'Kinyarwanda',
    nativeName: 'Ikinyarwanda',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'gom', englishName: 'Konkani', nativeName: 'कोंकणी', rtl: false, scripts: ['Deva'] },
  {
    code: 'ko',
    englishName: 'Korean',
    nativeName: '한국어',
    rtl: false,
    scripts: ['Hang', 'Hani'],
  },
  { code: 'kri', englishName: 'Krio', nativeName: 'Krio', rtl: false, scripts: ['Latn'] },
  {
    code: 'ku',
    englishName: 'Kurdish (Kurmanji)',
    nativeName: 'Kurdî',
    rtl: false,
    scripts: ['Latn'],
  },
  {
    code: 'ckb',
    englishName: 'Kurdish (Sorani)',
    nativeName: 'کوردی',
    rtl: true,
    scripts: ['Arab'],
  },
  { code: 'ky', englishName: 'Kyrgyz', nativeName: 'Кыргызча', rtl: false, scripts: ['Cyrl'] },
  { code: 'lo', englishName: 'Lao', nativeName: 'ລາວ', rtl: false, scripts: ['Laoo'] },
  { code: 'la', englishName: 'Latin', nativeName: 'Latina', rtl: false, scripts: ['Latn'] },
  { code: 'lv', englishName: 'Latvian', nativeName: 'Latviešu', rtl: false, scripts: ['Latn'] },
  { code: 'ln', englishName: 'Lingala', nativeName: 'Lingála', rtl: false, scripts: ['Latn'] },
  { code: 'lt', englishName: 'Lithuanian', nativeName: 'Lietuvių', rtl: false, scripts: ['Latn'] },
  { code: 'lg', englishName: 'Luganda', nativeName: 'Luganda', rtl: false, scripts: ['Latn'] },
  {
    code: 'lb',
    englishName: 'Luxembourgish',
    nativeName: 'Lëtzebuergesch',
    rtl: false,
    scripts: ['Latn'],
  },
  {
    code: 'mk',
    englishName: 'Macedonian',
    nativeName: 'Македонски',
    rtl: false,
    scripts: ['Cyrl'],
  },
  { code: 'mai', englishName: 'Maithili', nativeName: 'मैथिली', rtl: false, scripts: ['Deva'] },
  { code: 'mg', englishName: 'Malagasy', nativeName: 'Malagasy', rtl: false, scripts: ['Latn'] },
  { code: 'ms', englishName: 'Malay', nativeName: 'Bahasa Melayu', rtl: false, scripts: ['Latn'] },
  { code: 'ml', englishName: 'Malayalam', nativeName: 'മലയാളം', rtl: false, scripts: ['Mlym'] },
  { code: 'mt', englishName: 'Maltese', nativeName: 'Malti', rtl: false, scripts: ['Latn'] },
  { code: 'mi', englishName: 'Maori', nativeName: 'Māori', rtl: false, scripts: ['Latn'] },
  { code: 'mr', englishName: 'Marathi', nativeName: 'मराठी', rtl: false, scripts: ['Deva'] },
  {
    code: 'mni-Mtei',
    englishName: 'Meiteilon (Manipuri)',
    nativeName: 'ꯃꯤꯇꯩꯂꯣꯟ',
    rtl: false,
    scripts: ['Mtei'],
  },
  { code: 'lus', englishName: 'Mizo', nativeName: 'Mizo ṭawng', rtl: false, scripts: ['Latn'] },
  { code: 'mn', englishName: 'Mongolian', nativeName: 'Монгол', rtl: false, scripts: ['Cyrl'] },
  {
    code: 'my',
    englishName: 'Myanmar (Burmese)',
    nativeName: 'မြန်မာ',
    rtl: false,
    scripts: ['Mymr'],
  },
  { code: 'ne', englishName: 'Nepali', nativeName: 'नेपाली', rtl: false, scripts: ['Deva'] },
  { code: 'no', englishName: 'Norwegian', nativeName: 'Norsk', rtl: false, scripts: ['Latn'] },
  { code: 'or', englishName: 'Odia (Oriya)', nativeName: 'ଓଡ଼ିଆ', rtl: false, scripts: ['Orya'] },
  { code: 'om', englishName: 'Oromo', nativeName: 'Afaan Oromoo', rtl: false, scripts: ['Latn'] },
  { code: 'ps', englishName: 'Pashto', nativeName: 'پښتو', rtl: true, scripts: ['Arab'] },
  { code: 'fa', englishName: 'Persian', nativeName: 'فارسی', rtl: true, scripts: ['Arab'] },
  { code: 'pl', englishName: 'Polish', nativeName: 'Polski', rtl: false, scripts: ['Latn'] },
  { code: 'pt', englishName: 'Portuguese', nativeName: 'Português', rtl: false, scripts: ['Latn'] },
  { code: 'pa', englishName: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', rtl: false, scripts: ['Guru'] },
  { code: 'qu', englishName: 'Quechua', nativeName: 'Runasimi', rtl: false, scripts: ['Latn'] },
  { code: 'ro', englishName: 'Romanian', nativeName: 'Română', rtl: false, scripts: ['Latn'] },
  { code: 'ru', englishName: 'Russian', nativeName: 'Русский', rtl: false, scripts: ['Cyrl'] },
  { code: 'sm', englishName: 'Samoan', nativeName: 'Gagana Samoa', rtl: false, scripts: ['Latn'] },
  { code: 'sa', englishName: 'Sanskrit', nativeName: 'संस्कृतम्', rtl: false, scripts: ['Deva'] },
  {
    code: 'gd',
    englishName: 'Scots Gaelic',
    nativeName: 'Gàidhlig',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'nso', englishName: 'Sepedi', nativeName: 'Sepedi', rtl: false, scripts: ['Latn'] },
  {
    code: 'sr',
    englishName: 'Serbian',
    nativeName: 'Српски',
    rtl: false,
    scripts: ['Cyrl', 'Latn'],
  },
  { code: 'st', englishName: 'Sesotho', nativeName: 'Sesotho', rtl: false, scripts: ['Latn'] },
  { code: 'sn', englishName: 'Shona', nativeName: 'ChiShona', rtl: false, scripts: ['Latn'] },
  { code: 'sd', englishName: 'Sindhi', nativeName: 'سنڌي', rtl: true, scripts: ['Arab'] },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල', rtl: false, scripts: ['Sinh'] },
  { code: 'sk', englishName: 'Slovak', nativeName: 'Slovenčina', rtl: false, scripts: ['Latn'] },
  {
    code: 'sl',
    englishName: 'Slovenian',
    nativeName: 'Slovenščina',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'so', englishName: 'Somali', nativeName: 'Soomaali', rtl: false, scripts: ['Latn'] },
  { code: 'es', englishName: 'Spanish', nativeName: 'Español', rtl: false, scripts: ['Latn'] },
  { code: 'su', englishName: 'Sundanese', nativeName: 'Basa Sunda', rtl: false, scripts: ['Latn'] },
  { code: 'sw', englishName: 'Swahili', nativeName: 'Kiswahili', rtl: false, scripts: ['Latn'] },
  { code: 'sv', englishName: 'Swedish', nativeName: 'Svenska', rtl: false, scripts: ['Latn'] },
  { code: 'tg', englishName: 'Tajik', nativeName: 'Тоҷикӣ', rtl: false, scripts: ['Cyrl'] },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்', rtl: false, scripts: ['Taml'] },
  { code: 'tt', englishName: 'Tatar', nativeName: 'Татарча', rtl: false, scripts: ['Cyrl'] },
  { code: 'te', englishName: 'Telugu', nativeName: 'తెలుగు', rtl: false, scripts: ['Telu'] },
  { code: 'th', englishName: 'Thai', nativeName: 'ไทย', rtl: false, scripts: ['Thai'] },
  { code: 'ti', englishName: 'Tigrinya', nativeName: 'ትግርኛ', rtl: false, scripts: ['Ethi'] },
  { code: 'ts', englishName: 'Tsonga', nativeName: 'Xitsonga', rtl: false, scripts: ['Latn'] },
  { code: 'tr', englishName: 'Turkish', nativeName: 'Türkçe', rtl: false, scripts: ['Latn'] },
  { code: 'tk', englishName: 'Turkmen', nativeName: 'Türkmençe', rtl: false, scripts: ['Latn'] },
  { code: 'ak', englishName: 'Twi', nativeName: 'Twi', rtl: false, scripts: ['Latn'] },
  { code: 'uk', englishName: 'Ukrainian', nativeName: 'Українська', rtl: false, scripts: ['Cyrl'] },
  { code: 'ur', englishName: 'Urdu', nativeName: 'اردو', rtl: true, scripts: ['Arab'] },
  { code: 'ug', englishName: 'Uyghur', nativeName: 'ئۇيغۇرچە', rtl: true, scripts: ['Arab'] },
  { code: 'uz', englishName: 'Uzbek', nativeName: 'Oʻzbekcha', rtl: false, scripts: ['Latn'] },
  {
    code: 'vi',
    englishName: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    rtl: false,
    scripts: ['Latn'],
  },
  { code: 'cy', englishName: 'Welsh', nativeName: 'Cymraeg', rtl: false, scripts: ['Latn'] },
  { code: 'xh', englishName: 'Xhosa', nativeName: 'IsiXhosa', rtl: false, scripts: ['Latn'] },
  { code: 'yi', englishName: 'Yiddish', nativeName: 'ייִדיש', rtl: true, scripts: ['Hebr'] },
  { code: 'yo', englishName: 'Yoruba', nativeName: 'Yorùbá', rtl: false, scripts: ['Latn'] },
  { code: 'zu', englishName: 'Zulu', nativeName: 'isiZulu', rtl: false, scripts: ['Latn'] },
];

const CODE_ALIASES: Readonly<Record<string, string>> = {
  iw: 'he',
  in: 'id',
  ji: 'yi',
  jw: 'jv',
  mo: 'ro',
  fil: 'tl',
  tw: 'ak',
  mni: 'mni-Mtei',
  zh: 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-sg': 'zh-CN',
  'zh-hant': 'zh-TW',
  'zh-hk': 'zh-TW',
  'zh-mo': 'zh-TW',
  'pt-br': 'pt',
  'pt-pt': 'pt',
  nb: 'no',
  nn: 'no',
  'sr-latn': 'sr',
  kmr: 'ku',
};

const codeLookup = new Map<string, string>();
for (const language of LANGUAGES) {
  codeLookup.set(language.code.toLowerCase(), language.code);
}
for (const [alias, code] of Object.entries(CODE_ALIASES)) {
  codeLookup.set(alias, code);
}

const languageByCode = new Map(LANGUAGES.map((language) => [language.code, language]));

/**
 * Maps browser, provider, or user input codes onto the catalog code. Region and
 * script suffixes are dropped when the prefix identifies a language, so
 * `en-US` becomes `en` while `zh-Hant` stays Traditional Chinese.
 */
export function normalizeLanguageCode(code: string): string | null {
  const normalized = code.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return null;

  const parts = normalized.split('-');
  for (let length = parts.length; length > 0; length -= 1) {
    const candidate = parts.slice(0, length).join('-');
    const match = codeLookup.get(candidate);
    if (match) return match;
  }
  return null;
}

export function getLanguage(code: string): Language | null {
  const normalized = normalizeLanguageCode(code);
  return normalized ? (languageByCode.get(normalized) ?? null) : null;
}

export function isSupportedLanguage(code: string): boolean {
  return normalizeLanguageCode(code) !== null;
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Searches English names, native names, and codes. The empty query returns the
 * full catalog in display order.
 */
export function searchLanguages(query: string): readonly Language[] {
  const needle = fold(query.trim());
  if (!needle) return LANGUAGES;

  return LANGUAGES.filter(
    (language) =>
      fold(language.englishName).includes(needle) ||
      fold(language.nativeName).includes(needle) ||
      language.code.toLowerCase().includes(needle),
  );
}
