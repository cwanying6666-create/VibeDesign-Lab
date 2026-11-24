import { loadCatalog, initPagination } from './archive.js';
import { initSortMenu } from './sort-menu.js';
import {categories,contentConfig,createCardGrid,orderCatalog} from './content-ui.js';
const $=selector=>document.querySelector(selector),storageKey='langwei.design.saved';
let items=[],saved=new Set(),selected='全部',query='',sort='curated';
function loadSaved(){try{const value=JSON.parse(localStorage.getItem(storageKey)||'[]');saved=new Set(Array.isArray(value)?value:[])}catch{saved=new Set()}}
const renderCards = createCardGrid($('#grid'), 'saved');
const pagination = initPagination(() => {
  render();
  $('#saved-content').scrollIntoView({ block: 'start' });
});
function render(){
 const collection=orderCatalog(items.filter(x=>saved.has(x.id)));
 const list=collection.filter(x=>(selected==='全部'||contentConfig(x)[0]===selected)&&`${x.title_zh} ${x.title} ${x.summary_zh} ${contentConfig(x)[2]}`.toLowerCase().includes(query.toLowerCase()));
 if(sort==='newest')list.sort((a,b)=>b.hn_date.localeCompare(a.hn_date));
 if(sort==='comments')list.sort((a,b)=>(b.comment_count??0)-(a.comment_count??0));

 $('#result-count').textContent=`${list.length} 条收藏`;
 $('#saved-toolbar').hidden=!collection.length;$('#categories').hidden=!collection.length;
 $('#categories').innerHTML=['全部',...categories].map(category=>`<button class="chip ${category===selected?'active':''}" data-category="${category}" aria-pressed="${category===selected}">${category}<small>${collection.filter(x=>category==='全部'||contentConfig(x)[0]===category).length}</small></button>`).join('');
 renderCards(pagination.slice(list));
 $('#empty').hidden=!!list.length;
 $('#empty-title').textContent=collection.length?'没有找到匹配的收藏':'还没有收藏内容';
 $('#empty-description').hidden=!collection.length;
 $('#empty-description').textContent='试试其他关键词或设计领域。';
 $('#browse-library').hidden=!!collection.length;$('#reset').hidden=!collection.length;
}
function sync(){loadSaved();render()}
$('#search').addEventListener('input',e=>{query=e.target.value.trim();pagination.reset();render()});
initSortMenu($('#collection-sort'),value=>{sort=value;pagination.reset();render()});
$('#categories').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(!button)return;selected=button.dataset.category;pagination.reset();render();document.querySelector(`[data-category="${selected}"]`)?.focus()});
$('#reset').onclick=()=>{selected='全部';query='';$('#search').value='';pagination.reset();render()};
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)sync()});
window.addEventListener('pageshow',()=>{if(items.length)sync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&items.length)sync()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!$('#saved-toolbar').hidden){e.preventDefault();$('#search').focus()}});
try{items=(await loadCatalog()).items;sync()}catch{$('#result-count').textContent='加载失败';$('#empty').hidden=false;$('#empty-title').textContent='收藏暂时无法加载';$('#empty-description').hidden=false;$('#empty-description').textContent='请刷新页面重试。'}
