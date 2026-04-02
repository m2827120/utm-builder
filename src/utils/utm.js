const TOKEN_REGEX = /(\{\{.*?\}\}|\{.*?\}|__.*?__)/g;

export function formatSnakeCasePreservingTokens(str) {
  if (!str) return '';
  TOKEN_REGEX.lastIndex = 0;
  const parts = str.split(TOKEN_REGEX);
  return parts
    .map((part) => {
      TOKEN_REGEX.lastIndex = 0;
      if (TOKEN_REGEX.test(part)) {
        TOKEN_REGEX.lastIndex = 0;
        return part;
      }
      return part
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_\-\.]/g, '')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
    })
    .join('')
    .replace(/_+/g, '_');
}

export function decodeSpecialTokens(str) {
  return str.replace(/%7B/g, '{').replace(/%7D/g, '}');
}

export function buildUrl(baseUrl, utmParams, customParams) {
  const base = (baseUrl || '').trim() || 'https://domain.com/';
  try {
    const url = new URL(base.startsWith('http') ? base : `https://${base}`);
    Object.entries(utmParams).forEach(([param, value]) => {
      if (value && value.trim()) url.searchParams.set(param, value.trim());
      else url.searchParams.delete(param);
    });
    customParams.forEach(({ key, value }) => {
      if (key && value) url.searchParams.set(key, value);
    });
    return decodeSpecialTokens(url.toString());
  } catch {
    const qs = [];
    Object.entries(utmParams).forEach(([param, value]) => {
      if (value && value.trim()) qs.push(`${param}=${value.trim()}`);
    });
    customParams.forEach(({ key, value }) => {
      if (key && value) qs.push(`${key}=${value}`);
    });
    const separator = base.includes('?') ? '&' : qs.length > 0 ? '?' : '';
    return `${base}${separator}${qs.join('&')}`;
  }
}

export function parseUrlToForm(urlStr) {
  let urlObj;
  if (urlStr.startsWith('http')) {
    urlObj = new URL(urlStr);
  } else {
    urlObj = new URL(`http://fake.com/${urlStr}`);
  }
  const baseUrl = `${urlObj.protocol}//${urlObj.host}${urlObj.pathname}`.replace('http://fake.com/', '');
  const utmParams = { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '' };
  const customParams = [];
  for (const [key, value] of urlObj.searchParams.entries()) {
    if (key in utmParams) utmParams[key] = value;
    else customParams.push({ id: `cp_${Date.now()}_${Math.random()}`, key, value });
  }
  return { baseUrl: baseUrl === '' ? '' : baseUrl, utmParams, customParams };
}

export function exportToCsv(history) {
  if (history.length === 0) return null;
  let csv = 'Date,Client,URL,Stats,Password\n';
  history.forEach((item) => {
    csv += `"${item.date}","${item.client}","${item.url}","${item.statsUrl || ''}","${item.statsPass || ''}"\n`;
  });
  return csv;
}

export function escapeHTML(str) {
  const p = document.createElement('p');
  p.appendChild(document.createTextNode(String(str)));
  return p.innerHTML;
}
