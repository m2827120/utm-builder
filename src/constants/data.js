export const DEFAULT_CLIENTS = [
  { id: 'spaced', name: 'SpacED', baseUrl: 'https://space-ed.ru/' },
  { id: 'bureau1969', name: 'Bureau1969', baseUrl: 'https://bureau1969.com/' },
  { id: 'generic', name: 'Generic / None', baseUrl: '' },
];

export const DEFAULT_PRESETS = [
  {
    id: 'meta_auto',
    name: 'Meta Auto',
    icon: 'facebook',
    data: {
      utm_source: '{{site_source_name}}',
      utm_medium: '{{placement}}',
      utm_campaign: '{{campaign.name}}',
      utm_content: '{{adset.name}}',
      utm_term: '{{ad.name}}',
    },
  },
  {
    id: 'google',
    name: 'Google Ads',
    icon: 'globe',
    data: {
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: '{campaignid}',
      utm_content: '{adgroupid}',
      utm_term: '{keyword}',
    },
  },
  {
    id: 'tiktok',
    name: 'TikTok Ads',
    icon: 'youtube',
    data: {
      utm_source: 'tiktok',
      utm_medium: 'cpc',
      utm_campaign: '__CAMPAIGN_NAME__',
      utm_content: '__AID_NAME__',
      utm_term: '__CID_NAME__',
    },
  },
  {
    id: 'custom',
    name: 'Clear All',
    icon: 'x',
    data: { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '' },
  },
];

export const DYNAMIC_TOKENS = [
  { token: '{{campaign.name}}', desc: 'Meta: Campaign' },
  { token: '{{adset.name}}', desc: 'Meta: AdSet' },
  { token: '{{ad.name}}', desc: 'Meta: Ad' },
  { token: '{{site_source_name}}', desc: 'Meta: Source' },
  { token: '{{placement}}', desc: 'Meta: Placement' },
  { token: '{campaignid}', desc: 'Google: Campaign ID' },
  { token: '{adgroupid}', desc: 'Google: AdGroup ID' },
  { token: '{keyword}', desc: 'Google: Keyword' },
  { token: '__CAMPAIGN_NAME__', desc: 'TikTok: Campaign' },
  { token: '__AID_NAME__', desc: 'TikTok: Ad Group' },
  { token: '__CID_NAME__', desc: 'TikTok: Ad Name' },
];

export const UTM_FIELDS = [
  { param: 'utm_source', label: 'Источник (source)', placeholder: 'meta_ads, google, etc', required: true },
  { param: 'utm_medium', label: 'Канал (medium)', placeholder: 'cpc, display, social', required: true },
  { param: 'utm_campaign', label: 'Кампания (campaign)', placeholder: 'spring_sale', required: true },
  { param: 'utm_content', label: 'Контент (content)', placeholder: 'hero_banner', required: false },
  { param: 'utm_term', label: 'Ключевое слово (term)', placeholder: 'shoes', required: false },
];
