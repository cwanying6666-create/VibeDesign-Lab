export function dayKey(date=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)}
export function dayIndex(date,count){return Math.floor(Date.parse(dayKey(date)+'T00:00:00+08:00')/86400000)%count}
