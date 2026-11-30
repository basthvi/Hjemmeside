(() => {
  'use strict';

  const STORAGE_KEY = 'morgenbrief.portfolio.v1';
  const INSTRUMENTS = [
    { symbol: 'NVDA', name: 'NVIDIA', category: 'teknologi', initials: 'N', currency: 'USD' },
    { symbol: 'MSFT', name: 'Microsoft', category: 'teknologi', initials: 'M', currency: 'USD' },
    { symbol: 'AAPL', name: 'Apple', category: 'teknologi', initials: 'A', currency: 'USD' },
    { symbol: 'NOVO-B.CO', name: 'Novo Nordisk', category: 'danmark', initials: 'N', currency: 'DKK' },
    { symbol: 'DANSKE.CO', name: 'Danske Bank', category: 'danmark', initials: 'D', currency: 'DKK' },
    { symbol: 'DKIGI.CO', name: 'Danske Invest Global Indeks, klasse DKK d', category: 'danmark', initials: 'DI', currency: 'DKK', isin: 'DK0010263052' }
  ];

  const NEWS_FEEDS = [
    { name: 'DR', url: 'https://www.dr.dk/nyheder/service/feeds/allenyheder' },
    { name: 'TV 2', url: 'https://feeds.services.tv2.dk/api/feeds/nyheder/rss' },
    { name: 'Finans', url: 'https://feeds.jp.dk/finans/frontpage/' }
  ];
  let NEWS = [];

  const state = { marketFilter: 'teknologi', newsFilter: 'alle', quotes: new Map(), quoteErrors: new Map(), portfolio: loadPortfolio(), dialog: null, activeHolding: null, editingPurchaseId: null, historical: null, manualMode: false, quoteLoadId: 0, searchLoadId: 0 };
  const $ = (selector) => document.querySelector(selector);
  const newsList = $('#news-list');
  const newsStatus = $('#news-status');
  const marketList = $('#market-list');
  const quoteStatus = $('#quote-status');
  const portfolioList = $('#portfolio-list');
  const searchResults = $('#search-results');
  const searchStatus = $('#search-status');
  const purchaseDialog = $('#purchase-dialog');
  const purchaseForm = $('#purchase-form');

  function loadPortfolio() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const value = JSON.parse(raw);
      if (!Array.isArray(value)) return [];
      return value.filter((item) => item && typeof item.symbol === 'string' && typeof item.name === 'string' && Array.isArray(item.purchases))
        .map((item) => ({ ...item, symbol: item.symbol.toUpperCase(), purchases: item.purchases.filter((buy) => buy && typeof buy.id === 'string' && validDate(buy.date) && Number.isFinite(buy.quantity) && buy.quantity > 0) }));
    } catch (error) {
      console.warn('Porteføljen kunne ikke læses fra browserens lokale lager.', error);
      return [];
    }
  }

  function savePortfolio() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.portfolio));
      return true;
    } catch (error) {
      announce('Porteføljen kunne ikke gemmes lokalt i denne browser.');
      return false;
    }
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function formatMoney(value, currency) {
    if (!Number.isFinite(value) || !currency) return '—';
    try {
      return new Intl.NumberFormat('da-DK', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
    } catch {
      return `${new Intl.NumberFormat('da-DK', { maximumFractionDigits: 2 }).format(value)} ${currency}`;
    }
  }

  function formatNumber(value, digits = 3) {
    return new Intl.NumberFormat('da-DK', { maximumFractionDigits: digits }).format(value);
  }

  function dateLabel(isoDate) {
    if (!validDate(isoDate)) return isoDate || '';
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)));
  }

  function announce(message) { $('#announcer').textContent = message; }

  function renderNews() {
    const items = state.newsFilter === 'alle' ? NEWS : NEWS.filter((item) => item.category === state.newsFilter);
    newsList.replaceChildren();
    items.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'news-card';
      const time = document.createElement('time'); time.className = 'news-time'; time.textContent = item.time; if (item.published) time.dateTime = item.published.toISOString();
      const content = document.createElement('div');
      const category = document.createElement('span'); category.className = 'news-category';
      const dot = document.createElement('span'); dot.className = 'category-dot'; dot.setAttribute('aria-hidden', 'true');
      category.append(dot, document.createTextNode(item.category));
      const title = document.createElement('h3'); title.textContent = item.title;
      const summary = document.createElement('p'); summary.textContent = item.summary;
      const source = document.createElement('a'); source.className = 'news-read'; source.href = item.url; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = `Læs mere hos ${item.source} ↗`;
      content.append(category, title, summary, source); article.append(time, content); newsList.append(article);
    });
    if (!items.length) {
      const empty = document.createElement('p'); empty.className = 'market-empty';
      empty.textContent = NEWS.length ? 'Ingen aktuelle overskrifter i denne kategori.' : 'Der er ingen aktuelle overskrifter at vise lige nu.';
      newsList.append(empty);
    }
  }

  function classifyNews(title, summary, source) {
    const text = `${title} ${summary} ${source}`.toLocaleLowerCase('da-DK');
    if (['ai', 'kunstig intelligens', 'software', 'teknolog', 'tech', 'chip', 'digital', 'it-branche', 'semiconductor'].some((word) => text.includes(word))) return 'teknik';
    if (['ledelse', 'direktør', 'topchef', 'bestyrelse', 'ceo', 'chef', 'virksomhedsled', 'erhvervsleder'].some((word) => text.includes(word))) return 'ledelse';
    if (['økonomi', 'økonomisk', 'rente', 'inflation', 'aktie', 'aktiemarked', 'børs', 'finans', 'investering', 'krone', 'regnskab', 'skat', 'bank', 'fond', 'vækst', 'marked'].some((word) => text.includes(word))) return 'økonomi';
    return 'samfund';
  }

  function parseRss(xml, sourceName) {
    const documentNode = new DOMParser().parseFromString(xml, 'application/xml');
    if (documentNode.querySelector('parsererror')) throw new Error(`${sourceName} sendte et ugyldigt RSS-feed.`);
    const entries = [...documentNode.querySelectorAll('item, entry')];
    return entries.map((entry) => {
      const read = (selector) => entry.querySelector(selector)?.textContent?.trim() || '';
      const title = read('title');
      const linkNode = entry.querySelector('link');
      const rawUrl = linkNode?.getAttribute('href') || linkNode?.textContent?.trim() || read('guid');
      let url;
      try { const parsed = new URL(rawUrl); if (parsed.protocol === 'https:' || parsed.protocol === 'http:') url = parsed.href; } catch { return null; }
      const rawDate = read('pubDate') || read('published') || read('updated');
      const parsedDate = rawDate ? new Date(rawDate) : new Date();
      const published = Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
      const summaryText = read('description') || read('summary') || read('content');
      const summary = summaryText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
      if (!title || !url) return null;
      return { title, url, source: sourceName, summary, published, category: classifyNews(title, summary, sourceName), time: published ? new Intl.DateTimeFormat('da-DK', { hour: '2-digit', minute: '2-digit' }).format(published) : '—' };
    }).filter(Boolean);
  }

  async function fetchNewsFeed(feed) {
    const target = `https://corsproxy.io/?url=${encodeURIComponent(feed.url)}`;
    const response = await fetch(target, { signal: AbortSignal.timeout(14000), headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' } });
    if (!response.ok) throw new Error(`${feed.name} svarede med HTTP ${response.status}.`);
    return parseRss(await response.text(), feed.name);
  }

  async function refreshNews() {
    newsStatus.className = 'editorial-note'; newsStatus.textContent = 'Henter aktuelle overskrifter …';
    const results = await Promise.allSettled(NEWS_FEEDS.map(fetchNewsFeed));
    const feeds = results.filter((result) => result.status === 'fulfilled').flatMap((result) => result.value);
    const failures = results.filter((result) => result.status === 'rejected').length;
    const cutoff = Date.now() - 36 * 60 * 60 * 1000;
    NEWS = feeds.filter((item) => !item.published || item.published.getTime() >= cutoff)
      .sort((a, b) => (b.published?.getTime() || 0) - (a.published?.getTime() || 0))
      .filter((item, index, items) => items.findIndex((other) => other.title.toLocaleLowerCase('da-DK') === item.title.toLocaleLowerCase('da-DK')) === index)
      .slice(0, 8);
    renderNews();
    if (results.every((result) => result.status === 'rejected')) {
      newsStatus.className = 'editorial-note is-error'; newsStatus.textContent = 'Nyhedsfeedene kunne ikke hentes. Prøv at genindlæse siden senere.';
    } else if (!NEWS.length) {
      newsStatus.className = 'editorial-note'; newsStatus.textContent = 'Feedene svarer, men der er ingen overskrifter fra de seneste 36 timer.';
    } else if (failures) {
      newsStatus.className = 'editorial-note'; newsStatus.textContent = `${NEWS.length} aktuelle overskrifter hentet. En eller flere kilder svarer ikke.`;
    } else {
      newsStatus.className = 'editorial-note'; newsStatus.textContent = `${NEWS.length} overskrifter fra de seneste 36 timer · Opdateret ${new Intl.DateTimeFormat('da-DK', { hour: '2-digit', minute: '2-digit' }).format(new Date())}.`;
    }
  }

  function setActiveFilter(selector, attribute, value) {
    document.querySelectorAll(selector).forEach((button) => {
      const active = button.getAttribute(attribute) === value;
      button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active));
    });
  }

  function selectedMarketInstruments() {
    return state.marketFilter === 'alle' ? INSTRUMENTS : INSTRUMENTS.filter((item) => item.category === state.marketFilter);
  }

  function renderMarket() {
    const instruments = selectedMarketInstruments();
    marketList.replaceChildren();
    if (!instruments.length) { marketList.textContent = 'Ingen instrumenter i denne visning.'; return; }
    instruments.forEach((instrument) => {
      const row = document.createElement('div'); row.className = 'market-row';
      const name = document.createElement('div'); name.className = 'instrument-name';
      const avatar = document.createElement('span'); avatar.className = 'instrument-avatar'; avatar.setAttribute('aria-hidden', 'true'); avatar.textContent = instrument.initials;
      const copy = document.createElement('div'); copy.className = 'instrument-copy';
      const strong = document.createElement('strong'); strong.textContent = instrument.name;
      const ticker = document.createElement('span'); ticker.textContent = instrument.isin ? `${instrument.symbol} · ISIN ${instrument.isin}` : instrument.symbol;
      copy.append(strong, ticker); name.append(avatar, copy);
      const value = document.createElement('div'); value.className = 'quote-value';
      const quote = state.quotes.get(instrument.symbol);
      const price = document.createElement('strong');
      const change = document.createElement('span');
      if (quote && Number.isFinite(quote.price)) {
        price.textContent = formatMoney(quote.price, quote.currency);
        if (Number.isFinite(quote.changePercent)) {
          const sign = quote.changePercent > 0 ? '+' : '';
          change.textContent = `${sign}${formatNumber(quote.changePercent, 2)}%`;
          change.className = quote.changePercent > 0 ? 'change-up' : quote.changePercent < 0 ? 'change-down' : 'change-neutral';
          change.title = `Dagsændring ${sign}${formatNumber(quote.changePercent, 2)} procent`;
        } else { change.textContent = 'Dagsændring ikke tilgængelig'; change.className = 'change-neutral'; }
      } else {
        price.textContent = state.quoteErrors.has(instrument.symbol) ? 'Kurs ikke tilgængelig' : 'Henter kurs …';
        change.textContent = state.quoteErrors.has(instrument.symbol) ? 'Feedfejl' : '—'; change.className = state.quoteErrors.has(instrument.symbol) ? 'change-down' : 'change-neutral';
        if (state.quoteErrors.has(instrument.symbol)) { price.title = state.quoteErrors.get(instrument.symbol); }
      }
      value.append(price, change); row.append(name, value); marketList.append(row);
    });
  }

  function renderPortfolio() {
    portfolioList.replaceChildren();
    $('#portfolio-empty').hidden = state.portfolio.length > 0;
    state.portfolio.forEach((holding) => {
      const card = document.createElement('section'); card.className = 'holding-card';
      const top = document.createElement('div'); top.className = 'holding-top';
      const name = document.createElement('div'); name.className = 'instrument-name';
      const avatar = document.createElement('span'); avatar.className = 'instrument-avatar'; avatar.setAttribute('aria-hidden', 'true'); avatar.textContent = holding.initials || holding.symbol.slice(0, 2);
      const copy = document.createElement('div'); copy.className = 'instrument-copy';
      const title = document.createElement('strong'); title.textContent = holding.name;
      const ticker = document.createElement('span'); ticker.textContent = holding.isin ? `${holding.symbol} · ${holding.isin}` : holding.symbol;
      copy.append(title, ticker); name.append(avatar, copy);
      const actions = document.createElement('div'); actions.className = 'holding-actions';
      const addButton = document.createElement('button'); addButton.className = 'text-button'; addButton.type = 'button'; addButton.textContent = '+ Køb'; addButton.addEventListener('click', () => openPurchase(holding.symbol));
      const removeButton = document.createElement('button'); removeButton.className = 'text-button danger'; removeButton.type = 'button'; removeButton.textContent = 'Fjern'; removeButton.setAttribute('aria-label', `Fjern ${holding.name} og alle registrerede køb`); removeButton.addEventListener('click', () => removeHolding(holding.symbol));
      actions.append(addButton, removeButton); top.append(name, actions); card.append(top);

      const quote = state.quotes.get(holding.symbol);
      const totalQuantity = holding.purchases.reduce((sum, buy) => sum + buy.quantity, 0);
      const boughtAmount = holding.purchases.reduce((sum, buy) => Number.isFinite(buy.price) ? sum + buy.quantity * buy.price : sum, 0);
      const valuation = document.createElement('div'); valuation.className = 'holding-value';
      if (quote && Number.isFinite(quote.price)) {
        valuation.append(document.createTextNode('Værdi nu '));
        const valueStrong = document.createElement('strong'); valueStrong.textContent = formatMoney(totalQuantity * quote.price, quote.currency); valuation.append(valueStrong);
      } else { valuation.textContent = state.quoteErrors.has(holding.symbol) ? 'Aktuel værdi ikke tilgængelig – kursfeed fejlede.' : 'Aktuel værdi hentes …'; }
      if (holding.purchases.length) {
        const invested = document.createElement('div'); invested.className = 'holding-value';
        const currency = quote?.currency || holding.currency;
        invested.textContent = `Registrerede køb: ${formatNumber(totalQuantity)} styk · Købsbeløb `;
        const investedStrong = document.createElement('strong'); investedStrong.textContent = currency && holding.purchases.every((buy) => Number.isFinite(buy.price)) ? formatMoney(boughtAmount, currency) : 'afventer kurs';
        invested.append(investedStrong); card.append(valuation, invested);
      } else card.append(valuation);

      const purchaseList = document.createElement('div'); purchaseList.className = 'purchase-list';
      holding.purchases.forEach((buy) => {
        const item = document.createElement('div'); item.className = 'purchase-row';
        const details = document.createElement('div');
        const detailStrong = document.createElement('strong'); detailStrong.textContent = `${dateLabel(buy.date)} · ${formatNumber(buy.quantity)} styk`;
        const source = document.createElement('span'); source.textContent = Number.isFinite(buy.price) ? (buy.priceSource === 'manual' ? 'Manuelt indtastet kurs' : `Kurs fra ${dateLabel(buy.priceDate || buy.date)}`) : 'Historisk kurs mangler';
        details.append(detailStrong, source);
        const right = document.createElement('div'); right.className = 'purchase-amount';
        right.textContent = Number.isFinite(buy.price) && (quote?.currency || holding.currency) ? formatMoney(buy.price * buy.quantity, quote?.currency || holding.currency) : '—';
        const buyActions = document.createElement('div'); buyActions.className = 'purchase-actions';
        const edit = document.createElement('button'); edit.className = 'text-button'; edit.type = 'button'; edit.textContent = 'Ret'; edit.setAttribute('aria-label', `Ret køb af ${formatNumber(buy.quantity)} ${holding.symbol} fra ${dateLabel(buy.date)}`); edit.addEventListener('click', () => openPurchase(holding.symbol, buy.id));
        const remove = document.createElement('button'); remove.className = 'text-button danger'; remove.type = 'button'; remove.textContent = 'Fjern'; remove.setAttribute('aria-label', `Fjern køb af ${holding.symbol} fra ${dateLabel(buy.date)}`); remove.addEventListener('click', () => removePurchase(holding.symbol, buy.id));
        buyActions.append(edit, remove); right.append(buyActions); item.append(details, right); purchaseList.append(item);
      });
      const addBuy = document.createElement('button'); addBuy.className = 'add-buy'; addBuy.type = 'button'; addBuy.textContent = '+ Registrér køb'; addBuy.addEventListener('click', () => openPurchase(holding.symbol));
      card.append(purchaseList, addBuy); portfolioList.append(card);
    });
  }

  // Al ekstern markedsdata hentes her; skift endpoint/proxy ét sted, hvis datakilden udskiftes.
  async function yahooRequest(path, params = {}, signal) {
    const url = new URL(`https://query1.finance.yahoo.com/${path}`);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
    const proxy = `https://corsproxy.io/?url=${encodeURIComponent(url.toString())}`;
    const response = await fetch(proxy, { signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Kurskilden svarede med HTTP ${response.status}.`);
    const data = await response.json();
    if (!data || data.chart?.error) throw new Error(data?.chart?.error?.description || 'Kurskilden returnerede et ugyldigt svar.');
    return data;
  }

  async function fetchQuote(instrument) {
    const data = await yahooRequest(`v8/finance/chart/${encodeURIComponent(instrument.symbol)}`, { range: '5d', interval: '1d', includePrePost: 'false' }, AbortSignal.timeout(16000));
    const result = data.chart?.result?.[0];
    if (!result || !Array.isArray(result.timestamp)) throw new Error('Ingen kursdata modtaget.');
    const quote = result.indicators?.quote?.[0];
    if (!quote || !Array.isArray(quote.close)) throw new Error('Kurssvaret mangler lukkekurser.');
    const valid = result.timestamp.map((timestamp, index) => ({ timestamp, close: quote.close[index] })).filter((point) => Number.isFinite(point.close));
    if (!valid.length) throw new Error('Ingen gyldige lukkekurser modtaget.');
    const latest = valid.at(-1);
    const previousClose = Number.isFinite(result.meta?.chartPreviousClose) ? result.meta.chartPreviousClose : valid.length > 1 ? valid.at(-2).close : null;
    return { price: latest.close, currency: result.meta?.currency || '', changePercent: Number.isFinite(previousClose) && previousClose !== 0 ? (latest.close - previousClose) / previousClose * 100 : null, timestamp: latest.timestamp };
  }

  async function refreshQuotes() {
    const loadId = ++state.quoteLoadId;
    state.quoteErrors.clear();
    quoteStatus.className = 'quote-status'; quoteStatus.textContent = 'Henter seneste tilgængelige dagskurser …';
    renderMarket(); renderPortfolio();
    const instruments = [...INSTRUMENTS, ...state.portfolio.filter((holding) => !INSTRUMENTS.some((item) => item.symbol === holding.symbol)).map((holding) => ({ symbol: holding.symbol, name: holding.name }))];
    const results = await Promise.allSettled(instruments.map(async (instrument) => [instrument.symbol, await fetchQuote(instrument)]));
    if (loadId !== state.quoteLoadId) return;
    let failures = 0;
    results.forEach((result, index) => {
      const symbol = instruments[index].symbol;
      if (result.status === 'fulfilled') state.quotes.set(result.value[0], result.value[1]);
      else { failures += 1; state.quotes.delete(symbol); state.quoteErrors.set(symbol, result.reason?.message || 'Ukendt fejl ved hentning af kursdata.'); }
    });
    renderMarket(); renderPortfolio();
    if (failures === instruments.length) { quoteStatus.className = 'quote-status is-error'; quoteStatus.textContent = 'Kursfeedet kunne ikke hentes. Prøv igen senere; ingen kurser vises.'; }
    else if (failures) { quoteStatus.className = 'quote-status is-error'; quoteStatus.textContent = `${failures} kurs${failures === 1 ? '' : 'er'} kunne ikke hentes. Tilgængelige kurser vises; prøv at opdatere.`; }
    else { quoteStatus.className = 'quote-status'; quoteStatus.textContent = `Kurser opdateret ${new Intl.DateTimeFormat('da-DK', { hour: '2-digit', minute: '2-digit' }).format(new Date())}. Lukkekurser kan være forsinkede.`; }
  }

  function showSearchResults(results) {
    searchResults.replaceChildren();
    if (!results.length) return;
    results.forEach((instrument) => {
      const row = document.createElement('div'); row.className = 'search-result';
      const details = document.createElement('div'); const title = document.createElement('strong'); title.textContent = `${instrument.name} (${instrument.symbol})`;
      const extra = document.createElement('span'); extra.textContent = [instrument.exchange, instrument.type, instrument.isin].filter(Boolean).join(' · ');
      details.append(title, extra);
      const button = document.createElement('button'); button.type = 'button'; button.className = 'add-instrument'; button.textContent = state.portfolio.some((item) => item.symbol === instrument.symbol) ? 'Tilføjet' : 'Tilføj'; button.disabled = state.portfolio.some((item) => item.symbol === instrument.symbol); button.addEventListener('click', () => addInstrument(instrument));
      row.append(details, button); searchResults.append(row);
    });
  }

  async function searchInstruments(query) {
    const loadId = ++state.searchLoadId;
    searchStatus.className = 'search-status'; searchStatus.textContent = 'Søger efter aktier og fonde …'; showSearchResults([]);
    try {
      const data = await yahooRequest('v1/finance/search', { q: query, quotesCount: 8, newsCount: 0, enableFuzzyQuery: 'true' }, AbortSignal.timeout(14000));
      if (loadId !== state.searchLoadId) return;
      const results = (Array.isArray(data.quotes) ? data.quotes : []).filter((item) => item.symbol && ['EQUITY', 'ETF', 'MUTUALFUND', 'INDEX'].includes(item.quoteType))
        .map((item) => ({ symbol: String(item.symbol).toUpperCase(), name: item.longname || item.shortname || item.symbol, exchange: item.exchange || '', currency: item.currency || (String(item.symbol).toUpperCase().endsWith('.CO') ? 'DKK' : ''), type: item.quoteType === 'MUTUALFUND' ? 'Fond' : item.quoteType === 'ETF' ? 'ETF' : item.quoteType === 'EQUITY' ? 'Aktie' : 'Indeks' }))
        .filter((item, index, array) => array.findIndex((other) => other.symbol === item.symbol) === index).slice(0, 6);
      if (results.length) { searchStatus.textContent = `${results.length} resultat${results.length === 1 ? '' : 'er'}.`; showSearchResults(results); }
      else { searchStatus.textContent = 'Ingen instrumenter fundet. Prøv et navn eller en Yahoo Finance-ticker.'; }
    } catch (error) {
      if (loadId !== state.searchLoadId) return;
      searchStatus.className = 'search-status is-error'; searchStatus.textContent = `Søgningen fejlede: ${error?.name === 'TimeoutError' ? 'forespørgslen tog for lang tid.' : error?.message || 'ukendt fejl.'}`;
      const cleanSymbol = query.trim().toUpperCase();
      if (/^[A-Z0-9.^=-]{1,18}(\.[A-Z]{1,3})?$/.test(cleanSymbol)) {
        const fallback = document.createElement('div'); fallback.className = 'search-result';
        const label = document.createElement('div'); const title = document.createElement('strong'); title.textContent = `Prøv ticker ${cleanSymbol}`; const note = document.createElement('span'); note.textContent = 'Søgefeedet er utilgængeligt'; label.append(title, note);
        const button = document.createElement('button'); button.type = 'button'; button.className = 'add-instrument'; button.textContent = 'Tilføj ticker'; button.addEventListener('click', () => addInstrument({ symbol: cleanSymbol, name: cleanSymbol, exchange: '', type: 'Aktie' })); fallback.append(label, button); searchResults.replaceChildren(fallback);
      }
    }
  }

  function addInstrument(item) {
    const symbol = item.symbol.toUpperCase();
    if (state.portfolio.some((holding) => holding.symbol === symbol)) { announce(`${item.name} er allerede i porteføljen.`); return; }
    const holding = { symbol, name: item.name, initials: item.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase(), currency: item.currency || (symbol.endsWith('.CO') ? 'DKK' : ''), purchases: [] };
    state.portfolio.push(holding); savePortfolio(); renderPortfolio();
    searchStatus.className = 'search-status'; searchStatus.textContent = `${item.name} er føjet til porteføljen.`; showSearchResults([]); $('#search-query').value = '';
    refreshQuotes(); announce(`${item.name} er føjet til porteføljen.`);
  }

  function openPurchase(symbol, purchaseId = null) {
    const holding = state.portfolio.find((item) => item.symbol === symbol);
    if (!holding) return;
    state.activeHolding = holding; state.editingPurchaseId = purchaseId; state.historical = null; state.manualMode = false;
    const purchase = purchaseId ? holding.purchases.find((item) => item.id === purchaseId) : null;
    $('#purchase-title').textContent = purchase ? 'Ret køb' : 'Registrér køb';
    $('#purchase-instrument').textContent = `${holding.name} · ${holding.symbol}`;
    const localToday = new Date();
    const localDate = `${localToday.getFullYear()}-${String(localToday.getMonth() + 1).padStart(2, '0')}-${String(localToday.getDate()).padStart(2, '0')}`;
    $('#purchase-date').max = localDate;
    $('#purchase-date').value = purchase?.date || localDate;
    $('#purchase-quantity').value = purchase?.quantity ?? '';
    $('#manual-price').value = '';
    $('#manual-currency-code').value = holding.currency || (symbol.endsWith('.CO') ? 'DKK' : '');
    $('#manual-currency').textContent = state.quotes.get(symbol)?.currency || holding.currency || '';
    $('#historical-status').className = 'historical-status';
    $('#manual-price-wrap').hidden = true;
    if (purchase && Number.isFinite(purchase.price)) {
      state.historical = { price: purchase.price, currency: state.quotes.get(symbol)?.currency || holding.currency || '', date: purchase.priceDate || purchase.date, source: purchase.priceSource || 'historical' };
      $('#historical-result').textContent = `${formatMoney(purchase.price, state.historical.currency)} · kurs fra ${dateLabel(state.historical.date)}${purchase.priceSource === 'manual' ? ' (manuel)' : ''}`;
    } else { $('#historical-result').textContent = 'Vælg dato og hent kurs.'; }
    updateEstimate();
    if (!purchaseDialog.open) purchaseDialog.showModal();
    $('#purchase-date').focus();
  }

  async function fetchHistorical() {
    const date = $('#purchase-date').value;
    if (!validDate(date)) { $('#historical-status').className = 'historical-status is-error'; $('#historical-status').textContent = 'Vælg en gyldig købsdato først.'; return; }
    const [year, month, day] = date.split('-').map(Number);
    const target = Date.UTC(year, month - 1, day);
    const start = Math.floor((target - 15 * 86400000) / 1000);
    const end = Math.floor((target + 86400000) / 1000);
    $('#historical-status').className = 'historical-status'; $('#historical-status').textContent = 'Henter historiske lukkekurser …';
    $('#fetch-historical').disabled = true; $('#fetch-historical').textContent = 'Henter …'; $('#manual-price-wrap').hidden = true;
    try {
      const data = await yahooRequest(`v8/finance/chart/${encodeURIComponent(state.activeHolding.symbol)}`, { period1: start, period2: end, interval: '1d', events: 'history' }, AbortSignal.timeout(16000));
      const result = data.chart?.result?.[0];
      const closes = result?.indicators?.quote?.[0]?.close;
      if (!result || !Array.isArray(result.timestamp) || !Array.isArray(closes)) throw new Error('Historiske lukkekurser mangler i svaret.');
      const points = result.timestamp.map((timestamp, index) => ({ date: new Date(timestamp * 1000).toISOString().slice(0, 10), price: closes[index] }))
        .filter((point) => point.date <= date && Number.isFinite(point.price)).sort((a, b) => b.date.localeCompare(a.date));
      if (!points.length) throw new Error('Der blev ikke fundet en lukkekurs på datoen eller de foregående handelsdage.');
      const point = points[0];
      state.historical = { price: point.price, currency: result.meta?.currency || state.activeHolding.currency || '', date: point.date, source: 'historical' };
      state.manualMode = false;
      $('#historical-result').textContent = `${formatMoney(point.price, state.historical.currency)} · kurs fra ${dateLabel(point.date)}`;
      $('#manual-currency').textContent = state.historical.currency;
      $('#historical-status').textContent = point.date === date ? 'Lukkekurs på købsdatoen.' : `Ingen kurs på ${dateLabel(date)}. Bruger seneste foregående handelsdag.`;
      updateEstimate();
    } catch (error) {
      state.historical = null; state.manualMode = true;
      $('#historical-result').textContent = 'Historisk kurs kunne ikke hentes.';
      $('#historical-status').className = 'historical-status is-error';
      $('#historical-status').textContent = `Kursen kunne ikke hentes: ${error?.name === 'TimeoutError' ? 'forespørgslen tog for lang tid.' : error?.message || 'ukendt fejl.'}`;
      $('#manual-currency').textContent = state.quotes.get(state.activeHolding.symbol)?.currency || state.activeHolding.currency || 'valuta vises, når kursfeedet virker';
      $('#manual-currency-code').value = state.quotes.get(state.activeHolding.symbol)?.currency || state.activeHolding.currency || '';
      $('#manual-price-wrap').hidden = false; $('#manual-price').focus(); updateEstimate();
    } finally {
      $('#fetch-historical').disabled = false; $('#fetch-historical').textContent = 'Hent kurs';
    }
  }

  function updateEstimate() {
    const quantity = Number($('#purchase-quantity').value);
    const manual = Number($('#manual-price').value);
    const price = state.manualMode ? manual : state.historical?.price;
    const currency = state.manualMode ? $('#manual-currency-code').value.trim().toUpperCase() : state.historical?.currency || state.activeHolding?.currency || state.quotes.get(state.activeHolding?.symbol)?.currency;
    const validQuantity = Number.isFinite(quantity) && quantity > 0;
    const validPrice = Number.isFinite(price) && price > 0;
    const validCurrency = /^[A-Z]{3}$/.test(currency || '');
    const button = $('#save-purchase'); button.disabled = !(validDate($('#purchase-date').value) && $('#purchase-date').value <= $('#purchase-date').max && validQuantity && validPrice && validCurrency);
    $('#purchase-estimate').textContent = validQuantity && validPrice && currency ? `Købsbeløb: ${formatMoney(quantity * price, currency)}${state.manualMode ? ' · manuel kurs' : ''}` : 'Købsbeløb beregnes, når dato, antal og kurs er gyldige.';
  }

  function savePurchase(event) {
    event.preventDefault();
    const date = $('#purchase-date').value;
    const quantity = Number($('#purchase-quantity').value);
    const price = state.manualMode ? Number($('#manual-price').value) : state.historical?.price;
    const currency = state.manualMode ? $('#manual-currency-code').value.trim().toUpperCase() : state.historical?.currency || state.activeHolding?.currency || state.quotes.get(state.activeHolding?.symbol)?.currency;
    if (!validDate(date) || date > $('#purchase-date').max || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price <= 0 || !/^[A-Z]{3}$/.test(currency || '')) { announce('Kontrollér købsdato, antal, kurs og handelsvaluta.'); return; }
    const holding = state.portfolio.find((item) => item.symbol === state.activeHolding?.symbol);
    if (!holding) return;
    const buy = { id: state.editingPurchaseId || (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`), date, quantity, price, priceDate: state.manualMode ? date : state.historical.date, priceSource: state.manualMode ? 'manual' : state.historical?.source || 'historical' };
    if (state.editingPurchaseId) holding.purchases = holding.purchases.map((item) => item.id === state.editingPurchaseId ? buy : item);
    else holding.purchases.push(buy);
    if (currency) holding.currency = currency;
    savePortfolio(); purchaseDialog.close(); renderPortfolio(); announce('Købet er gemt i denne browser.');
  }

  function removePurchase(symbol, purchaseId) {
    const holding = state.portfolio.find((item) => item.symbol === symbol);
    if (!holding) return;
    holding.purchases = holding.purchases.filter((item) => item.id !== purchaseId); savePortfolio(); renderPortfolio(); announce('Købet er fjernet.');
  }

  function removeHolding(symbol) {
    state.portfolio = state.portfolio.filter((item) => item.symbol !== symbol); savePortfolio(); renderPortfolio(); refreshQuotes(); announce(`${symbol} er fjernet fra porteføljen.`);
  }

  function bindEvents() {
    document.querySelectorAll('[data-news-filter]').forEach((button) => button.addEventListener('click', () => { state.newsFilter = button.dataset.newsFilter; setActiveFilter('[data-news-filter]', 'data-news-filter', state.newsFilter); renderNews(); }));
    document.querySelectorAll('[data-market-filter]').forEach((button) => button.addEventListener('click', () => { state.marketFilter = button.dataset.marketFilter; setActiveFilter('[data-market-filter]', 'data-market-filter', state.marketFilter); renderMarket(); }));
    $('#refresh-quotes').addEventListener('click', refreshQuotes);
    $('#instrument-search').addEventListener('submit', (event) => { event.preventDefault(); const query = $('#search-query').value.trim(); if (query) searchInstruments(query); });
    $('#fetch-historical').addEventListener('click', fetchHistorical);
    $('#purchase-date').addEventListener('change', () => {
      const existing = state.editingPurchaseId && state.activeHolding?.purchases.find((item) => item.id === state.editingPurchaseId);
      if (state.historical && $('#purchase-date').value !== existing?.date) { state.historical = null; state.manualMode = false; $('#historical-result').textContent = 'Vælg dato og hent kurs.'; $('#historical-status').textContent = ''; $('#manual-price-wrap').hidden = true; }
      updateEstimate();
    });
    $('#purchase-quantity').addEventListener('input', updateEstimate);
    $('#manual-price').addEventListener('input', updateEstimate);
    $('#manual-currency-code').addEventListener('input', updateEstimate);
    purchaseForm.addEventListener('submit', savePurchase);
    $('#close-dialog').addEventListener('click', () => purchaseDialog.close());
    $('#cancel-purchase').addEventListener('click', () => purchaseDialog.close());
    purchaseDialog.addEventListener('click', (event) => { if (event.target === purchaseDialog) purchaseDialog.close(); });
  }

  function init() {
    const now = new Date();
    $('#today-label').textContent = new Intl.DateTimeFormat('da-DK', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
    $('.news-heading .eyebrow').textContent = `${new Intl.DateTimeFormat('da-DK', { weekday: 'long' }).format(now).toUpperCase()} · DAGSBRIEFING`;
    renderNews(); renderMarket(); renderPortfolio(); bindEvents(); refreshQuotes(); refreshNews();
  }

  init();
})();
