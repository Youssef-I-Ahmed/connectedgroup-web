// Every word on the site lives here, in both languages. The Arabic is the wording of connected.group/ar.
export const AR = document.documentElement.lang === 'ar';
const SITE = 'https://www.connected.group' + (AR ? '/ar' : ''), page = id => SITE + '/subsidiaries#' + id;
const ARABIC = {
  group: ['كونكتد جروب'], flow: ['كونكتد فلو', 'أتمتة الأعمال والتكامل'], capital: ['كونكتد كابيتال', 'الوصول للتمويل والحلول المالية'], ventures: ['كونكتد فنتشرز', 'بناء الأعمال وتطويرها'],
  conversions: ['كونكتد كونفرجنز', 'استقطاب العملاء والتحويل'], knowledge: ['كونكتد نولدج', 'التعلم الشخصي والنمو المهني'], systems: ['كونكتد سيستمز', 'التقنية والابتكار الرقمي'],
  identity: ['كونكتد آيدنتيتي', 'استراتيجية العلامة والتواصل'], potential: ['كونكتد بوتنشال', 'التعلم المؤسسي وتطوير القدرات'],
};
export const WORLDS = [
  { id: 'group', scrim: '#1b1230', name: 'Connected Group', dark: true, ink: '#f4ead8' },
  { id: 'flow', dark: true, scrim: '#182127', name: 'Connected Flow', line: 'Business Automation & Integration', ink: '#eef3f5' },
  { id: 'capital', scrim: '#04170f', name: 'Connected Capital', line: 'Funding Access & Financial Solutions', dark: true, ink: '#e6f2ea' },
  { id: 'ventures', dark: true, scrim: '#24140d', name: 'Connected Ventures', line: 'Business Building & Development', ink: '#fbeee0' },
  { id: 'conversions', scrim: '#3a070a', name: 'Connected Conversions', line: 'Customer Acquisition & Conversion', dark: true, ink: '#ffe9e4' },
  { id: 'knowledge', dark: true, scrim: '#06201d', name: 'Connected Knowledge', line: 'Personal Learning & Professional Growth', ink: '#f2ebd8' },
  { id: 'systems', scrim: '#050a4a', name: 'Connected Systems', line: 'Technology & Digital Innovation', dark: true, ink: '#e8ebff' },
  { id: 'identity', dark: true, scrim: '#2e1c02', name: 'Connected Identity', line: 'Brand Strategy & Communication', ink: '#fff3d6' },
  { id: 'potential', scrim: '#3a2370', name: 'Connected Potential', line: 'Organisational Learning & Capability Advancement', dark: true, ink: '#f6eeff' },
].map(w => ({ ...w, ...(AR && { name: ARABIC[w.id][0], line: ARABIC[w.id][1] }), href: w.line ? page(w.id) : SITE + '/about' }));
export const VISIT = AR ? 'زيارة الموقع' : 'Visit site', ABOUT = AR ? 'عن كونكتد جروب' : 'About the group';
// The group speaks a new line each time the loop comes back round to it.
export const LAPS = AR ? [
  { big: 'روابط ترتقي بك.', small: 'كل شيء يتصل، كل شيء يتطور!' },
  { big: 'كل شيء يتصل، كل شيء يتطور!', small: 'النمو الحقيقي يبدأ بالتواصل.' },
  { big: 'الرؤية', small: 'أن نصنع عالمًا أكثر ترابطًا يحقق فيه الأفراد والمؤسسات أعلى إمكاناتهم، ويرتقون بفرصهم، ويتطورون باستمرار.' },
  { big: 'الرسالة', small: 'أن نحوّل قوة التواصل إلى أثر حقيقي من خلال جمع الخبرات المتخصصة والحلول المبتكرة والتجارب المُحوِّلة.' },
] : [
  { big: 'Connections that elevate.', small: 'Everything connects, everything evolves!' },
  { big: 'Everything connects, everything evolves!', small: 'Meaningful growth begins with connection.' },
  { big: 'Vision', small: 'To shape a more connected world where individuals and organisations realise their highest potential, elevate their possibilities, and continuously evolve.' },
  { big: 'Mission', small: 'To turn the power of connection into meaningful impact by bringing together specialised expertise, innovative solutions, and transformative experiences.' },
];
