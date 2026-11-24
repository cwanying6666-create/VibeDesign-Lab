export const categories=['界面与交互','用户体验与研究','视觉与平面','信息与数据可视化','工业与空间','游戏与互动媒体'];
const cfg={23525648:['界面与交互','工具','白板、流程图、线框、协作、Excalidraw'],45544044:['界面与交互','文章','界面视觉、可发现性、易用性'],30140984:['界面与交互','文章','车载、认知负担、操作流程'],29894608:['视觉与平面','教程','配色、渐变、CSS'],43053419:['视觉与平面','文章','字体、字形、城市观察'],41603546:['信息与数据可视化','项目','天气、数据编码、信息表达'],42897120:['信息与数据可视化','项目','图书、地图、缩放'],41623467:['工业与空间','案例','工业设计、Braun、产品打样'],15894400:['用户体验与研究','资源库','设计原则、团队协作、设计方法'],12166687:['界面与交互','教程','网页、排版、设计与开发'],40367331:['用户体验与研究','案例','无障碍、包容性、眼动交互']};
export function contentConfig(item) {
  return cfg[item.id] ?? [item.category, item.content_type, item.keywords.join('、')];
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function textCard(x,context=''){const c=contentConfig(x);return `<a class="card text-card" href="article.html?id=${x.id}${context==='saved'?'&from=saved':''}" aria-labelledby="card-title-${x.id}"><div class="text-card-top"><span class="text-type">${c[1]}</span></div><h3 class="text-card-title" id="card-title-${x.id}">${esc(x.title_zh)}</h3>${x.summary_zh ? `<p class="text-card-summary">${esc(x.summary_zh)}</p>` : ''}<div class="text-card-tags"><span>${c[0]}</span><span>${x.hn_date.slice(0,4)}</span></div><div class="text-card-footer"><span>${x.id===7949995 ? x.score : x.score.toLocaleString()} HN 分</span></div></a>`}


export function orderCatalog(items) {
  const byId = new Map(items.map(item => [item.id, item]));
  return [...byId.values()].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

export function createCardGrid(grid, context = '') {
  const phone = matchMedia('(max-width: 560px)');
  const tablet = matchMedia('(max-width: 1000px)');
  let visibleItems = [];

  function render() {
    const count = phone.matches ? 1 : tablet.matches ? 2 : 4;
    const columns = Array.from({length:count}, () => []);
    visibleItems.forEach((item, index) => columns[index % count].push(textCard(item, context)));
    grid.innerHTML = columns.map(column => `<div class="card-column">${column.join('')}</div>`).join('');
  }

  phone.addEventListener('change', render);
  tablet.addEventListener('change', render);
  return items => {
    visibleItems = items;
    grid.hidden = !items.length;
    render();
  };
}
