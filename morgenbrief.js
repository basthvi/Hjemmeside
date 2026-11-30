(() => {
  'use strict';

  const categories = ['økonomi', 'ledelse', 'teknik', 'samfund'];
  const themeKey = 'morgenbrief.theme.v1';
  const themeToggle = document.querySelector('#theme-toggle');
  const themeIcon = document.querySelector('#theme-icon');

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
  const tabs = [...document.querySelectorAll('[role="tab"]')];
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

  updateClock();
  window.setInterval(updateClock, 30_000);
  renderWatchlist();
  loadNews();
})();
