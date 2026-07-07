
import { initializeBindings } from 'https://static.cloud.coveo.com/atomic/v3/index.esm.js';
import { buildFacet, buildResultList } from 'https://static.cloud.coveo.com/headless/v3/headless.esm.js';

class DropdownFacet extends HTMLElement {
  shadow;
  field;
  bindings;
  facetController;
  facetUnsubscribe = () => {};

  async connectedCallback() {
    try {
      this.shadow = this.attachShadow({ mode: 'open' });
      this.field = this.getAttribute('field');
      if (!this.field) {
        throw new Error('<dropdown-facet> is missing a "field" attribute');
      }

      this.bindings = await initializeBindings(this);

      this.facetController = buildFacet(this.bindings.engine, {
        options: { field: this.field, facetId: `dropdown-${this.field}` },
      });

      this.facetUnsubscribe = this.facetController.subscribe(() => this.render());
      this.render();
    } catch (error) {
      console.error('[dropdown-facet]', error);
    }
  }

  disconnectedCallback() {
    this.facetUnsubscribe();
  }

  render() {
    const { state } = this.facetController;

    if (!state.values.length) {
      this.shadow.innerHTML = `<style>${this.css()}</style><p class="empty">No values</p>`;
      return;
    }

    const options = state.values
      .map((value, index) => {
        const selected = value.state === 'selected' ? 'selected' : '';
        const label = this.extractLabel(value.value);
        return `<option value="${index}" ${selected}>
                  ${this.escape(label)} (${value.numberOfResults})
                </option>`;
      })
      .join('');

    this.shadow.innerHTML = `
      <style>${this.css()}</style>
      <select id="select">
        <option value="">All Categories</option>
        ${options}
      </select>
    `;

    this.shadow.getElementById('select').addEventListener('change', (e) => this.onChange(e));
  }

  onChange(event) {
    const chosenIndex = event.target.value;

    if (chosenIndex === '') {
      this.facetController.deselectAll();
      return;
    }

    const facetValue = this.facetController.state.values[Number(chosenIndex)];
    if (facetValue) {
      this.facetController.toggleSingleSelect(facetValue);
    }
  }

  escape(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  extractLabel(rawValue) {
    const div = document.createElement('div');
    div.innerHTML = rawValue;
    return (div.textContent || div.innerText || rawValue).trim();
  }

  css() {
    return `
      select {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #d6d9de;
        border-radius: 8px;
        font-size: 14px;
        background: #fff;
        color: #1c2733;
        cursor: pointer;
      }
      select:focus { outline: 2px solid #1656d6; outline-offset: 1px; }
      .empty { color: #8a94a3; font-size: 13px; }
    `;
  }
}

const ICONS = {
  travel: '🧳',
  poetry: '🖋️',
  fiction: '📘',
  mystery: '🔍',
  'historical fiction': '🏛️',
  classics: '📖',
  romance: '❤️',
  fantasy: '🐉',
  'science fiction': '🚀',
  horror: '👻',
  humor: '😂',
  music: '🎵',
  art: '🎨',
  business: '💼',
  history: '🏺',
  religion: '🙏',
  philosophy: '🧠',
  psychology: '🧩',
  'young adult': '🧑\u200d🎓',
  childrens: '🧸',
  biography: '👤',
  default: '📚',
};

class ImageFacet extends HTMLElement {
  shadow;
  field;
  bindings;
  facetController;
  facetUnsubscribe = () => {};

  async connectedCallback() {
    try {
      this.shadow = this.attachShadow({ mode: 'open' });
      this.field = this.getAttribute('field');
      if (!this.field) {
        throw new Error('<image-facet> is missing a "field" attribute');
      }

      this.bindings = await initializeBindings(this);
      
      this.facetController = buildFacet(this.bindings.engine, {
        options: { field: this.field, facetId: `image-${this.field}`, numberOfValues: 10 },
      });

      this.facetUnsubscribe = this.facetController.subscribe(() => this.render());
      this.render();
    } catch (error) {
      console.error('[image-facet]', error);
    }
  }

  disconnectedCallback() {
    this.facetUnsubscribe();
  }

  render() {
    const { state } = this.facetController;
    const hasSelection = state.values.some((v) => v.state === 'selected');

    const allCard = `
      <button class="cat-card ${!hasSelection ? 'active' : ''}" data-action="clear">
        <span class="cat-icon">📚</span>
        <span class="cat-label">All</span>
      </button>
    `;

    const cards = state.values
      .map((value, index) => {
        const label = this.extractLabel(value.value);
        const icon = ICONS[label.toLowerCase()] || ICONS.default;
        const active = value.state === 'selected' ? 'active' : '';
        return `
          <button class="cat-card ${active}" data-index="${index}">
            <span class="cat-icon">${icon}</span>
            <span class="cat-label">${this.escape(label)}</span>
          </button>
        `;
      })
      .join('');

    this.shadow.innerHTML = `
      <style>${this.css()}</style>
      <div class="cat-row">${allCard}${cards}</div>
    `;

    this.shadow.querySelectorAll('.cat-card').forEach((btn) => {
      btn.addEventListener('click', () => this.onClick(btn));
    });
  }

  onClick(btn) {
    if (btn.dataset.action === 'clear') {
      this.facetController.deselectAll();
      return;
    }
    const facetValue = this.facetController.state.values[Number(btn.dataset.index)];
    if (facetValue) {
      this.facetController.toggleSingleSelect(facetValue);
    }
  }

