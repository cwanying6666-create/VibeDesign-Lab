async function fetchJSON(path, cache = 'no-cache') {
  const response = await fetch(path, { cache });
  if (!response.ok) throw new Error('Unable to load ' + path);
  return response.json();
}

function decodeSubmission(row) {
  const [id, title, url, score, date, commentCount, submitter, category, type] = row;
  const discussion = 'https://news.ycombinator.com/item?id=' + id;
  return {
    id, title, url: url || discussion, discussion, category, score: score ?? 0,
    title_zh: title, summary_zh: '', hn_date: date, comment_count: commentCount,
    hn_submitter: submitter, content_type: type, keywords: [],
  };
}

function withChineseContent(item, titles, summaries) {
  const title = titles[item.id];
  const summary = summaries.items?.[item.id];
  const title_zh = !item.title_zh || item.title_zh === item.title
    ? title || item.title_zh
    : item.title_zh;
  if (!summary || item.summary_zh?.trim()) return {...item, title_zh};
  return {...item, title_zh, summary_zh: summary, curated_date: summaries.curatedDate || item.curated_date};
}

export async function loadCatalog({includeArchive = true} = {}) {
  const [content, titles, summaries, batches] = await Promise.all([
    fetchJSON('content.json'),
    fetchJSON('archive/titles-zh.json').catch(() => ({})),
    fetchJSON('archive/summaries-zh.json').catch(() => ({})),
    includeArchive ? fetchJSON('archive/index.json') : [],
  ]);
  const editorial = content.map(item => withChineseContent(item, titles, summaries));
  if (!includeArchive) return {editorial, items:editorial};

  const shards = await Promise.all(batches.map(name => fetchJSON('archive/' + name, 'force-cache')));
  const archive = shards.flat().map(row => withChineseContent(decodeSubmission(row), titles, summaries));
  return { editorial, items: [...editorial, ...archive] };
}

export function initPagination(onChange) {
  const pageSize = 16;
  const controls = document.querySelector('#catalog-pages');
  const previous = controls.querySelector('[data-page="previous"]');
  const next = controls.querySelector('[data-page="next"]');
  const numbers = controls.querySelector('.page-numbers');
  let page = 0;
  let pageCount = 1;

  function selectPage(index) {
    if (index < 0 || index >= pageCount || index === page) return;
    page = index;
    onChange();
    numbers.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
  }

  function renderNumbers() {
    const candidates = pageCount <= 7
      ? Array.from({length:pageCount}, (_, i) => i)
      : [...new Set([0, pageCount - 1, page - 1, page, page + 1])]
          .filter(i => i >= 0 && i < pageCount).sort((a, b) => a - b);
    const nodes = [];
    for (const [i, index] of candidates.entries()) {
      if (i && index - candidates[i - 1] > 1) {
        const ellipsis = document.createElement('span');
        ellipsis.textContent = '…';
        ellipsis.setAttribute('aria-hidden', 'true');
        nodes.push(ellipsis);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(index + 1);
      button.dataset.index = index;
      button.setAttribute('aria-label', `第 ${index + 1} 页`);
      if (index === page) button.setAttribute('aria-current', 'page');
      nodes.push(button);
    }
    numbers.replaceChildren(...nodes);
  }

  previous.addEventListener('click', () => selectPage(page - 1));
  next.addEventListener('click', () => selectPage(page + 1));
  numbers.addEventListener('click', event => {
    const button = event.target.closest('button[data-index]');
    if (button) selectPage(Number(button.dataset.index));
  });

  return {
    reset() { page = 0; },
    slice(items) {
      pageCount = Math.max(1, Math.ceil(items.length / pageSize));
      page = Math.min(page, pageCount - 1);
      controls.hidden = pageCount === 1;
      previous.disabled = page === 0;
      next.disabled = page >= pageCount - 1;
      renderNumbers();
      return items.slice(page * pageSize, (page + 1) * pageSize);
    },
  };
}
