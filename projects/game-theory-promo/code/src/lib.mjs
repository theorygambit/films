import fs from 'fs';
const d='./game-theory-repo/content/topics/';
export const topics=fs.readdirSync(d).map(f=>JSON.parse(fs.readFileSync(d+f))).sort((a,b)=>a.number-b.number||a.suffix.localeCompare(b.suffix));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const html=n=>n.x!==undefined?esc(n.x):`<${n.t}${n.c?` class="${n.c}"`:''}${Object.entries(n.a||{}).map(([k,v])=>` ${k}="${esc(v)}"`).join('')}>${(n.k||[]).map(html).join('')}</${n.t}>`;
export const find=(n,p)=>p(n)?n:(n.k||[]).map(c=>find(c,p)).find(Boolean);
export const art=slug=>html(find(topics.find(t=>t.slug===slug).pages[0].main,n=>n.t==='svg'));