  escape(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
  extractLabel(rawValue) {
    const div = document.createElement('div');
    div.innerHTML = rawValue;
    return (div.textContent || div.innerText || rawValue).trim();
  }

  css() {
    return `
      .cat-row {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        padding: 20px 24px;
      }
      .cat-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 96px;
        height: 88px;
        border: 2px solid transparent;
        border-radius: 10px;
        background: #f3f5f8;
        cursor: pointer;
        font-family: inherit;
        transition: box-shadow .15s ease, border-color .15s ease, background .15s ease;
      }
      .cat-card:hover { background: #eaf0fd; }
      .cat-card.active {
        background: #eaf1ff;
        border-color: #1656d6;
        box-shadow: 0 1px 4px rgba(22,86,214,.25);
      }
      .cat-icon { font-size: 26px; line-height: 1; }
      .cat-label { font-size: 13px; color: #1c2733; font-weight: 500; }
    `;
  }
}

customElements.define('dropdown-facet', DropdownFacet);
customElements.define('image-facet', ImageFacet);

const RESULT_FIELDS = [
  'pagetitle', 'booksnames', 'imageurl', 'imgurl',
  'priceinctax', 'desc', 'category', 'rating',
];

class CustomResultList extends HTMLElement {
  shadow;
  bindings;
  resultListController;
  unsubscribe = () => {};

  async connectedCallback() {
    try {
      this.shadow = this.attachShadow({ mode: 'open' });
      this.bindings = await initializeBindings(this);

      this.resultListController = buildResultList(this.bindings.engine, {
        options: { fieldsToInclude: RESULT_FIELDS },
      });

      this.unsubscribe = this.resultListController.subscribe(() => this.render());
      this.render();
    } catch (error) {
      console.error('[custom-result-list]', error);
    }
  }

  disconnectedCallback() {
    this.unsubscribe();
  }

  render() {
    const { state } = this.resultListController;

    if (!state.results.length) {
      this.shadow.innerHTML = `<style>${this.css()}</style><p class="empty">No results found.</p>`;
      return;
    }

    const cards = state.results.map((result) => this.renderCard(result)).join('');

    this.shadow.innerHTML = `
      <style>${this.css()}</style>
      <div class="results-grid">${cards}</div>
      ${state.moreResultsAvailable ? '<button id="loadMore" class="load-more">Load more results</button>' : ''}
    `;

    const loadMoreBtn = this.shadow.getElementById('loadMore');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => this.resultListController.fetchMoreResults());
    }
  }

  renderCard(result) {
    const raw = result.raw || {};

let imageUrl = raw.imageurl || raw.imgurl || raw.bookimage || '';
console.log(result.raw);
if (imageUrl && !imageUrl.startsWith('http')) {
  imageUrl =
    'https://books.toscrape.com/' +
    imageUrl.replace('../../', '');
}
    const rawTitle = raw.pagetitle || raw.booksnames || result.title || '';
    const title = this.extractLabel(rawTitle);
    const price = raw.priceinctax;
    const rating = Number(raw.rating) || 0;

    return `
      <a class="book-card" href="${this.escapeAttr(result.clickUri)}" target="_blank" rel="noopener">
        <div class="book-cover">
          ${
            imageUrl
              ? `<img src="${this.escapeAttr(imageUrl)}" alt="${this.escapeAttr(title)}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=&quot;no-image&quot;>No image</div>'">`
              : '<div class="no-image">No image</div>'
          }
        </div>
        <div class="book-meta">
          ${
            raw.rating
              ? `<div class="stars">${'★'.repeat(rating)}${'☆'.repeat(Math.max(0, 5 - rating))}</div>`
              : ''
          }
          <span class="book-title">${this.escape(title)}</span>
          ${price ? `<div class="book-price">${this.escape(String(price))}</div>` : ''}
        </div>
      </a>
    `;
  }

  escape(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  escapeAttr(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  
  extractLabel(rawValue) {
    const div = document.createElement('div');
    div.innerHTML = rawValue;
    return (div.textContent || div.innerText || rawValue).trim();
  }

  css() {
    return `
      .results-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 16px;
      }
      .book-card {
        display: block;
        background: #fff;
        border: 1px solid #e4e7ec;
        border-radius: 10px;
        overflow: hidden;
        cursor: pointer;
        text-decoration: none;
        color: inherit;
        transition: box-shadow .15s ease, transform .15s ease;
      }
      .book-card:hover {
        box-shadow: 0 6px 18px rgba(0,0,0,.08);
        transform: translateY(-2px);
      }
      .book-cover {
        height: 150px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #eef1f5;
        overflow: hidden;
      }
      .book-cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .no-image {
        font-size: 12px;
        color: #8a94a3;
      }
      .book-meta { padding: 12px 14px; }
      .stars { color: #f5a623; font-size: 13px; letter-spacing: 1px; }
      .book-title {
        display: block;
        font-weight: 600;
        font-size: 14px;
        color: #1c2733;
        margin: 4px 0;
      }
      .book-price { color: #c0392b; font-weight: 700; font-size: 14px; }
      .empty { color: #8a94a3; font-size: 14px; padding: 20px; }
      .load-more {
        display: block;
        margin: 20px auto 0;
        padding: 10px 20px;
        background: #1656d6;
        color: #fff;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
      }
      .load-more:hover { background: #0f45ad; }
    `;
  }
}

customElements.define('custom-result-list', CustomResultList);
