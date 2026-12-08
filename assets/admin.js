const C = window.DEMO;
document.documentElement.style.setProperty('--c', C.color||'#7a4b9b');
document.documentElement.style.setProperty('--c2', C.color2||'#efe7f5');
document.getElementById('hn').textContent = C.name;
document.getElementById('ava').textContent = (C.short||C.name).slice(0,1);
document.getElementById('about').innerHTML = C.about||'';
const $m=document.getElementById('msgs'), $c=document.getElementById('chips'), $t=document.getElementById('t');
document.getElementById('tab').onclick=()=>document.getElementById('side').classList.toggle('open');
const S={mode:null, svc:null, day:null, time:null, name:null, phone:null, qs:[]};
const n=s=>s.toLowerCase().replace(/ё/g,'е');
function set(id,v){const r=document.getElementById(id); r.lastElementChild.textContent=v; r.classList.add('fill');}
function addQ(q){S.qs.push(q); const el=document.getElementById('qs'); el.innerHTML=S.qs.slice(-6).map(x=>'<div>'+x.replace(/</g,'&lt;')+'</div>').join('');}
function msg(t,who){const d=document.createElement('div'); d.className='m '+who; d.textContent=t; $m.appendChild(d); $m.scrollTop=1e9;}
function chips(arr){$c.innerHTML=''; (arr||[]).forEach(a=>{const b=document.createElement('button'); b.className='chip'; b.textContent=a; b.onclick=()=>user(a); $c.appendChild(b);});}
function bot(t,ch,delay){chips([]); const ty=document.createElement('div'); ty.className='typing'; ty.innerHTML='<i></i><i></i><i></i>'; $m.appendChild(ty); $m.scrollTop=1e9;
 setTimeout(()=>{ty.remove(); msg(t,'b'); chips(ch);}, delay||Math.min(1400,500+t.length*6));}
function has(t,keys){return keys.some(k=>t.includes(k));}
function findSvc(t){let best=null,sc=0; for(const s of C.services){let x=0; for(const k of s.keys) if(t.includes(k)) x+=k.length; if(x>sc){sc=x;best=s;}} return best;}
function findFaq(t){let best=null,sc=0; for(const f of C.faq){let x=0; for(const k of f.keys) if(t.includes(k)) x+=k.length; if(x>sc){sc=x;best=f;}} return best;}
function days(){const out=[],w=['вс','пн','вт','ср','чт','пт','сб'],mo=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек']; let d=new Date(); for(let i=1;out.length<4&&i<10;i++){const x=new Date(d.getTime()+i*864e5); if((C.closedDays||[]).includes(x.getDay())) continue; out.push(w[x.getDay()]+', '+x.getDate()+' '+mo[x.getMonth()]);} return out;}
function startBooking(){ if(!S.svc){ S.mode='svc'; bot('С удовольствием запишу. На что вас записать?', C.services.filter(s=>s.bookable!==false).slice(0,5).map(s=>s.name)); return;}
 S.mode='day'; bot('Записываю на '+(S.svc.acc||'«'+S.svc.name+'»')+'. Какой день удобен?', days());}
const MED=['болит','больно','кров','температур','аллерг','беремен','кормлю','противопоказ','можно ли мне','лекарств','антибиот','гормон','таблетк','воспален','гной','отек','отёк','зуд','побочн'];
function route(raw){const t=n(raw);
 if(S.mode==='svc'){const s=findSvc(t)||C.services.find(x=>n(x.name)===t); if(s){S.svc=s; set('r_svc',s.name); S.mode='day'; return bot('Отлично, записываю на '+(s.acc||'«'+s.name+'»')+'. Какой день удобен?', days());} return bot('Выберите, пожалуйста, услугу из списка или напишите своими словами.', C.services.slice(0,5).map(s=>s.name));}
 if(S.mode==='day'){S.day=raw; S.mode='time'; return bot('На '+raw+' свободно:', C.slots||['10:00','12:30','15:00','18:30']);}
 if(S.mode==='time'){S.time=raw; set('r_time',S.day+', '+raw); S.mode='name'; return bot('Записываю на '+S.day+', '+raw+'. Как к вам обращаться?');}
 if(S.mode==='name'){S.name=raw.trim().split(' ')[0]; set('r_name',raw.trim()); S.mode='phone'; return bot(S.name+', оставьте номер телефона — администратор подтвердит запись.');}
 if(S.mode==='phone'||S.mode==='cb'){const d=raw.replace(/\D/g,''); if(d.length<10) return bot('Кажется, в номере не хватает цифр. Напишите, пожалуйста, ещё раз — например, 8 912 345-67-89.');
  S.phone=raw.trim(); set('r_phone',S.phone); const st=document.getElementById('st'); st.textContent='Передано администратору'; st.className='st ok';
  if(S.mode==='cb'){S.mode=null; return bot('Спасибо! Передал ваш вопрос администратору, он перезвонит вам в рабочее время ('+C.hours+').', ['Цены','Адрес и часы работы']);}
  S.mode=null; bot('Готово! '+(S.name?S.name+', вы':'Вы')+' записаны на '+(S.svc.acc||'«'+S.svc.name+'»')+' — '+S.day+', '+S.time+'.\nАдминистратор подтвердит запись по телефону. Адрес: '+C.address+'.', ['Как добраться','Способы оплаты'],1200);
  setTimeout(()=>msg('В рабочей версии заявка с именем, телефоном и вопросами клиента сразу приходит администратору в CRM и Telegram','sys'),2300); return;}
 addQ(raw);
 if(has(t,MED)){ S.svc=S.svc||C.services.find(s=>s.consult); if(S.svc) set('r_svc',S.svc.name); return bot(C.medical||'Такой вопрос лучше задать врачу лично — я не даю медицинских рекомендаций. Могу записать на консультацию: врач осмотрит и ответит на всё.', ['Записаться на консультацию','Цены']);}
 if(has(t,['запис','хочу прийти','хочу к вам','свободн','окошк','окно','время есть','когда можно'])){ const s=findSvc(t); if(s){S.svc=s; set('r_svc',s.name);} return startBooking();}
 if(has(t,['перезвон','позвонит','связаться','менеджер','человек','живой'])){S.mode='cb'; return bot('Конечно. Оставьте номер — администратор перезвонит.');}
 const s=findSvc(t); const f=findFaq(t);
 if(s){ S.svc=s; set('r_svc',s.name); return bot(s.answer||(s.name+' — '+s.price+'.'+(s.note?'\n'+s.note:'')), ['Записаться','Другие цены']);}
 if(f) return bot(f.a, f.chips||['Записаться','Цены']);
 if(has(t,['цен','стоит','прайс','сколько','почем','почём','другие цены'])) return bot(C.priceList, ['Записаться','Акции']);
 if(has(t,['привет','здравств','добрый'])) return bot('Здравствуйте! Чем помочь?', C.startChips);
 S.mode='cb'; bot(C.fallback||'Хороший вопрос — уточню у администратора, чтобы не ошибиться. Оставьте номер, и вам перезвонят.');}
function user(t){ if(!t.trim()) return; msg(t,'u'); $t.value=''; route(t);}
document.getElementById('f').onsubmit=e=>{e.preventDefault(); user($t.value);};
setTimeout(()=>bot(C.greeting, C.startChips, 700), 300);
