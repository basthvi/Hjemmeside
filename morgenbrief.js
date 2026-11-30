(() => {
  'use strict';

  const categories = ['økonomi', 'ledelse', 'teknik', 'samfund'];
  const themeKey = 'morgenbrief.theme.v1';
  const themeToggle = document.querySelector('#theme-toggle');
  const themeIcon = document.querySelector('#theme-icon');
  const weatherSummary = document.querySelector('#weather-summary');
  const weatherArt = document.querySelector('#weather-art');
  const weatherTypes = ['is-clear', 'is-partly-cloudy', 'is-overcast', 'is-foggy', 'is-drizzly', 'is-rainy', 'is-snowy', 'is-stormy', 'is-windy', 'is-night', 'is-unavailable'];
  const weatherCodes = {
    0: { label: 'Skyfrit', type: 'is-clear' },
    1: { label: 'Mest skyfrit', type: 'is-clear' },
    2: { label: 'Delvist skyet', type: 'is-partly-cloudy' },
    3: { label: 'Overskyet', type: 'is-overcast' },
    45: { label: 'Tåget', type: 'is-foggy' },
    48: { label: 'Tåget', type: 'is-foggy' },
    51: { label: 'Støvregn', type: 'is-drizzly' },
    53: { label: 'Støvregn', type: 'is-drizzly' },
    55: { label: 'Støvregn', type: 'is-drizzly' },
    56: { label: 'Isslag', type: 'is-drizzly' },
    57: { label: 'Isslag', type: 'is-drizzly' },
    61: { label: 'Regn', type: 'is-rainy' },
    63: { label: 'Regn', type: 'is-rainy' },
    65: { label: 'Kraftig regn', type: 'is-rainy' },
    66: { label: 'Isslag', type: 'is-rainy' },
    67: { label: 'Isslag', type: 'is-rainy' },
    71: { label: 'Sne', type: 'is-snowy' },
    73: { label: 'Sne', type: 'is-snowy' },
    75: { label: 'Kraftig sne', type: 'is-snowy' },
    77: { label: 'Snefnug', type: 'is-snowy' },
    80: { label: 'Regnbyger', type: 'is-rainy' },
    81: { label: 'Regnbyger', type: 'is-rainy' },
    82: { label: 'Kraftige regnbyger', type: 'is-rainy' },
    85: { label: 'Snebyger', type: 'is-snowy' },
    86: { label: 'Kraftige snebyger', type: 'is-snowy' },
    95: { label: 'Torden', type: 'is-stormy' },
    96: { label: 'Torden og hagl', type: 'is-stormy' },
    97: { label: 'Kraftig torden', type: 'is-stormy' },
    99: { label: 'Torden og hagl', type: 'is-stormy' }
  };

  function applyTheme(isDark, save = false) {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    const nextLabel = isDark ? 'Skift til lyst tema' : 'Skift til mørkt tema';
    themeToggle.setAttribute('aria-label', nextLabel);
    themeToggle.title = nextLabel;
    themeIcon.textContent = isDark ? '☼' : '☾';
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#17211b' : '#f5f3ec';
    if (save) {
      try { localStorage.setItem(themeKey, isDark ? 'dark' : 'light'); }
      catch (error) { console.warn('Temaindstillingen kunne ikke gemmes i denne browser.', error); }
    }
  }
  const stockThemes = [
    { company: 'Novo Nordisk', ticker: 'NOVO B', exchange: 'Nasdaq Copenhagen', terms: ['novo nordisk', 'wegovy', 'ozempic', 'semaglutid'], reason: 'Sundhed, lægemidler eller Novo Nordisks produkter omtales.' },
    { company: 'DSV', ticker: 'DSV', exchange: 'Nasdaq Copenhagen', terms: ['dsv', 'schengen', 'fragtmarked', 'spedition'], reason: 'Transport, logistik eller fragt kan være relevant for DSV.' },
    { company: 'A.P. Møller–Mærsk', ticker: 'MAERSK B', exchange: 'Nasdaq Copenhagen', terms: ['mærsk', 'maersk', 'containerfragt', 'containerrederi', 'suezkanalen', 'søfragt'], reason: 'Søtransport, containerfragt eller global handel omtales.' },
    { company: 'Vestas', ticker: 'VWS', exchange: 'Nasdaq Copenhagen', terms: ['vestas', 'vindmølle', 'vindenergi', 'vindkraft'], reason: 'Vindenergi eller vindmølleindustrien omtales.' },
    { company: 'Ørsted', ticker: 'ORSTED', exchange: 'Nasdaq Copenhagen', terms: ['ørsted', 'orsted', 'havvind', 'offshore vind', 'energiø'], reason: 'Havvind eller Ørsteds energiprojekter omtales.' },
    { company: 'Danske Bank', ticker: 'DANSKE', exchange: 'Nasdaq Copenhagen', terms: ['danske bank', 'boligrente', 'banksektor', 'bankernes', 'realkredit'], reason: 'Bankforretning, renter eller dansk realkredit omtales.' },
    { company: 'NVIDIA', ticker: 'NVDA', exchange: 'Nasdaq', terms: ['nvidia', 'gpu', 'grafikprocessor', 'ai-chip', 'ai-chip', 'datacenterchip'], reason: 'AI-chips, grafikprocessorer eller datacenterteknologi omtales.' }
  ];
  const watchlistKey = 'morgenbrief.watchlist.v1';
  const watchlistStocks = [
    { id: 'novo', company: 'Novo Nordisk', ticker: 'NOVO B', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:NOVO_B' },
    { id: 'dsv', company: 'DSV', ticker: 'DSV', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:DSV' },
    { id: 'maersk', company: 'A.P. Møller–Mærsk', ticker: 'MAERSK B', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:MAERSK_B' },
    { id: 'vestas', company: 'Vestas', ticker: 'VWS', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:VWS' },
    { id: 'orsted', company: 'Ørsted', ticker: 'ORSTED', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:ORSTED' },
    { id: 'danske', company: 'Danske Bank', ticker: 'DANSKE', exchange: 'Nasdaq Copenhagen', tvSymbol: 'OMXCOP:DANSKE' },
    { id: 'nvidia', company: 'NVIDIA', ticker: 'NVDA', exchange: 'Nasdaq', tvSymbol: 'NASDAQ:NVDA' }
  ];

  const list = document.querySelector('#news-list');
  const status = document.querySelector('#news-status');
  const panel = document.querySelector('#news-panel');
  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
  let stories = [];
  let activeCategory = categories[0];
  let watchlist = loadWatchlist();

  function updateClock() {
    const now = new Date();
    const localHour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', hour: '2-digit', hourCycle: 'h23' }).format(now));
    const greeting = localHour >= 5 && localHour < 12 ? 'Godmorgen.' : localHour >= 12 && localHour < 18 ? 'God dag.' : 'God aften.';
    document.querySelector('#greeting').textContent = greeting;
    const date = new Intl.DateTimeFormat('da-DK', { timeZone: 'Europe/Copenhagen', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    document.querySelector('#date-label').textContent = date.toLocaleUpperCase('da-DK');
    const time = new Intl.DateTimeFormat('da-DK', { timeZone: 'Europe/Copenhagen', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
    const clock = document.querySelector('#local-clock');
    clock.textContent = time;
    clock.dateTime = now.toISOString();
  }

  function describeWeather(weatherCode, windSpeed, cloudCover) {
    const weather = weatherCodes[weatherCode] || { label: 'Skiftende vejr', type: 'is-overcast' };
    const isWindy = windSpeed >= 30;
    let label = weather.label;
    if (isWindy && cloudCover >= 60) label = 'Blæsende og overskyet';
    else if (isWindy && (weather.type === 'is-partly-cloudy' || cloudCover >= 30)) label = 'Blæsende og delvist skyet';
    else if (isWindy && weather.type === 'is-rainy') label = 'Blæsende og regnfuldt';
    else if (isWindy && weather.type === 'is-snowy') label = 'Blæsende med sne';
    else if (isWindy) label = `Blæsende · ${label.toLocaleLowerCase('da-DK')}`;
    return { ...weather, label, isWindy };
  }

  async function loadWeather() {
    const params = new URLSearchParams({
      latitude: '55.6797',
      longitude: '11.0886',
      current: 'temperature_2m,weather_code,cloud_cover,wind_speed_10m,is_day',
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
      timezone: 'Europe/Copenhagen'
    });
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error(`Open-Meteo svarede med HTTP ${response.status}.`);
      const data = await response.json();
      const current = data.current;
      if (!current || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.weather_code)) {
        throw new Error('Vejrsvaret mangler aktuelle målinger.');
      }
      const weather = describeWeather(current.weather_code, Number(current.wind_speed_10m) || 0, Number(current.cloud_cover) || 0);
      const temperature = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 0 }).format(current.temperature_2m);
      const summary = `Kalundborg · ${weather.label} · ${temperature} °C`;
      weatherSummary.textContent = summary;
      weatherArt.classList.remove(...weatherTypes);
      weatherArt.classList.add(weather.type);
      if (weather.isWindy) weatherArt.classList.add('is-windy');
      if (Number(current.is_day) === 0) weatherArt.classList.add('is-night');
      weatherArt.setAttribute('aria-label', `Vejret i Kalundborg: ${weather.label}, ${temperature} grader`);
    } catch (error) {
      weatherSummary.textContent = 'Kalundborg · Vejrdata er midlertidigt utilgængelige';
      weatherArt.classList.remove(...weatherTypes);
      weatherArt.classList.add('is-unavailable');
      weatherArt.setAttribute('aria-label', 'Vejrdata for Kalundborg er midlertidigt utilgængelige');
      console.warn('Vejret i Kalundborg kunne ikke hentes.', error);
    }
  }

  function loadWatchlist() {
    try {
      const saved = JSON.parse(localStorage.getItem(watchlistKey) || 'null');
      if (Array.isArray(saved)) {
        return saved.filter((item) => item && typeof item.id === 'string' && typeof item.ticker === 'string' && typeof item.company === 'string');
      }
    } catch (error) {
      console.warn('Aktielisten kunne ikke læses fra browserens lokale lager.', error);
    }
    return watchlistStocks.slice();
  }

  function saveWatchlist() {
    try {
      localStorage.setItem(watchlistKey, JSON.stringify(watchlist));
      return true;
    } catch (error) {
      document.querySelector('#watchlist-status').textContent = 'Listen kunne ikke gemmes i denne browser.';
      return false;
    }
  }

  function tradingViewUrl(stock) {
    const symbol = stock.tvSymbol || stock.ticker;
    return `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}`;
  }

  function renderWatchlist() {
    const target = document.querySelector('#watchlist-list');
    target.replaceChildren();
    if (!watchlist.length) {
      const empty = document.createElement('li');
      empty.className = 'watchlist-empty';
      empty.textContent = 'Din liste er tom. Søg efter en aktie for at tilføje den.';
      target.append(empty);
      return;
    }
    watchlist.forEach((stock) => {
      const row = document.createElement('li');
      row.className = 'watchlist-row';
      const copy = document.createElement('div');
      copy.className = 'stock-row-copy';
      const name = document.createElement('strong');
      name.textContent = stock.company;
      const details = document.createElement('span');
      details.textContent = `${stock.ticker} · ${stock.exchange}`;
      const links = document.createElement('div');
      links.className = 'stock-row-links';
      const chart = document.createElement('a');
      chart.href = tradingViewUrl(stock);
      chart.target = '_blank';
      chart.rel = 'noopener noreferrer';
      chart.textContent = 'Åbn hos TradingView ↗';
      links.append(chart);
      copy.append(name, details, links);
      const remove = document.createElement('button');
      remove.className = 'stock-remove';
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Fjern ${stock.company} fra aktielisten`);
      remove.addEventListener('click', () => {
        watchlist = watchlist.filter((item) => item.id !== stock.id);
        saveWatchlist();
        renderWatchlist();
      });
      row.append(copy, remove);
      target.append(row);
    });
  }

  function renderWatchlistResults(query) {
    const results = document.querySelector('#watchlist-results');
    const resultStatus = document.querySelector('#watchlist-status');
    results.replaceChildren();
    const normalized = query.trim().toLocaleLowerCase('da-DK');
    if (!normalized) {
      resultStatus.textContent = '';
      const tradingviewLink = document.querySelector('#tradingview-search-link');
      tradingviewLink.href = 'https://www.tradingview.com/';
      tradingviewLink.textContent = 'Søg bredere på TradingView ↗';
      return;
    }
    const tradingviewLink = document.querySelector('#tradingview-search-link');
    tradingviewLink.href = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(query.trim())}`;
    tradingviewLink.textContent = `Søg “${query.trim()}” på TradingView ↗`;
    const allMatches = watchlistStocks.filter((stock) =>
      `${stock.company} ${stock.ticker} ${stock.exchange}`.toLocaleLowerCase('da-DK').includes(normalized)
    );
    const matches = allMatches.filter((stock) => !watchlist.some((item) => item.id === stock.id));
    allMatches.forEach((stock) => {
      const result = document.createElement('div');
      result.className = 'stock-result';
      const copy = document.createElement('div');
      copy.className = 'stock-result-copy';
      const name = document.createElement('strong');
      name.textContent = stock.company;
      const details = document.createElement('span');
      details.textContent = `${stock.ticker} · ${stock.exchange}`;
      copy.append(name, details);
      if (watchlist.some((item) => item.id === stock.id)) {
        const saved = document.createElement('span');
        saved.className = 'stock-row-copy';
        saved.textContent = 'På din liste';
        result.append(copy, saved);
      } else {
        const add = document.createElement('button');
        add.className = 'stock-add';
        add.type = 'button';
        add.textContent = 'Tilføj';
        add.addEventListener('click', () => {
          watchlist.push(stock);
          saveWatchlist();
          document.querySelector('#stock-query').value = '';
          results.replaceChildren();
          resultStatus.textContent = `${stock.company} er tilføjet.`;
          renderWatchlist();
        });
        result.append(copy, add);
      }
      results.append(result);
    });
    if (allMatches.length) {
      resultStatus.textContent = matches.length ? `${matches.length} forslag.` : 'Aktien er allerede på din liste.';
      return;
    }
    const trimmed = query.trim();
    if (/^[\p{L}\p{N} .:_-]{1,30}$/u.test(trimmed)) {
      const result = document.createElement('div');
      result.className = 'stock-result';
      const copy = document.createElement('div');
      copy.className = 'stock-result-copy';
      const name = document.createElement('strong');
      name.textContent = trimmed.toUpperCase();
      const details = document.createElement('span');
      details.textContent = 'Brugerdefineret ticker';
      copy.append(name, details);
      const add = document.createElement('button');
      add.className = 'stock-add';
      add.type = 'button';
      add.textContent = 'Tilføj';
      add.addEventListener('click', () => {
        const ticker = trimmed.toUpperCase();
        const custom = { id: `custom:${ticker}`, company: ticker, ticker, exchange: 'Tilføjet manuelt' };
        if (!watchlist.some((item) => item.id === custom.id)) watchlist.push(custom);
        saveWatchlist();
        document.querySelector('#stock-query').value = '';
        results.replaceChildren();
        resultStatus.textContent = `${ticker} er tilføjet. Find den præcise børs på TradingView.`;
        renderWatchlist();
      });
      result.append(copy, add);
      results.append(result);
      resultStatus.textContent = 'Intet kendt forslag. Du kan tilføje tickeren manuelt.';
      return;
    }
    resultStatus.textContent = 'Søg på navn eller ticker.';
  }

  function findStockLinks(story) {
    const text = `${story.title || ''} ${story.summary || ''}`.toLocaleLowerCase('da-DK');
    return stockThemes.filter((stock) => stock.terms.some((term) => text.includes(term))).slice(0, 3);
  }

  function createStockLink(stock) {
    const card = document.createElement('div');
    card.className = 'stock-link';
    const heading = document.createElement('div');
    heading.className = 'stock-head';
    const company = document.createElement('strong');
    company.textContent = stock.company;
    const ticker = document.createElement('span');
    ticker.className = 'stock-ticker';
    ticker.textContent = stock.ticker;
    const exchange = document.createElement('span');
    exchange.className = 'stock-exchange';
    exchange.textContent = stock.exchange;
    heading.append(company, ticker, exchange);
    const reason = document.createElement('p');
    reason.className = 'stock-reason';
    reason.textContent = stock.reason;
    card.append(heading, reason);
    return card;
  }

  function render() {
    const selected = stories.filter((story) => story.category === activeCategory).slice(0, 8);
    list.replaceChildren();
    if (!selected.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = stories.length ? 'Der er ingen overskrifter i denne kategori lige nu.' : 'Der er endnu ingen overskrifter at vise. Nyhedslisten opdateres automatisk, når RSS-kilderne er tilgængelige.';
      list.append(empty);
      return;
    }
    for (const story of selected) {
      const article = document.createElement('article');
      article.className = 'news-card';
      const meta = document.createElement('div');
      meta.className = 'news-meta';
      const source = document.createElement('span');
      source.className = 'news-source';
      source.textContent = story.source;
      const separator = document.createElement('span');
      separator.className = 'meta-separator';
      separator.setAttribute('aria-hidden', 'true');
      separator.textContent = '·';
      const date = document.createElement('time');
      date.textContent = formatDate(story.published_at);
      if (story.published_at) date.dateTime = story.published_at;
      meta.append(source, separator, date);
      const heading = document.createElement('h3');
      heading.className = 'news-title';
      const link = document.createElement('a');
      link.href = story.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = story.title;
      link.setAttribute('aria-label', `${story.title} (åbner hos ${story.source} i en ny fane)`);
      heading.append(link);
      article.append(meta, heading);
      const matches = findStockLinks(story);
      if (matches.length) {
        const stocks = document.createElement('div');
        stocks.className = 'stock-links';
        stocks.setAttribute('aria-label', 'Mulige aktiekoblinger');
        matches.forEach((stock) => stocks.append(createStockLink(stock)));
        article.append(stocks);
      }
      list.append(article);
    }
  }

  function renderNewsWatch() {
    const target = document.querySelector('#news-stock-watch');
    target.replaceChildren();
    const picks = [];
    const seenCompanies = new Set();
    for (const story of stories) {
      for (const stock of findStockLinks(story)) {
        if (seenCompanies.has(stock.company)) continue;
        seenCompanies.add(stock.company);
        picks.push({ stock, story });
        if (picks.length === 3) break;
      }
      if (picks.length === 3) break;
    }
    if (!picks.length) {
      const empty = document.createElement('p');
      empty.className = 'signal-empty';
      empty.textContent = stories.length
        ? 'Ingen tydelige aktietemaer i de nyeste overskrifter lige nu.'
        : 'Sammenhænge vises, når dagens overskrifter er indlæst.';
      target.append(empty);
      return;
    }
    picks.forEach(({ stock, story }) => {
      const card = document.createElement('article');
      card.className = 'news-stock-card';
      const heading = document.createElement('div');
      heading.className = 'signal-stock-head';
      const company = document.createElement('strong');
      company.textContent = stock.company;
      const ticker = document.createElement('span');
      ticker.className = 'signal-ticker';
      ticker.textContent = stock.ticker;
      const exchange = document.createElement('span');
      exchange.className = 'signal-exchange';
      exchange.textContent = stock.exchange;
      heading.append(company, ticker, exchange);
      const reason = document.createElement('p');
      reason.className = 'signal-reason';
      reason.textContent = stock.reason;
      const headline = document.createElement('a');
      headline.className = 'signal-story';
      headline.href = story.url;
      headline.target = '_blank';
      headline.rel = 'noopener noreferrer';
      headline.textContent = story.title;
      const meta = document.createElement('p');
      meta.className = 'signal-meta';
      meta.textContent = `${story.source} · ${formatDate(story.published_at)}`;
      card.append(heading, reason, headline, meta);
      target.append(card);
    });
  }

  function formatDate(value) {
    if (!value) return 'Dato ukendt';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Dato ukendt';
    return new Intl.DateTimeFormat('da-DK', { timeZone: 'Europe/Copenhagen', day: 'numeric', month: 'short' }).format(date);
  }

  function setActiveTab(tab, moveFocus = false) {
    activeCategory = tab.dataset.category;
    for (const item of tabs) {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    if (moveFocus) tab.focus();
    render();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setActiveTab(tab));
    tab.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(tab);
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      setActiveTab(tabs[next], true);
    });
  });

  applyTheme(document.documentElement.dataset.theme === 'dark');
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme !== 'dark', true);
  });

  document.querySelector('#watchlist-search').addEventListener('submit', (event) => {
    event.preventDefault();
    renderWatchlistResults(document.querySelector('#stock-query').value);
  });
  document.querySelector('#stock-query').addEventListener('input', (event) => {
    renderWatchlistResults(event.currentTarget.value);
  });

  async function loadNews() {
    try {
      const response = await fetch('./data/nyheder.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Nyhedsdata kunne ikke hentes.');
      const data = await response.json();
      stories = Array.isArray(data.items) ? data.items.filter((story) => story && categories.includes(story.category) && typeof story.title === 'string' && safeUrl(story.url)) : [];
      const failedSources = Array.isArray(data.source_errors) ? data.source_errors : [];
      const availableSources = Array.isArray(data.sources_ok) ? data.sources_ok : [];
      if (failedSources.length && availableSources.length) status.textContent = `Viser nyheder fra ${availableSources.join(', ')}. Nogle kilder kunne ikke hentes: ${failedSources.join(', ')}.`;
      else if (failedSources.length) status.textContent = `Nyhederne kunne ikke hentes fra ${failedSources.join(', ')}. Prøv igen senere.`;
      else status.textContent = stories.length ? `${stories.length} overskrifter fra dagens kilder.` : 'Ingen nye overskrifter endnu. Nyhedslisten opdateres automatisk.';
    } catch (error) {
      stories = [];
      status.textContent = 'Nyhederne kunne ikke indlæses lige nu. Prøv igen lidt senere.';
    }
    render();
    renderNewsWatch();
  }

  function safeUrl(value) {
    try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
  }






  const mysteries = [
    {
      topic: 'Flyvning',
      question: 'Et fly står på et rullebånd, der bevæger sig bagud, når hjulene drejer. Kan flyet stadig lette?',
      answer: 'Ja. Flyets motorer skubber det frem gennem luften. Rullebåndet får hjulene til at dreje hurtigere, men holder ikke flykroppen stille. Vingerne kan derfor stadig få fart gennem luften.',
      illustrationLabel: 'Et fly over et rullebånd med bevægelsespile.',
      illustration: `<svg viewBox="0 0 360 210" role="presentation" aria-hidden="true">
        <rect width="360" height="210" rx="8" fill="#f2f1e9"/>
        <circle cx="285" cy="48" r="20" fill="#d6b56e" opacity=".8"/>
        <path d="M22 150H338" stroke="#aab5a8" stroke-width="2"/>
        <path d="M48 157H310" stroke="#64836a" stroke-width="4" stroke-linecap="round"/>
        <path d="M75 169h28m18 0h28m18 0h28m18 0h28m18 0h28" stroke="#c9a35f" stroke-width="3" stroke-linecap="round"/>
        <path d="M132 100c26-3 61-4 93 0l32 5-32 6c-32 5-67 4-93 1l-44 17 10-22-10-21z" fill="#294b39"/>
        <path d="M181 99l-22-31 13-2 43 32m-31 10-27 29 14 2 38-31" fill="#64836a"/>
        <path d="M258 106h46" stroke="#c9a35f" stroke-width="3" stroke-linecap="round"/>
        <path d="m296 99 10 7-10 7" fill="none" stroke="#c9a35f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M156 188h-40m8-7-10 7 10 7m73-7h-40m8-7-10 7 10 7m73-7h-40m8-7-10 7 10 7" fill="none" stroke="#71877a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="28" y="199" fill="#718077" font-family="Arial,sans-serif" font-size="10">Rullebåndet bevæger sig bagud</text>
      </svg>`
    },
    {
      topic: 'Ingeniørkunst',
      question: 'En lineal stikker ud over bordkanten. Hvor bøjer den sig mest, hvis du trykker ned med samme kraft: tæt ved kanten eller helt ude på spidsen?',
      answer: 'Helt ude på spidsen. Kraften får en længere arm fra bordkanten, så drejemomentet bliver større, og linealen bøjer mere.',
      illustrationLabel: 'En lineal, der stikker ud over et bord, med en kraft pil ned på spidsen.',
      illustration: `<svg viewBox="0 0 360 210" role="presentation" aria-hidden="true">
        <rect width="360" height="210" rx="8" fill="#f2f1e9"/>
        <rect x="28" y="127" width="190" height="20" rx="3" fill="#64836a"/>
        <path d="M218 126h112" stroke="#c9a35f" stroke-width="14" stroke-linecap="round"/>
        <path d="M218 122v23m27-17v11m27-11v11m27-11v11m27-11v11" stroke="#f2f1e9" stroke-width="2"/>
        <path d="M218 154V184" stroke="#294b39" stroke-width="3" stroke-linecap="round"/>
        <path d="m210 176 8 10 8-10" fill="none" stroke="#294b39" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M28 147v29h190v-29" fill="#e1e6dc" stroke="#aeb8aa" stroke-width="2"/>
        <path d="M218 154c33 0 64 6 99 19" fill="none" stroke="#55725a" stroke-width="3" stroke-dasharray="5 5"/>
        <text x="36" y="113" fill="#718077" font-family="Arial,sans-serif" font-size="11">bord</text>
        <text x="276" y="198" fill="#718077" font-family="Arial,sans-serif" font-size="11">tryk her</text>
      </svg>`
    },
    {
      topic: 'Flyvning',
      question: 'Hvorfor har nogle fly små opadbøjede spidser på vingerne?',
      answer: 'De hjælper med at dæmpe de hvirvler, der dannes ved vingespidserne. Det kan mindske luftmodstanden en smule, så flyet bruger energien mere effektivt.',
      illustrationLabel: 'En flyvinge set ovenfra med små opadbøjede vingespidser og luftstrømme.',
      illustration: `<svg viewBox="0 0 360 210" role="presentation" aria-hidden="true">
        <rect width="360" height="210" rx="8" fill="#f2f1e9"/>
        <path d="M30 73c44-21 75-21 110 0m-110 64c44 21 75 21 110 0M220 73c35-21 66-21 110 0m-110 64c35 21 66 21 110 0" fill="none" stroke="#aab5a8" stroke-width="2" stroke-linecap="round"/>
        <path d="M54 82h58m-58 46h58m138-46h58m-58 46h58" fill="none" stroke="#c9a35f" stroke-width="2" stroke-linecap="round"/>
        <path d="M104 105h152" stroke="#294b39" stroke-width="2"/>
        <path d="M168 104 146 74l18-1 35 31-35 31-18-1z" fill="#64836a"/>
        <path d="M143 74 132 64l-7 12m95-2 11-10 7 12" fill="none" stroke="#294b39" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M44 52h53m-8-7 9 7-9 7m173-7h53m-8-7 9 7-9 7" fill="none" stroke="#71877a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="126" y="183" fill="#718077" font-family="Arial,sans-serif" font-size="11">vingespidser styrer luftstrømmen</text>
      </svg>`
    },
    {
      topic: 'Ingeniørkunst',
      question: 'En firkantet ramme af fire pinde kan skubbes skæv. Hvad kan du sætte ind, så den holder formen uden tykkere pinde?',
      answer: 'En diagonal pind. Den deler firkanten i to trekanter, og trekanter ændrer ikke form så let. Derfor bruges trekantede afstivninger i alt fra broer til tagkonstruktioner.',
      illustrationLabel: 'En firkantet ramme af pinde med en diagonal afstivning, der danner trekanter.',
      illustration: `<svg viewBox="0 0 360 210" role="presentation" aria-hidden="true">
        <rect width="360" height="210" rx="8" fill="#f2f1e9"/>
        <path d="M93 48h170v114H93z" fill="none" stroke="#aab5a8" stroke-width="7" stroke-linejoin="round"/>
        <path d="M93 162 263 48" stroke="#64836a" stroke-width="9" stroke-linecap="round"/>
        <circle cx="93" cy="48" r="8" fill="#d6b56e"/><circle cx="263" cy="48" r="8" fill="#d6b56e"/>
        <circle cx="93" cy="162" r="8" fill="#d6b56e"/><circle cx="263" cy="162" r="8" fill="#d6b56e"/>
        <path d="M112 181h130" stroke="#c9a35f" stroke-width="2" stroke-linecap="round"/>
        <text x="113" y="199" fill="#718077" font-family="Arial,sans-serif" font-size="11">diagonalen danner to trekanter</text>
      </svg>`
    }
  ];
  let mysteryIndex = 0;

  function renderMystery(index) {
    const mystery = mysteries[index];
    document.querySelector('#mystery-topic').textContent = mystery.topic;
    document.querySelector('#mystery-question').textContent = mystery.question;
    document.querySelector('#mystery-answer-text').textContent = mystery.answer;
    const illustration = document.querySelector('#mystery-illustration');
    illustration.setAttribute('aria-label', mystery.illustrationLabel);
    illustration.innerHTML = mystery.illustration;
    const answer = document.querySelector('#mystery-answer');
    answer.hidden = true;
    const answerButton = document.querySelector('#mystery-answer-button');
    answerButton.textContent = 'Vis svaret';
    answerButton.setAttribute('aria-expanded', 'false');
  }

  document.querySelector('#mystery-answer-button').addEventListener('click', () => {
    const answer = document.querySelector('#mystery-answer');
    const show = answer.hidden;
    answer.hidden = !show;
    document.querySelector('#mystery-answer-button').textContent = show ? 'Skjul svaret' : 'Vis svaret';
    document.querySelector('#mystery-answer-button').setAttribute('aria-expanded', String(show));
  });
  document.querySelector('#mystery-next').addEventListener('click', () => {
    mysteryIndex = (mysteryIndex + 1) % mysteries.length;
    renderMystery(mysteryIndex);
  });
  renderMystery(mysteryIndex);


  const viewTabs = [...document.querySelectorAll('.page-tabs [role="tab"]')];
  const viewPanels = [...document.querySelectorAll('.view-panel')];
  function activateView(tab, moveFocus = false) {
    const view = tab.dataset.view;
    viewTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    viewPanels.forEach((panel) => { panel.hidden = panel.id !== 'panel-' + view; });
    if (moveFocus) tab.focus();
  }
  viewTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateView(tab));
    tab.addEventListener('keydown', (event) => {
      const i = viewTabs.indexOf(tab);
      const next = event.key === 'ArrowRight' ? (i + 1) % viewTabs.length
        : event.key === 'ArrowLeft' ? (i - 1 + viewTabs.length) % viewTabs.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? viewTabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      activateView(viewTabs[next], true);
    });
  });
  document.querySelectorAll('[data-open-view]').forEach((button) => {
    button.addEventListener('click', () => {
      const tab = viewTabs.find((item) => item.dataset.view === button.dataset.openView);
      if (!tab) return;
      activateView(tab);
      tab.focus();
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  });

  const logbookKey = 'morgenbrief.logbook.v1';
  const logbookForm = document.querySelector('#logbook-form');
  const logbookList = document.querySelector('#logbook-list');
  const logbookStatus = document.querySelector('#logbook-status');
  function readLogbook() {
    try {
      const entries = JSON.parse(localStorage.getItem(logbookKey) || '[]');
      return Array.isArray(entries) ? entries.filter((entry) => entry && typeof entry.text === 'string' && typeof entry.createdAt === 'string') : [];
    } catch { return []; }
  }
  function saveLogbook(entries) {
    try { localStorage.setItem(logbookKey, JSON.stringify(entries)); return true; }
    catch { logbookStatus.textContent = 'Noten kunne ikke gemmes i browseren.'; return false; }
  }
  function renderLogbook() {
    const entries = readLogbook();
    logbookList.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('li');
      empty.className = 'logbook-empty';
      empty.textContent = 'Din logbog er tom. Gem en note, når du har lyst.';
      logbookList.append(empty);
      return;
    }
    entries.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'logbook-entry';
      const note = document.createElement('p');
      note.textContent = entry.text;
      const date = document.createElement('time');
      date.dateTime = entry.createdAt;
      date.textContent = new Intl.DateTimeFormat('da-DK', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(entry.createdAt));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'logbook-remove';
      remove.textContent = 'Slet';
      remove.setAttribute('aria-label', 'Slet note: ' + entry.text.slice(0, 60));
      remove.addEventListener('click', () => {
        const updated = readLogbook();
        updated.splice(index, 1);
        if (saveLogbook(updated)) { logbookStatus.textContent = 'Noten er slettet.'; renderLogbook(); }
      });
      item.append(note, date, remove);
      logbookList.append(item);
    });
  }
  logbookForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.querySelector('#logbook-note');
    const text = input.value.trim();
    if (!text) return;
    const entries = readLogbook();
    entries.unshift({ text, createdAt: new Date().toISOString() });
    if (saveLogbook(entries.slice(0, 100))) {
      input.value = '';
      logbookStatus.textContent = 'Noten er gemt på denne enhed.';
      renderLogbook();
    }
  });
  renderLogbook();

  function bindConverter(formId, inputId, outputId, factor, unit) {
    const form = document.querySelector(formId);
    const input = document.querySelector(inputId);
    const output = document.querySelector(outputId);
    form.addEventListener('submit', (event) => event.preventDefault());
    input.addEventListener('input', () => {
      const value = Number(input.value);
      output.textContent = input.value !== '' && Number.isFinite(value) && value >= 0
        ? (value * factor).toLocaleString('da-DK', { maximumFractionDigits: 2 }) + ' ' + unit
        : '— ' + unit;
    });
  }
  bindConverter('#speed-converter', '#speed-input', '#speed-output', 1 / 3.6, 'm/s');
  bindConverter('#power-converter', '#power-input', '#power-output', 1.35962, 'hk');

  const machines = [
    { name: 'Turbofanmotoren', fact: 'En stor blæser foran motoren flytter meget luft bagud. En del går gennem motorens kerne, mens resten bidrager direkte til fremdriften.', label: 'Forenklet turbofan med luftstrøm.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><circle cx="92" cy="100" r="44" fill="#d6b56e"/><circle cx="92" cy="100" r="31" fill="#64836a"/><circle cx="92" cy="100" r="8" fill="#f2f1e9"/><path d="M92 70v22m26-7-20 12m14 23-19-14m-1 35v-23m-27 8 20-12m-13-24 18 14" stroke="#f2f1e9" stroke-width="4" stroke-linecap="round"/><path d="M129 73h170l28 27-28 27H129z" fill="#41694e"/><path d="M151 86h146m-146 14h157m-157 14h146" stroke="#d7e1d3" stroke-width="3"/><path d="M28 52h49m-8-7 9 7-9 7m211 91h42m-8-7 9 7-9 7" fill="none" stroke="#c9a35f" stroke-width="2.5"/><text x="138" y="171" fill="#718077" font-family="Arial" font-size="11">luft ind → fremdrift</text></svg>' },
    { name: 'Firetaktsmotoren', fact: 'En stempelmotor gentager fire trin: indsugning, kompression, forbrænding og udstødning. Krumtapakslen omsætter stemplets bevægelse til rotation.', label: 'Stempel og krumtap i en motor.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><rect x="112" y="35" width="100" height="112" rx="8" fill="#e1e6dc" stroke="#64836a" stroke-width="5"/><rect x="122" y="86" width="80" height="19" rx="4" fill="#c9a35f"/><path d="M162 105v38l48 26" fill="none" stroke="#294b39" stroke-width="8" stroke-linecap="round"/><circle cx="214" cy="168" r="15" fill="#64836a"/><circle cx="214" cy="168" r="5" fill="#f2f1e9"/><path d="M162 67v13m-8-8 8 9 8-9m66-1h43m-8-7 9 7-9 7" fill="none" stroke="#c9a35f" stroke-width="3"/><text x="75" y="188" fill="#718077" font-family="Arial" font-size="11">bevægelse bliver til rotation</text></svg>' },
    { name: 'Regenerativ bremsning', fact: 'Når en elbil sænker farten, kan elmotoren arbejde som generator. Noget af bevægelsesenergien bliver til strøm, som sendes tilbage til batteriet.', label: 'Energi fra et hjul sendes til batteriet.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><circle cx="99" cy="105" r="39" fill="#41694e"/><circle cx="99" cy="105" r="16" fill="#d6b56e"/><path d="M99 77v18m18 10h-18m-1 1-13 13m-2-29 13 13m-13 1h18" stroke="#f2f1e9" stroke-width="4"/><rect x="240" y="67" width="62" height="76" rx="8" fill="#e1e6dc" stroke="#64836a" stroke-width="4"/><path d="M257 57v10m28-10v10M256 105h31m-16-16v32" stroke="#64836a" stroke-width="4"/><path d="M150 91c26-20 49-20 71 0m-9-10 10 11-14 3" fill="none" stroke="#c9a35f" stroke-width="3"/><text x="149" y="157" fill="#718077" font-family="Arial" font-size="11">bevægelse → elektricitet</text></svg>' }
  ];
  let machineIndex = new Date().getDate() % machines.length;
  function renderMachine() {
    const machine = machines[machineIndex];
    document.querySelector('#machine-name').textContent = machine.name;
    document.querySelector('#machine-fact').textContent = machine.fact;
    const art = document.querySelector('#machine-art');
    art.setAttribute('aria-label', machine.label);
    art.innerHTML = machine.art;
  }
  document.querySelector('#machine-next').addEventListener('click', () => { machineIndex = (machineIndex + 1) % machines.length; renderMachine(); });
  renderMachine();

  const techTopics = [
    { topic: 'Flyvning · Vingen og løftet', question: 'Hvordan hjælper en vinge et fly med at blive i luften?', answer: 'Vingens form og vinkel påvirker luften omkring den. Når vingen bevæger sig gennem luften, opstår en kraft opad. Den samlede luftstrøm omkring vingen er vigtig for løftet.', label: 'Vinge med luftstrøm og pil for løft.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><path d="M43 69c56-30 118-29 206-1m-206 63c56 30 118 29 206 1" fill="none" stroke="#aab5a8" stroke-width="3"/><path d="M73 80h83m-10-9 11 9-11 9m-73 26h83m-10-9 11 9-11 9" fill="none" stroke="#c9a35f" stroke-width="2.5"/><path d="M112 108c40-10 88-10 136 0-48 10-96 10-136 0z" fill="#41694e"/><path d="M227 104V53m-8 10 8-11 8 11" fill="none" stroke="#64836a" stroke-width="3"/><text x="240" y="62" fill="#718077" font-family="Arial" font-size="11">løft</text><text x="94" y="163" fill="#718077" font-family="Arial" font-size="11">luft omkring vingen</text></svg>' },
    { topic: 'Motorer · Jetmotoren', question: 'Hvad får en jetmotor til at skubbe et fly frem?', answer: 'Motoren suger luft ind og komprimerer den. Brændstof brænder i kernen, og varme gasser strømmer bagud. Reaktionen giver et skub fremad. En turbofan flytter også meget luft med blæseren foran.', label: 'Jetmotor med luft ind foran og ud bagtil.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><path d="M85 62h177l50 38-50 38H85z" fill="#41694e"/><circle cx="104" cy="100" r="37" fill="#d6b56e"/><circle cx="104" cy="100" r="25" fill="#64836a"/><path d="M104 79v42m-20-21h40m-34-15 28 30m0-30-28 30" stroke="#f2f1e9" stroke-width="3"/><path d="M30 100h34m235 0h39m-9-8 10 8-10 8" fill="none" stroke="#c9a35f" stroke-width="3"/><text x="102" y="170" fill="#718077" font-family="Arial" font-size="11">luft ind · motor · udstrømning</text></svg>' },
    { topic: 'Motorsport · DRS', question: 'Hvorfor åbner en Formel 1-bils bagvinge sig på en lige strækning?', answer: 'Når klappen åbner, bliver bagvingens vinkel mindre. Det mindsker luftmodstanden, så bilen kan skære lettere gennem luften på langsider. Samtidig får bilen mindre aerodynamisk greb, så effekten bruges kun i bestemte situationer på banen.', label: 'Bagvinge med åben klap og luftstrøm.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><path d="M38 80h96m-11-8 12 8-12 8M38 120h96m-11-8 12 8-12 8" fill="none" stroke="#c9a35f" stroke-width="2.5"/><path d="M151 127h145v-14h-97l-16-21h-22l-16 21h-16z" fill="#41694e"/><circle cx="183" cy="132" r="12" fill="#294b39"/><circle cx="273" cy="132" r="12" fill="#294b39"/><path d="M265 89h62m-10-8 11 8-11 8M272 89v24m0-24 36-8" fill="none" stroke="#64836a" stroke-width="4"/><text x="174" y="171" fill="#718077" font-family="Arial" font-size="11">mindre vinkel · mindre modstand</text></svg>' },
    { topic: 'Ingeniørkunst · Trekanter', question: 'Hvorfor gør en diagonal en firkantet ramme mere stabil?', answer: 'Diagonalen deler rammen i to trekanter. En trekant holder lettere formen, fordi dens sider låser vinklerne fast. Derfor bruges trekantede afstivninger i broer, kraner og tagkonstruktioner.', label: 'Firkantet ramme med diagonal afstivning.', art: '<svg viewBox="0 0 360 200" role="presentation" aria-hidden="true"><rect width="360" height="200" rx="8" fill="#f2f1e9"/><path d="M91 43h178v115H91z" fill="none" stroke="#aab5a8" stroke-width="8"/><path d="M92 157 268 44" stroke="#64836a" stroke-width="9" stroke-linecap="round"/><circle cx="92" cy="43" r="7" fill="#d6b56e"/><circle cx="269" cy="43" r="7" fill="#d6b56e"/><circle cx="92" cy="158" r="7" fill="#d6b56e"/><circle cx="269" cy="158" r="7" fill="#d6b56e"/><text x="100" y="184" fill="#718077" font-family="Arial" font-size="11">diagonalen danner to trekanter</text></svg>' }
  ];
  const dayNumber = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  let techIndex = dayNumber % techTopics.length;
  function renderDailyTech() {
    const topic = techTopics[techIndex];
    document.querySelector('#daily-tech-topic').textContent = topic.topic;
    document.querySelector('#daily-tech-question').textContent = topic.question;
    document.querySelector('#daily-tech-answer-text').textContent = topic.answer;
    const art = document.querySelector('#daily-tech-art');
    art.setAttribute('aria-label', topic.label);
    art.innerHTML = topic.art;
    const answer = document.querySelector('#daily-tech-answer');
    answer.hidden = true;
    const button = document.querySelector('#daily-tech-answer-button');
    button.setAttribute('aria-expanded', 'false');
    button.textContent = 'Vis forklaringen';
  }
  document.querySelector('#daily-tech-answer-button').addEventListener('click', () => {
    const answer = document.querySelector('#daily-tech-answer');
    const show = answer.hidden;
    answer.hidden = !show;
    const button = document.querySelector('#daily-tech-answer-button');
    button.setAttribute('aria-expanded', String(show));
    button.textContent = show ? 'Skjul forklaringen' : 'Vis forklaringen';
  });
  document.querySelector('#daily-tech-next').addEventListener('click', () => { techIndex = (techIndex + 1) % techTopics.length; renderDailyTech(); });
  renderDailyTech();


  updateClock();
  window.setInterval(updateClock, 30_000);
  renderWatchlist();
  loadWeather();
  window.setInterval(loadWeather, 15 * 60 * 1000);
  loadNews();
})();
