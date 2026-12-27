{
const $=i=>document.getElementById(i),por=Object.fromEntries(T.map(x=>[x.id,x]));
T.forEach(dibujo); // fija las variantes en orden de datos
const lee=(k,v)=>{try{return JSON.parse(localStorage.getItem('mv-'+k))??v}catch{return v}};
const guarda=(k,v)=>{try{localStorage.setItem('mv-'+k,JSON.stringify(v));return true}catch{return false}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const ORD={
 estreno:{txt:'En el orden en que llegaron al público. Es como las vio todo el mundo, y las sorpresas funcionan como se pensaron.',g:()=>{const l=[...T].sort((a,b)=>a.d<b.d?-1:1);let i=0;return EPOCAS.map(([h,f])=>{const v=[];while(i<l.length&&l[i].d<f)v.push(l[i++].id);return[h,v]})}},
 historia:{txt:'En el orden en que ocurren los hechos. Mejor para repetir que para una primera vez, porque adelanta sorpresas. El año de cada portada es aquel en el que transcurre. Las sagas de otros universos van al final.',g:()=>HISTORIA},
 recomendado:{txt:'Nuestra propuesta para una primera vez: casi como los estrenos, con algunos cambios para que cada historia siga a la que la explica. Si tienes poco tiempo, filtra por «Solo lo imprescindible».',g:()=>RECOMENDADO}};
let orden=lee('orden','recomendado'),vistos=new Set(lee('vistos',[])),todo=false,abiertos=new Set(),visible=[];
if(!ORD[orden])orden='recomendado';
const fil=['busca','saga','tipo','donde','edad','nivel'];
[...new Set(T.flatMap(x=>x.s))].sort().concat('Solo alquiler o compra','En cines').forEach(s=>$('donde').add(new Option(s,s)));
const f0=lee('filtros',{});fil.forEach(i=>{if(f0[i])$(i).value=f0[i]});
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const fecha=d=>{const[a,m,q]=d.split('-');return`${+q} de ${'enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre,octubre,noviembre,diciembre'.split(',')[m-1]} de ${a}`};
const lugar=x=>x.cine?'En cines':x.s.length?x.s.join(', '):'Solo alquiler o compra';
const chapa=x=>x.ed===null?'<span class="ed e_" title="Edad sin confirmar">?</span>':`<span class="ed e${x.ed}" title="Edad recomendada">${x.ed||'TP'}</span>`,edad=x=>x.ed===null?'Sin confirmar':x.ed?`A partir de ${x.ed} años`:'Para todos los públicos';
const NIV={1:'Imprescindible',2:'Recomendable',3:'Opcional'};
const foto=id=>{const f=lee('foto-'+id,'');return/^data:image\/jpeg;base64,[\w+/=]+$/.test(f)?f:''};
const car=(x,extra='',tag='span')=>{const f=foto(x.id);return`<${tag} class="car${f?' foto':''}" style="--a:${x.p[0]};--b:${x.p[1]}">${f?`<img src="${f}" alt="">`:dibujo(x)}<span class="cap">${x.t}</span>${extra}</${tag}>`};
const pasa=x=>{const q=llano($('busca').value.trim()),n=$('nivel').value,d=$('donde').value;
 return(!q||llano(x.t+' '+(x.o||'')).includes(q))&&(!$('tipo').value||x.k===$('tipo').value)&&(!d||(d==='En cines'?x.cine:d.startsWith('Solo')?!x.s.length&&!x.cine:x.s.includes(d)))&&(!$('saga').value||(x.sg||'UCM')===$('saga').value)&&(!$('edad').value||x.ed!==null&&x.ed<=+$('edad').value)&&(!n||(n==='z'?x.z:n==='p'?!vistos.has(x.id):x.e===1))};
const tarjeta=(x,n)=>`<a class="tit${vistos.has(x.id)?' visto':''}" id="t-${x.id}" href="#${x.id}">${car(x,`<span class="num">${n}</span>${chapa(x)}`)}<strong>${x.t}</strong><small>${orden==='historia'?x.y:orden==='estreno'?fecha(x.d):NIV[x.e]+' · '+x.d.slice(0,4)}<br>${x.k} · ${lugar(x)}</small></a>`;
function pinta(anima){
 const antes={};if(anima&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('.tit').forEach(e=>antes[e.id]=e.getBoundingClientRect());
 let n=0;const g=ORD[orden].g();const pos={};g.forEach(s=>s[1].forEach(i=>pos[i]=++n));visible=[];
 $('lista').innerHTML=g.map(([h,l])=>{const v=l.filter(i=>pasa(por[i]));visible.push(...v);return v.length?`<section><h2>${h}</h2><div class="reja">${v.map(i=>tarjeta(por[i],pos[i])).join('')}</div></section>`:''}).join('')||'<p id="vacio">Ningún título cumple todos los filtros. Quita alguno para ver más.</p>';
 for(const k in antes){const e=$(k);if(!e)continue;const b=e.getBoundingClientRect(),a=antes[k];if((b.top>innerHeight&&a.top>innerHeight)||(b.bottom<0&&a.bottom<0))continue;const lim=v=>Math.max(-900,Math.min(900,v));e.animate([{transform:`translate(${lim(a.left-b.left)}px,${lim(a.top-b.top)}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
 document.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===orden));
 $('ntot').textContent=T.length;$('explica').textContent=ORD[orden].txt;
 const activos=fil.filter(i=>$(i).value).length;$('abrefiltros').textContent=activos?`Filtros (${activos})`:'Filtros';$('limpiar').hidden=!activos;
 $('progreso').firstElementChild.textContent=`${vistos.size} de ${T.length} vistos`;$('progreso').querySelector('b').style.width=vistos.size/T.length*100+'%';
 $('empezar').href='#'+(visible.find(i=>!vistos.has(i))||g[0][1][0]);$('empezar').textContent=vistos.size?'Seguir por la siguiente':'Empezar por la primera';
 $('todos').textContent=todo?'Ocultar los spoilers':'Mostrar todos los spoilers';$('todos').setAttribute('aria-pressed',todo);
 guarda('orden',orden);guarda('filtros',Object.fromEntries(fil.map(i=>[i,$(i).value])));
}
const lazo=([i,txt])=>`<a class="lazo" href="#${i}">${car(por[i])}<span><strong>${por[i].t}</strong>${txt}</span></a>`;
function ficha(id,arriba){
 const x=por[id],l=visible.includes(id)?visible:ORD[orden].g().flatMap(s=>s[1]),n=l.indexOf(id),a=por[l[n-1]],s=por[l[n+1]],ver=todo||abiertos.has(id),v=vistos.has(id),fo=foto(id),tr=TRAILER[id];
 $('ficha').innerHTML=`<div class="barra">${a?`<a class="b" href="#${a.id}" title="Anterior: ${a.t}">←<span>${a.t}</span></a>`:''}${s?`<a class="b" href="#${s.id}" title="Siguiente: ${s.t}"><span>${s.t}</span>→</a>`:''}<button id="cerrar">Cerrar</button></div>
 <div class="cuerpo"><div class="izq">${car(x,'','div')}<small>${fo?'Imagen puesta por ti':'Ilustración propia, no es el cartel oficial'}</small>
 <button id="visto" aria-pressed="${v}">${v?'Vista ✓':'Marcar como vista'}</button><label class="sub">Poner mi portada<input id="subir" type="file" accept="image/*"></label>${fo?'<button id="quitar">Quitar mi portada</button>':''}<small id="aviso" role="status"></small></div>
 <div class="der"><h2 id="f-t">${x.t}</h2><p class="meta">${x.o?x.o+' · ':''}${x.sg?'Saga '+x.sg+' · ':''}${x.k}${x.n?' · '+x.n:''} · ${NIV[x.e]}${x.z?' · En la lista de Disney+ para Doomsday':''}</p>
 <p>${x.q}</p>
 ${tr?`<a class="bot trailer" href="https://www.youtube.com/watch?v=${tr[0]}" target="_blank" rel="noopener">▶ Ver tráiler${/Rotten/.test(tr[1])?'':' oficial'}</a><small class="canal">Se abre en YouTube, canal ${esc(tr[1])}${tr[2]?', '+tr[2]:''}</small>`:''}
 <div class="dd"><div><b>Dónde verla en España</b><p>${lugar(x)}</p><small>${x.r&&x.s.length?'También en alquiler o compra. ':''}Dato del ${x.c}. <a href="${x.u}" target="_blank" rel="noopener">Comprobar ahora</a></small></div>
 <div><b>Edad recomendada</b><p>${chapa(x)}${edad(x)}</p></div>
 <div><b>Estreno original</b><p>${fecha(x.d)}</p></div><div><b>Cuándo ocurre</b><p>${x.y}</p></div></div>
 ${x.nota?`<p><strong>Nota:</strong> ${x.nota}</p>`:''}
 ${ver?`<div class="sp" id="sp" tabindex="-1"><h3>Qué se descubre</h3><p>${x.x}</p><div class="lazos"><div><h3>Viene de</h3>${x.de.map(lazo).join('')||'<p>Se puede ver sin haber visto nada antes.</p>'}</div><div><h3>Lleva a</h3>${x.a.map(lazo).join('')||'<p>De momento su historia no continúa en otro título de esta lista.</p>'}</div></div></div>`
 :`<div class="tapa"><h3>Aquí hay spoilers</h3><p>Qué se descubre al final y cómo enlaza con lo anterior y lo siguiente. Ábrelo si ya la has visto o no te importa saberlo.</p><button id="destapa">Mostrar spoilers</button></div>`}
 </div></div>`;
 const d=$('ficha');if(!d.open){d.showModal();document.documentElement.style.overflow='hidden'}if(arriba)d.scrollTop=0;
 $('cerrar').onclick=()=>d.close();
 $('visto').onclick=()=>{vistos.has(id)?vistos.delete(id):vistos.add(id);guarda('vistos',[...vistos]);ficha(id);$('visto').focus();pinta()};
 if($('destapa'))$('destapa').onclick=()=>{abiertos.add(id);ficha(id);$('sp').focus({preventScroll:true})};
 if($('quitar'))$('quitar').onclick=()=>{try{localStorage.removeItem('mv-foto-'+id)}catch{}ficha(id);pinta()};
 $('subir').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await createImageBitmap(f),k=Math.min(1,400/b.width),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  if(guarda('foto-'+id,c.toDataURL('image/jpeg',.8))){ficha(id);pinta()}else $('aviso').textContent='No queda espacio en el navegador para más portadas. Quita alguna.'}catch{$('aviso').textContent='No se ha podido leer esa imagen. Prueba con un JPG o PNG.'}};
}
const ruta=()=>{const h=location.hash.slice(1),d=$('ficha');if(por[h])ficha(h,true);else if(d.open)d.close()};
$('ficha').addEventListener('close',()=>{document.documentElement.style.overflow='';const h=location.hash.slice(1);if(por[h]){location.hash='inicio';$('t-'+h)?.focus({preventScroll:false})}});
$('ficha').addEventListener('click',e=>{if(e.target===$('ficha'))$('ficha').close()});
addEventListener('hashchange',ruta);
addEventListener('keydown',e=>{if(!$('ficha').open||/INPUT|SELECT/.test(e.target.tagName))return;const l=visible,n=l.indexOf(location.hash.slice(1));if(n<0)return;const i=e.key==='ArrowRight'?l[n+1]:e.key==='ArrowLeft'?l[n-1]:0;if(i)location.hash=i});
document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{orden=b.dataset.o;pinta(true)});
fil.forEach(i=>$(i).addEventListener('input',()=>pinta()));
$('limpiar').onclick=()=>{fil.forEach(i=>$(i).value='');pinta()};
$('abrefiltros').onclick=()=>$('abrefiltros').setAttribute('aria-expanded',$('filtros').classList.toggle('on'));
$('todos').onclick=()=>{if(todo){todo=false;abiertos.clear();pinta()}else{$('confirma').hidden=false;$('si').focus()}};
$('si').onclick=()=>{todo=true;$('confirma').hidden=true;pinta()};$('no').onclick=()=>{$('confirma').hidden=true;$('todos').focus()};
$('abanico').innerHTML=['capitan-america','iron-man','thor','doomsday','infinity-war','guardianes','no-way-home'].map((i,n)=>`<a href="#${i}" aria-label="${por[i].t}" class="car" style="--g:${(n-3)*11}deg;--a:${por[i].p[0]};--b:${por[i].p[1]}">${dibujo(por[i])}<span class="cap">${por[i].t}</span></a>`).join('');
pinta();ruta();
}
