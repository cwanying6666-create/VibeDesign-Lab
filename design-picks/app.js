import { loadCatalog, initPagination } from './archive.js';
import { initSortMenu } from './sort-menu.js';
import {categories,contentConfig,createCardGrid,orderCatalog} from './content-ui.js';
import {dayKey,dayIndex} from './reading-utils.js';
const $=s=>document.querySelector(s);
const initialSectionHash=location.hash;
const initialAnchor = initialSectionHash === '#today' ? '#home' : initialSectionHash;
const initialSection=['#home','#paths','#library'].includes(initialAnchor)
 && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'
 ? $(initialAnchor) : null;

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let dailyIndex=0,dailyKey='';
let readingPaths=[],activePath=null;
let items=[],dailyItems=[],categoryCounts=new Map(),selected='全部',query='',sort='curated',saved=new Set(),lastFocus;
try{saved=new Set(JSON.parse(localStorage.getItem('langwei.design.saved')||'[]'))}catch{}
function updateCount(){$('#saved-count').textContent=saved.size}
function card(x,i=0){const c=contentConfig(x);return `<a class="editorial-row" href="article.html?id=${x.id}" aria-labelledby="featured-title-${x.id}"><span class="row-number">${String(i+1).padStart(2,'0')}</span><div class="row-main"><h3 class="row-title" id="featured-title-${x.id}">${esc(x.title_zh)}</h3>${x.summary_zh ? `<p>${esc(x.summary_zh)}</p>` : ''}</div><div class="row-aside"><span>${c[0]} · ${c[1]}</span><span>${x.hn_date.slice(0,4)} · ${x.score.toLocaleString()} HN 分</span></div></a>`}
const renderCards = createCardGrid($('#grid'));
const pagination = initPagination(() => {
  renderResults();
  $('#library').scrollIntoView({ block: 'start' });
});
function renderResults() {
  const keyword = query.toLowerCase();
  const matches = items.filter(item => {
    const [category, , keywords] = contentConfig(item);
    return (selected === '全部' || category === selected)
      && (!keyword || [item.title_zh, item.title, item.summary_zh, keywords, category]
        .some(value => value.toLowerCase().includes(keyword)));
  });
  if (sort === 'newest') matches.sort((a, b) => b.hn_date.localeCompare(a.hn_date) || b.id - a.id);
  if (sort === 'comments') matches.sort((a, b) => (b.comment_count ?? 0) - (a.comment_count ?? 0));
  renderCards(pagination.slice(matches));
  $('#result-count').textContent = `${matches.length.toLocaleString()} 条内容`;
  $('#empty').hidden = matches.length > 0;
  $('#grid').hidden = matches.length === 0;
}
function updateFilters() {
  $('#categories').innerHTML = ['全部', ...categories].map(category =>
    `<button class="chip ${category === selected ? 'active' : ''}" data-category="${category}" aria-pressed="${category === selected}">${category}<small>${(category === '全部' ? items.length : categoryCounts.get(category) ?? 0).toLocaleString()}</small></button>`
  ).join('');
}
function render() {
  document.querySelectorAll('header nav a').forEach(a => {
    const current = a.dataset.nav === ({ '#library': 'library', '#today': 'today', '#paths': 'paths' }[location.hash] || 'today');
    a.classList.toggle('active', current);
    if (current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
$('header nav [data-nav="today"]').addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== '#home') history.pushState(null, '', '#home');
  render();
  window.scrollTo({top:0, behavior:'instant'});
});

function resetResults() {
  pagination.reset();
  renderResults();
}
const dialog=$('#detail');
function openDetail(id) {
  location.href = `article.html?id=${id}${activePath ? '&path=' + encodeURIComponent(activePath) : ''}`;
}
function route(){const h=location.hash;if(h==='#saved'){location.replace('saved.html');return}if(h.startsWith('#path/')){openPath(h.split('/')[1]);return}if(h.startsWith('#read/')){openDetail(Number(h.split('/')[1]));return}if(dialog.open)dialog.close();document.title='设计拾光 · 浪味设计所';render()}

function closeDetail() {
  if (location.hash.startsWith('#path/')) {
    activePath = null;
    history.replaceState(null, '', '#paths');
  }
  dialog.close();
  document.title = '设计拾光 · 浪味设计所';
  lastFocus?.focus();
}

document.addEventListener('click', event => {
  const filter = event.target.closest('[data-category]');
  if (!filter) return;
  selected = filter.dataset.category;
  updateFilters();
  resetResults();
  document.querySelector(`[data-category="${selected}"]`)?.focus();
});
$('#close').onclick=closeDetail;dialog.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDetail()}});$('#search').addEventListener('input', event => {
  query = event.target.value.trim();
  resetResults();
});initSortMenu($('#collection-sort'),value=>{sort=value;resetResults()});$('#reset').onclick=()=>{selected='全部';query='';$('#search').value='';updateFilters();resetResults()};document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();$('#search').focus();$('#search').scrollIntoView({block:'center'})}});window.addEventListener('hashchange',route);window.addEventListener('storage',e=>{if(e.key==='langwei.design.saved'){try{saved=new Set(JSON.parse(e.newValue||'[]'));updateCount();render()}catch{}}});
try {
 const catalog = await loadCatalog();
 items = orderCatalog(catalog.items);
 $('#library-total').textContent = `${items.length.toLocaleString()} 条内容`;
 dailyItems = catalog.editorial.filter(item => item.daily_rotation !== false);
 for (const item of items) {
   const [category] = contentConfig(item);
   categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
 }
 updateFilters();
 renderResults();
 $('#featured-grid').innerHTML=items.slice(0, 3).map(card).join('');
 updateCount();
 const readingReady=initReading();
 route();
 if(initialSection){
  await readingReady;
  await document.fonts.ready;
  if (location.hash === initialSectionHash) {
   if (initialAnchor === '#home') window.scrollTo({top:0, behavior:'instant'});
   else initialSection.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
}catch{$('#library-total').textContent='内容加载失败';$('#grid').innerHTML='<p>内容暂时无法加载，请刷新页面重试。</p>';$('#result-count').textContent='加载失败'}

function renderPaths(){
 $('#paths-grid').innerHTML=readingPaths.map((p,i)=>{return `<a class="editorial-row path-row" href="#path/${p.id}"><span class="row-number">${String(i+1).padStart(2,'0')}</span><div class="row-main"><h3 class="row-title">${esc(p.title)}</h3><p>${esc(p.subtitle)}</p></div><div class="row-aside"><span>${p.steps.length} 篇</span><span>${esc(p.audience)}</span></div></a>`}).join('');
}
function renderDaily(){const x=dailyItems[dailyIndex];$('#daily-card').innerHTML=`<a class="editorial-row daily-row" href="article.html?id=${x.id}" aria-labelledby="daily-content-title"><div class="row-main"><h3 class="row-title" id="daily-content-title">${esc(x.title_zh)}</h3><p>${esc(x.summary_zh)}</p></div><div class="row-aside"><span>${contentConfig(x)[0]} · ${contentConfig(x)[1]}</span><span>HN ${x.hn_date.slice(0,4)} · ${x.score.toLocaleString()} 分</span></div></a>`}
function refreshDaily() {
 const key = dayKey();
 if (key === dailyKey || !dailyItems.length) return;
 dailyKey = key;
 const referenceDate = new Date('2026-11-19T00:00:00+08:00');
 const count = dailyItems.length;
 const referenceIndex = dailyItems.findIndex(item => item.id === 42897120);
 dailyIndex = (count + Math.max(0, referenceIndex) + dayIndex(new Date(), count) - dayIndex(referenceDate, count)) % count;
 renderDaily();
}
async function initReading(){refreshDaily();$('#another-read').onclick=()=>{refreshDaily();dailyIndex=(dailyIndex+1)%dailyItems.length;renderDaily()};setInterval(refreshDaily,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDaily()});try{const r=await fetch('paths.json',{cache:'no-cache'});if(!r.ok)throw Error();readingPaths=await r.json();renderPaths();if(location.hash.startsWith('#path/'))openPath(location.hash.split('/')[1]);}catch{$('#paths-grid').innerHTML='<p>专题暂时无法加载，请刷新重试。</p>'}}
function openPath(slug){
 const p=readingPaths.find(path=>path.id===slug);
 if(!p)return;
 document.querySelectorAll('header nav a').forEach(a=>{
  const current=a.dataset.nav==='paths';
  a.classList.toggle('active',current);
  if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 });
 activePath=slug;
 if(!dialog.open)lastFocus=document.activeElement;
 const rows=p.steps.map(([id,,reason],index)=>{
  const item = items.find(entry => entry.id === id);
  if (!item) return '';
  const [category,type]=contentConfig(item);
  const number = String(index + 1).padStart(2, '0');
  const classification = `${category} · ${type}`;
  const metadata = `${item.hn_date.slice(0, 4)} · ${item.score.toLocaleString()} HN 分`;
  return `<li><a class="path-step-link" href="article.html?id=${item.id}&path=${encodeURIComponent(p.id)}">
    <span class="path-step-number" aria-hidden="true">${number}</span>
    <div><h3 class="step-title">${esc(item.title_zh)}</h3><p>${esc(reason)}</p></div>
    <div class="path-step-meta"><span>${esc(classification)}</span><span>${esc(metadata)}</span></div>
   </a></li>`;
 }).join('');
 $('#detail-body').innerHTML=`<div class="detail-content path-detail">
  <a class="text-link" href="#paths">← 全部专题</a><h2 id="path-title" tabindex="-1">${esc(p.title)}</h2><ol class="path-steps">${rows}</ol>
 </div>`;
 if(!dialog.open){
  dialog.showModal();
  $('#path-title').focus({preventScroll:true});
 }
 document.title=`${p.title} · 专题阅读 · 设计拾光`;
 dialog.scrollTop=0;
}
