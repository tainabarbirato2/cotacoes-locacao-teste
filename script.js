const $=id=>document.getElementById(id);const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});let items=[{descricao:'',qtd:1}];let request=null;
function notice(t){$('notice').textContent=t}function renderAdmin(){let root=$('itemsAdmin');root.replaceChildren();items.forEach((it,i)=>{let row=document.createElement('div');row.className='item';[['Item',String.fromCharCode(65+i),true],['Descrição',it.descricao,false],['Qtd.',it.qtd,false]].forEach(([title,val,locked],j)=>{let label=document.createElement('label');label.textContent=title;let input=document.createElement('input');input.value=val;input.disabled=locked;if(j===2){input.type='number';input.min='1';input.step='1'}if(!locked)input.oninput=()=>{items[i][['','descricao','qtd'][j]]=input.value};label.append(input);row.append(label)});let b=document.createElement('button');b.className='secondary';b.textContent='Remover';b.onclick=()=>{items.splice(i,1);renderAdmin()};row.append(b);root.append(row)})}
$('addItem').onclick=()=>{items.push({descricao:'',qtd:1});renderAdmin()};function data(){return {producao:$('producao').value.trim(),coleta:$('coleta').value,devolucao:$('devolucao').value,periodo:$('periodo').value.trim(),items:items.map(x=>({descricao:String(x.descricao).trim(),qtd:Number(x.qtd)}))}}
function valid(d){return d.producao&&d.periodo&&d.coleta&&d.devolucao&&d.items.length&&d.items.every(x=>x.descricao&&Number.isInteger(x.qtd)&&x.qtd>0)}function encode(d){let bytes=new TextEncoder().encode(JSON.stringify(d));let s='';bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}function decode(s){let raw=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))))}
$('generate').onclick=()=>{let d=data();if(!valid(d)){notice('Preencha produção, datas, período e todos os itens com quantidade válida.');return}request=d;let url=new URL('fornecedor.html',location.href);url.hash='pedido='+encode(d);$('link').value=url.href;history.replaceState(null,'',url.href);notice('Link de demonstração gerado.');};$('copy').onclick=async()=>{if(!$('link').value){notice('Gere o link primeiro.');return}try{await navigator.clipboard.writeText($('link').value);notice('Link copiado.')}catch{ $('link').select();notice('Selecione e copie o link manualmente.')}};

const today=new Date();const localToday=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");$("coleta").value=localToday;$("devolucao").value=localToday;function atualizarPeriodo(){
 const inicio=$('coleta').value, fim=$('devolucao').value;
 if(!inicio||!fim){$('periodo').value='';return}
 const a=Date.parse(inicio+'T00:00:00Z'),b=Date.parse(fim+'T00:00:00Z');
 const dias=Math.round((b-a)/86400000);
 if(dias<0){$('periodo').value='';notice('A devolução não pode ser anterior à entrega/coleta.');return}
 const fmt=s=>{const [y,m,d]=s.split('-');return `${d}/${m}`};
 $('periodo').value=`${dias} ${dias===1?'dia':'dias'} (${fmt(inicio)} a ${fmt(fim)})`;
 notice('');
}
$('coleta').addEventListener('change',atualizarPeriodo);
$('devolucao').addEventListener('change',atualizarPeriodo);
atualizarPeriodo();renderAdmin();

// Evita reutilizar link anterior quando o produto ou outros dados forem alterados.
$('admin').addEventListener('input',event=>{if(event.target.id==='link')return;$('link').value='';});
