/**
 * Сокращает URL через Share.kz используя цепочку CORS-прокси.
 * Первичный: allorigins.win/raw (работает с любого домена, бесплатно).
 * Запасной: corsproxy.io.
 */
export async function shortenWithShareKz(urlToShorten) {
  const apiUrl = `https://share.kz/api/v1/short_url?short_domain=share.kz&url=${encodeURIComponent(urlToShorten)}`;

  const proxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(apiUrl)}`,
    `https://corsproxy.io/?url=${encodeURIComponent(apiUrl)}`,
  ];

  for (const proxyUrl of proxies) {
    try {
      const response = await fetch(proxyUrl);
      const text = await response.text();
      // Если ответ не начинается с { — это HTML страница с предложением купить прокси
      if (!text.trim().startsWith('{')) continue;
      return JSON.parse(text);
    } catch {
      continue;
    }
  }

  throw new Error('All proxies failed');
}
