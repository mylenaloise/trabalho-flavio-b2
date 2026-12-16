const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9),now=()=>new Date().toISOString(),R$=n=>'R$ '+Number(n||0).toFixed(2).replace('.',','),fd=d=>new Date(d).toLocaleString('pt-BR');
const H=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cf:'+s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const g=id=>($('#'+id)?.value||'').trim(),ck=id=>!!$('#'+id)?.checked;
let DB,V='home',A=null,F={},tt;
const save=()=>{try{localStorage.setItem('cf',JSON.stringify(DB))}catch(e){}};
function toast(m,er){const t=$('#t');t.textContent=m;t.style.background=er?'#b42318':'#16794c';t.style.display='block';clearTimeout(tt);tt=setTimeout(()=>t.style.display='none',4000)}
const D=async(f,m)=>{try{await f();save();R();if(m)toast(m)}catch(e){toast(e.message,1)}};
const go=(v,a)=>{V=v;A=a;R();scrollTo(0,0)};
async function seed(){const p=await H('123456'),mk=(n,s,d,pr,pl,po)=>({id:uid(),type:'freelancer',name:n,cpf:uid(),email:n.split(' ')[0].toLowerCase()+'@demo.com',pass:p,status:'ativo',skills:s,desc:d,photo:'https://example.com/foto.jpg',price:pr,portfolio:po,plan:pl,planOk:true,pix:'demo'});
return{users:[{id:'adm',type:'admin',name:'Administrador',cpf:'0',email:'admin@conectafreela.com',pass:await H('admin123'),status:'ativo'},
mk('Ana Design',['design','logo'],'Designer gráfica com foco em identidade visual.',150,'premium',[{id:uid(),t:'Logo cafeteria',d:'Projeto de marca',u:'https://example.com'}]),
mk('Bruno Dev',['javascript','site'],'Desenvolvedor web.',300,'destaque',[]),mk('Carla Texto',['redação','revisão'],'Redatora e revisora.',80,null,[])],
reqs:[],convs:[],cons:[],pays:[],revs:[],subs:[],disp:[],notes:[],audit:[],me:null}}
const U=id=>DB.users.find(u=>u.id==id),me=()=>U(DB.me),K=id=>DB.cons.find(x=>x.id==id),CV=id=>DB.convs.find(x=>x.id==id);
const audit=(a,d)=>DB.audit.push({t:now(),by:DB.me,a,d}),note=(u,x)=>DB.notes.push({id:uid(),u,x,t:now(),r:false});
const avg=f=>{const r=DB.revs.filter(x=>x.f==f&&!x.hid);return r.length?r.reduce((s,x)=>s+x.n,0)/r.length:0};
const plan=u=>u.plan&&u.planOk?u.plan:null,fee=v=>({g:v,c:+(v*.1).toFixed(2),n:+(v*.9).toFixed(2)});
const bdg=u=>plan(u)=='premium'?'<span class=b style="background:#b8860b">★ Perfil Premium</span>':plan(u)=='destaque'?'<span class=b style="background:#2563eb">Destaque</span>':'';
const stars=n=>n?'★ '+n.toFixed(1):'sem avaliações';
function need(t){const u=me();if(!u||u.type!=t||u.status!='ativo')throw Error('Sem permissão para esta ação.');return u}
const inp=(id,l,t='text',v='')=>`<label>${l}<input id=${id} type=${t} value="${E(v)}"></label>`;
const ARCH=['Cancelado','Finalizado'],ACT=['Em andamento','Finalização solicitada'];
function setSt(k,s,w){k.status=s;k.h.push([now(),s+(w?' — '+w:'')]);audit('status',k.id+' → '+s)}
function settle(k,d){const p=DB.pays.find(x=>x.k==k.id);if(!p)return;p.fr=d=='refund'?0:d=='pay'?p.v:p.v/2;p.rf=+(p.v-p.fr).toFixed(2);p.c=+(p.fr*.1).toFixed(2);p.n=+(p.fr-p.c).toFixed(2);p.st=d=='refund'?'reembolsado':d=='pay'?'liberado':'dividido';p.rel=now();audit('financeiro',k.id+':'+p.st)}
/* ---------- ações (validações no "servidor" simulado) ---------- */
async function reg(){
  const t=F.rt;if(!t)throw Error('Escolha Cliente ou Freelancer.');
  const d={name:g('n'),cpf:g('cpf').replace(/\D/g,''),birthDate:g('b'),email:g('e').toLowerCase(),phone:g('tel'),password:g('p'),password2:g('p2')};
  const missing=[['name','nome'],['cpf','CPF'],['birthDate','nascimento'],['email','e-mail'],['phone','telefone'],['password','senha'],['password2','confirmação de senha']].filter(([k])=>!d[k]).map(x=>x[1]);
  const skills=t==='freelancer'?g('sk').split(',').map(s=>s.trim()).filter(Boolean):[];
  if(t==='freelancer'&&!g('pix'))missing.push('dados de recebimento');
  if(missing.length)throw Error('Campos pendentes: '+missing.join(', '));
  if(t==='freelancer'&&!skills.length)throw Error('Informe ao menos uma habilidade.');
  if(!/^\d{11}$/.test(d.cpf))throw Error('CPF deve ter 11 dígitos.');
  if(!/^\S+@\S+\.\S+$/.test(d.email))throw Error('E-mail inválido.');
  if(d.password.length<8)throw Error('A senha deve ter ao menos 8 caracteres.');
  if(d.password!==d.password2)throw Error('As senhas não conferem.');
  if(!ck('tm'))throw Error('Aceite os Termos de Uso e a Política de Privacidade.');
  const result=await apiRequest('/auth/register',{method:'POST',body:JSON.stringify({type:t,name:d.name,cpf:d.cpf,birthDate:d.birthDate,email:d.email,phone:d.phone,password:d.password,cnpj:g('cnpj'),pix:g('pix'),skills,notifications:ck('nt')})});
  applyAuthenticatedUser(result.user);V=t==='cliente'?'home':'prof';
}
async function login(){
  const email=g('e').toLowerCase(),password=g('p');
  if(!email||!password)throw Error('Preencha e-mail e senha.');
  const result=await apiRequest('/auth/login',{method:'POST',body:JSON.stringify({email,password})});
  applyAuthenticatedUser(result.user);
  if(result.user.type==='admin')audit('login admin',result.user.id);
  V={cliente:'home',freelancer:'prof',admin:'adm'}[result.user.type];
}
function applyAuthenticatedUser(user){
  let local=DB.users.find(x=>x.id===user.id);
  if(!local){local={id:user.id,type:user.type,name:user.name,cpf:user.cpf,email:user.email,status:user.status,skills:[],desc:'',photo:'',price:0,portfolio:[],links:'',pix:'',plan:null,planOk:true};DB.users.push(local);}
  Object.assign(local,{type:user.type,name:user.name,cpf:user.cpf,email:user.email,status:user.status});
  DB.me=local.id;DB.exp=Date.now()+7*24*60*60*1000;
}
async function restoreSession(){
  try{const result=await apiRequest('/auth/me');applyAuthenticatedUser(result.user);}
  catch{DB.me=null;}
}

const out=()=>D(async()=>{await apiRequest('/auth/logout',{method:'POST'});DB.me=null;V='home'});
const rec=()=>{const u=DB.users.find(x=>x.email==g('e').toLowerCase());if(u)DB.tok={e:u.email,k:uid(),x:Date.now()+9e5};F.tk=DB.tok?.k;toast('MODO TESTE: e-mail não enviado. Token: '+(DB.tok?.k||'(e-mail não encontrado)'))};
const reset=async()=>{const t=DB.tok;if(!t||t.k!=g('tk')||Date.now()>t.x)throw Error('Token inválido ou expirado.');if(g('p').length<6)throw Error('Senha curta.');U2(t.e).pass=await H(g('p'));DB.tok=null;V='login'};const U2=e=>DB.users.find(u=>u.email==e);
function saveProf(){const u=need('freelancer'),sk=g('sk').split(',').map(s=>s.trim()).filter(Boolean);if(!sk.length)throw Error('Ao menos uma habilidade deve permanecer cadastrada.');
Object.assign(u,{name:g('n'),photo:g('ph'),desc:g('ds'),skills:sk,price:+g('pr')||0,links:g('ln'),certs:g('ce'),pix:g('pix')||u.pix})}
function addPort(){const u=need('freelancer');if(!g('pt'))throw Error('Informe o título do item.');u.portfolio.push({id:uid(),t:g('pt'),d:g('pd'),u:g('pu'),k:g('pk')})}
function addReq(){const u=need('cliente');if(!g('rt')||!g('rd'))throw Error('Informe título e descrição do serviço.');DB.reqs.push({id:uid(),c:u.id,t:g('rt'),cat:g('rc'),d:g('rd'),b:+g('rb')||0,dl:g('rl'),st:'aberta',at:now()})}
function chatWith(f,r){const u=need(DB.me&&me().type);let c,cid=u.type=='cliente'?u.id:null,fid=u.type=='freelancer'?u.id:null;if(r)cid=DB.reqs.find(x=>x.id==r).c;if(f)fid=f;
c=DB.convs.find(x=>x.cid==cid&&x.fid==fid&&x.r==(r||null));if(!c){c={id:uid(),cid,fid,r:r||null,m:[]};DB.convs.push(c)}V='chat';A=c.id}
function send(){const u=me(),c=CV(A),t=g('mt'),f=$('#mf')?.files[0];if(!t&&!f)throw Error('Digite uma mensagem ou anexe um arquivo.');
if(f&&(f.size>5e6||/\.(exe|bat|cmd|sh|js|msi|php)$/i.test(f.name)))throw Error('Anexo não permitido (máx. 5 MB, sem executáveis).');
c.m.push({id:uid(),f:u.id,t:now(),x:t,a:f?f.name:null});note(u.id==c.cid?c.fid:c.cid,'Nova mensagem')}
function prop(){const u=need('freelancer'),c=CV(A),v=+g('pv'),d=+g('pd');if(c.fid!=u.id)throw Error('Sem permissão.');if(!(v>0)||!(d>0))throw Error('Informe valor e prazo (dias).');
if(DB.cons.some(x=>x.conv==c.id&&!ARCH.includes(x.status)))throw Error('Já existe contratação ativa nesta conversa.');c.m.push({id:uid(),f:u.id,t:now(),p:{v,d,x:g('px'),st:'pendente'}});note(c.cid,'Nova proposta recebida');F.pp=0}
function dec(mid,ok){const u=need('cliente'),c=CV(A),m=c.m.find(x=>x.id==mid);if(c.cid!=u.id||!m?.p||m.p.st!='pendente')throw Error('Ação inválida.');
if(!ok){m.p.st='recusada';note(c.fid,'Proposta recusada');return}m.p.st='aceita';const k={id:uid(),conv:c.id,cid:c.cid,fid:c.fid,v:m.p.v,days:m.p.d,x:m.p.x,status:'Aguardando pagamento',h:[[now(),'Proposta aceita — aguardando pagamento']]};DB.cons.push(k);note(c.fid,'Proposta aceita; aguardando pagamento');V='pay';A=k.id}
function pay(ok){const u=need('cliente'),k=K(A);if(k.cid!=u.id||k.status!='Aguardando pagamento')throw Error('Pagamento indisponível.');if(!ok)throw Error('Pagamento recusado (modo teste). Você pode tentar novamente.');
const f=fee(k.v);DB.pays.push({id:uid(),k:k.id,gw:'TESTE-'+uid(),v:k.v,c:f.c,n:f.n,st:'retido',t:now()});setSt(k,'Em andamento','pagamento confirmado (teste)');k.dl=new Date(Date.now()+k.days*864e5).toISOString();note(k.fid,'Pagamento confirmado: serviço iniciado');V='con'}
const giveUp=()=>{const k=K(A);if(k.status!='Aguardando pagamento'||need('cliente').id!=k.cid)throw Error('Ação inválida.');setSt(k,'Cancelado','desistência antes do pagamento');V='cons'};
function kact(a){const u=me(),k=K(A);if(![k.cid,k.fid].includes(u.id))throw Error('Sem permissão.');const o=u.id==k.cid?k.fid:k.cid,p=DB.pays.find(x=>x.k==k.id);
if(a=='fin'){if(u.id!=k.fid||k.status!='Em andamento')throw Error('Ação inválida.');setSt(k,'Finalização solicitada');note(k.cid,'O freelancer solicitou a finalização')}
else if(a=='conf'){if(u.id!=k.cid||k.status!='Finalização solicitada')throw Error('Ação inválida.');setSt(k,'Finalizado','comissão de 10% registrada');settle(k,'pay');note(k.fid,'Finalização confirmada; valor liberado');F.rv=1}
else if(a=='adj'){if(u.id!=k.cid||k.status!='Finalização solicitada')throw Error('Ação inválida.');setSt(k,'Em andamento','ajustes solicitados pelo cliente')}
else if(a=='cx'){if(!ACT.includes(k.status)||k.cx)throw Error('Ação inválida.');if(!g('cxm'))throw Error('Informe o motivo do cancelamento.');k.cx={by:u.id,why:g('cxm'),t:now()};k.h.push([now(),'Cancelamento solicitado: '+k.cx.why]);note(o,'Solicitação de cancelamento')}
else if(a=='cxA'){if(!k.cx||k.cx.by==u.id)throw Error('Ação inválida.');settle(k,g('cxd'));setSt(k,'Cancelado','por acordo');k.cx=null;note(o,'Cancelamento aceito')}
else if(a=='cxC'){if(!k.cx||k.cx.by==u.id)throw Error('Ação inválida.');DB.disp.push({id:uid(),k:k.id,by:k.cx.by,why:k.cx.why,st:'aberta',t:now()});setSt(k,'Em disputa','sem acordo');DB.users.filter(x=>x.type=='admin').forEach(x=>note(x.id,'Nova disputa'));note(o,'Disputa aberta')}
else if(a=='dl'){const d=+g('ndd');if(!ACT.includes(k.status)||!(d>0))throw Error('Informe os dias do novo prazo.');k.nd={d,by:u.id};note(o,'Proposta de novo prazo')}
else if(a=='dlA'){if(!k.nd||k.nd.by==u.id)throw Error('Ação inválida.');k.h.push([now(),'Prazo alterado de '+fd(k.dl)+' por acordo']);k.dl=new Date(Date.now()+k.nd.d*864e5).toISOString();k.nd=null}}
function rev(){const u=need('cliente'),k=K(A),n=+g('rn');if(k.cid!=u.id||k.status!='Finalizado')throw Error('Avaliação indisponível.');if(DB.revs.some(r=>r.k==k.id))throw Error('Este serviço já foi avaliado.');if(!(n>=1&&n<=5))throw Error('Escolha de 1 a 5 estrelas.');DB.revs.push({id:uid(),k:k.id,c:u.id,f:k.fid,n,x:g('rx'),t:now()});F.rv=0;note(k.fid,'Você recebeu uma avaliação')}
function buy(pl){const u=need('freelancer');if(!u.photo||!u.desc||!u.skills.length||!u.portfolio.length)throw Error('Complete o perfil (foto, descrição, habilidade e 1 item de portfólio) antes de ativar um plano.');
DB.subs.filter(s=>s.f==u.id&&s.st=='ativa').forEach(s=>s.st='substituída');DB.subs.push({id:uid(),f:u.id,pl,v:pl=='premium'?39.9:19.9,st:'ativa',ini:now(),nx:new Date(Date.now()+30*864e5).toISOString(),gw:'TESTE-'+uid()});u.plan=pl;u.planOk=true}
const cancelPlan=()=>{const u=need('freelancer');DB.subs.filter(s=>s.f==u.id&&s.st=='ativa').forEach(s=>s.st='cancelada');u.plan=null};
function admin(a,id){need('admin');const why=g('w_'+id);if(a=='blk'||a=='unb'){const u=U(id);if(u.type=='admin')throw Error('Não permitido.');if(a=='blk'&&!why)throw Error('Informe o motivo.');u.status=a=='blk'?'suspenso':'ativo';u.why=why;audit(a,id+': '+why)}
else if(a=='ben'||a=='ret'){const u=U(id);u.planOk=a=='ret';DB.subs.filter(s=>s.f==id&&['ativa','suspensa'].includes(s.st)).forEach(s=>s.st=a=='ben'?'suspensa':'ativa');audit(a,id)}
else if(a=='hide'){DB.revs.find(r=>r.id==id).hid=true;audit('avaliação ocultada',id)}
else if(a=='dis'){const d=DB.disp.find(x=>x.id==id),k=K(d.k),de=g('d_'+id);if(!why)throw Error('A decisão exige justificativa.');settle(k,de);setSt(k,de=='pay'?'Finalizado':'Cancelado','decisão administrativa');d.st='encerrada';d.dec={de,why,by:DB.me,t:now()};note(k.cid,'Disputa encerrada');note(k.fid,'Disputa encerrada')}}
/* ---------- views ---------- */
const chips=a=>(a||[]).map(s=>`<span class=k>${E(s)}</span>`).join('');
function res(){const q=(F.q||'').toLowerCase();let L=DB.users.filter(u=>u.type=='freelancer'&&u.status=='ativo').map(u=>{const rel=!q?1:Math.max(0,...u.skills.map(s=>{s=s.toLowerCase();return s==q?3:(s.includes(q)||q.includes(s))?2:0}),(u.desc+u.name).toLowerCase().includes(q)?1:0);return{u,rel,s:rel*10+({premium:6,destaque:3}[plan(u)]||0)+avg(u.id)}}).filter(x=>x.rel>0);
if(F.mr)L=L.filter(x=>avg(x.u.id)>=+F.mr);if(F.mp)L=L.filter(x=>x.u.price&&x.u.price<=+F.mp);
L.sort(F.o=='p'?(a,b)=>(a.u.price||1e9)-(b.u.price||1e9):F.o=='r'?(a,b)=>avg(b.u.id)-avg(a.u.id):(a,b)=>b.s-a.s);
return L.length?L.map(({u})=>`<div class=c><b>${E(u.name)}</b> ${bdg(u)}<div>${chips(u.skills)}</div><div class=m>${stars(avg(u.id))} · ${u.price?'média '+R$(u.price):'preço não informado'}</div><button onclick="go('pub','${u.id}')">Ver perfil</button></div>`).join(''):'<div class=c>Nenhum profissional encontrado para esta busca. Tente outro termo ou limpe os filtros.</div>'}
const sUI=()=>`<div class=c><div class=g>${inp('q','Serviço ou habilidade','text',F.q)}${inp('mr','Avaliação mínima','number',F.mr)}${inp('mp','Preço máximo (R$)','number',F.mp)}<label>Ordenar<select id=o><option value=''>Relevância</option><option value=r ${F.o=='r'?'selected':''}>Melhor avaliação</option><option value=p ${F.o=='p'?'selected':''}>Menor preço</option></select></label></div>
<button onclick="F.q=g('q');F.mr=g('mr');F.mp=g('mp');F.o=g('o');R()">Buscar</button><button class=s onclick="F={};R()">Limpar filtros</button></div>${res()}`;
const VW={
home:()=>`<h1>Contrate com segurança. Receba com justiça.</h1><p class=m>O valor fica retido na plataforma e só é liberado quando você confirma a entrega.</p>${me()?'':'<p><button onclick="go(\'reg\')">Criar conta</button><button class=s onclick="go(\'login\')">Entrar</button></p>'}${sUI()}`,
login:()=>`<h1>Entrar</h1><div class=c>${inp('e','E-mail','email')}${inp('p','Senha','password')}<button onclick="D(login)">Entrar</button><button class=s onclick="go('rec')">Esqueci a senha</button><p class=m>Entre com o e-mail e a senha cadastrados.</p></div>`,
rec:()=>`<h1>Recuperar senha</h1><div class=c>${inp('e','E-mail cadastrado','email')}<button onclick="D(rec)">Gerar token</button>${inp('tk','Token','text',F.tk)}${inp('p','Nova senha','password')}<button onclick="D(reset,'Senha alterada.')">Redefinir</button></div>`,
reg:()=>{const t=F.rt;return`<h1>Criar conta</h1><div class=c><button class="${t=='cliente'?'':'s'}" onclick="F.rt='cliente';R()">Sou cliente</button><button class="${t=='freelancer'?'':'s'}" onclick="F.rt='freelancer';R()">Sou freelancer</button></div>${t?`<div class=c><div class=g>${inp('n','Nome completo')}${inp('cpf','CPF (11 dígitos)')}${inp('b','Nascimento','date')}${inp('e','E-mail','email')}${inp('tel','Telefone')}${inp('p','Senha','password')}${inp('p2','Confirmar senha','password')}${t=='freelancer'?inp('cnpj','CNPJ (opcional)')+inp('pix','Dados de recebimento (chave Pix)')+inp('sk','Habilidades (separadas por vírgula)'):''}</div>
<label><input type=checkbox id=tm style="display:inline;width:auto"> Aceito os Termos de Uso e a Política de Privacidade</label><label><input type=checkbox id=nt style="display:inline;width:auto"> Autorizo notificações</label><button onclick="D(reg)">Criar conta</button><button class=s onclick="go('home')">Cancelar</button></div>`:''}`},
prof:()=>{const u=me(),s=DB.subs.filter(x=>x.f==u.id).slice(-1)[0];return`<h1>Meu perfil</h1><div class=m>Plano: ${plan(u)||'Comum'} · ${stars(avg(u.id))} · ${DB.cons.filter(k=>k.fid==u.id&&ACT.includes(k.status)).length} serviço(s) ativo(s)</div><div class=c><div class=g>${inp('n','Nome profissional','text',u.name)}${inp('ph','URL da foto','text',u.photo)}${inp('sk','Habilidades (obrigatório, vírgula)','text',u.skills.join(', '))}${inp('pr','Média de preço (R$, opcional)','number',u.price||'')}${inp('ln','Links profissionais','text',u.links)}${inp('ce','Certificados','text',u.certs)}${inp('pix','Dados de recebimento','text',u.pix)}</div><label>Descrição<textarea id=ds rows=3>${E(u.desc)}</textarea></label><button onclick="D(saveProf,'Perfil salvo.')">Salvar</button><button class=s onclick="R()">Cancelar alterações</button></div>
<h2>Portfólio</h2>${u.portfolio.map(p=>`<div class=c><b>${E(p.t)}</b> <span class=m>${E(p.k)}</span><div>${E(p.d)}</div>${p.u?`<a href="${E(p.u)}" target=_blank rel=noopener>${E(p.u)}</a>`:''}<br><button class=s onclick="D(()=>{need('freelancer').portfolio=me().portfolio.filter(x=>x.id!='${p.id}')})">Remover</button></div>`).join('')||'<p class=m>Nenhum item ainda. Adicione trabalhos para ganhar confiança.</p>'}
<div class=c><div class=g>${inp('pt','Título')}<label>Tipo<select id=pk><option>foto</option><option>vídeo</option><option>link</option><option>trabalho</option><option>feedback</option></select></label>${inp('pu','URL')}${inp('pd','Descrição')}</div><button onclick="D(addPort,'Item adicionado.')">Adicionar ao portfólio</button></div>`},
pub:()=>{const u=U(A);if(!u)return'<p>Perfil não encontrado.</p>';const m=me();return`<button class=s onclick="go('home')">← Voltar à busca</button><h1>${E(u.name)} ${bdg(u)}</h1><div>${chips(u.skills)}</div><p>${E(u.desc)||'<span class=m>Sem descrição.</span>'}</p><p class=m>${stars(avg(u.id))} · ${u.price?'média '+R$(u.price):'preço não informado'}</p>
${m?.type=='cliente'?`<button onclick="D(()=>chatWith('${u.id}'))">Conversar</button>`:m?'':'<button onclick="go(\'login\')">Entre para conversar</button>'}<h2>Portfólio</h2>${u.portfolio.map(p=>`<div class=c><b>${E(p.t)}</b><div>${E(p.d)}</div>${p.u?`<a href="${E(p.u)}" target=_blank rel=noopener>${E(p.u)}</a>`:''}</div>`).join('')||'<p class=m>Nenhum item.</p>'}
<h2>Avaliações</h2>${DB.revs.filter(r=>r.f==u.id&&!r.hid).map(r=>`<div class=c>${'★'.repeat(r.n)} <span class=m>${fd(r.t)}</span><div>${E(r.x)}</div>${m?`<button class=s onclick="D(()=>{DB.revs.find(x=>x.id=='${r.id}').rep=true},'Denúncia registrada.')">Denunciar</button>`:''}</div>`).join('')||'<p class=m>Sem avaliações.</p>'}`},
reqs:()=>{const u=me(),L=DB.reqs.filter(r=>r.c==u.id);return`<h1>Minhas solicitações</h1><div class=m>${L.length} publicada(s) · ${DB.convs.filter(c=>c.cid==u.id).length} conversa(s) · ${DB.cons.filter(k=>k.cid==u.id&&ACT.includes(k.status)).length} em andamento</div><div class=c><div class=g>${inp('rt','Título')}${inp('rc','Categoria/habilidade')}${inp('rb','Orçamento estimado (opcional)','number')}${inp('rl','Prazo desejado (opcional)','date')}</div><label>Descrição detalhada<textarea id=rd rows=3></textarea></label><button onclick="D(addReq,'Solicitação publicada.')">Publicar solicitação</button></div>
${L.map(r=>`<div class=c><b>${E(r.t)}</b> <span class=k>${r.st}</span><div class=m>${E(r.cat)} ${r.b?'· orçamento '+R$(r.b):''}</div><p>${E(r.d)}</p>${r.st=='aberta'?`<button class=s onclick="D(()=>{DB.reqs.find(x=>x.id=='${r.id}').st='encerrada'})">Encerrar</button>`:''}</div>`).join('')||'<p class=m>Você ainda não publicou solicitações.</p>'}`},
opps:()=>{const u=me(),L=DB.reqs.filter(r=>r.st=='aberta'&&(!F.mine||u.skills.some(s=>(r.cat+r.t).toLowerCase().includes(s.toLowerCase()))));return`<h1>Oportunidades</h1><button class=s onclick="F.mine=!F.mine;R()">${F.mine?'Mostrar todas':'Só as compatíveis com minhas habilidades'}</button>${L.map(r=>`<div class=c><b>${E(r.t)}</b> <span class=m>${E(r.cat)} ${r.b?'· '+R$(r.b):''} ${r.dl?'· até '+r.dl:''}</span><p>${E(r.d)}</p><button onclick="D(()=>chatWith(null,'${r.id}'))">Iniciar contato</button></div>`).join('')||'<div class=c>Nenhuma solicitação aberta agora. Volte mais tarde.</div>'}`},
convs:()=>{const u=me();return`<h1>Mensagens</h1>${DB.convs.filter(c=>[c.cid,c.fid].includes(u.id)).map(c=>{const o=U(u.id==c.cid?c.fid:c.cid),l=c.m.slice(-1)[0];return`<div class=c><b>${E(o.name)}</b> <span class=m>${c.r?'· solicitação: '+E(DB.reqs.find(r=>r.id==c.r)?.t):''}</span><div class=m>${l?E(l.x||(l.p?'Proposta':'Anexo')):'Sem mensagens'}</div><button onclick="go('chat','${c.id}')">Abrir</button></div>`}).join('')||'<div class=c>Nenhuma conversa. Pesquise um freelancer ou responda a uma solicitação.</div>'}`},
chat:()=>{const u=me(),c=CV(A);if(!c||![c.cid,c.fid].includes(u.id))return'<p>Conversa não encontrada.</p>';const o=U(u.id==c.cid?c.fid:c.cid),k=DB.cons.find(x=>x.conv==c.id&&!ARCH.includes(x.status)),C=u.type=='cliente';
return`<button class=s onclick="go('convs')">← Mensagens</button><h1>${E(o.name)}</h1><div class=w>⚠ Mantenha conversa, pagamento e entrega dentro da ConectaFreela. Isso protege você e permite análise em caso de disputa.</div>${k?`<button class=s onclick="go('con','${k.id}')">Ver contratação (${k.status})</button>`:''}
<div class=c>${c.m.map(m=>`<div class="msg ${m.f==u.id?'me':''}">${m.p?`<b>Proposta</b><br>Valor: ${R$(m.p.v)} · Prazo: ${m.p.d} dia(s)<br>${E(m.p.x)}<div class=m>Status: ${m.p.st}</div>${C&&m.p.st=='pendente'&&!k?`<button onclick="D(()=>dec('${m.id}',true))">Aceitar</button><button class=s onclick="D(()=>dec('${m.id}',false))">Recusar</button>`:''}`:E(m.x).replace(/https?:\/\/[^\s<]+/g,l=>`<a href="${l}" target=_blank rel="noopener noreferrer">${l}</a>`)}${m.a?`<div class=m>📎 ${E(m.a)} (modo teste: só o nome é registrado)</div>`:''}<div class=m>${fd(m.t)}</div></div>`).join('')||'<p class=m>Comece a conversa.</p>'}</div>
<div class=c><input id=mt placeholder="Mensagem ou link"><input id=mf type=file><button onclick="D(send)">Enviar</button>${!C?`<button class=s onclick="F.pp=!F.pp;R()">Adicionar proposta</button>`:''}</div>
${F.pp?`<div class=c><h2>Nova proposta</h2><div class=g>${inp('pv','Valor total (R$)','number')}${inp('pd','Prazo (dias)','number')}</div>${inp('px','Escopo (opcional)')}<button onclick="D(prop,'Proposta enviada.')">Enviar proposta</button><button class=s onclick="F.pp=0;R()">Cancelar</button></div>`:''}`},
pay:()=>{const k=K(A);if(!k||k.status!='Aguardando pagamento')return'<p>Nenhum pagamento pendente.</p>';return`<h1>Pagamento</h1><div class=w>MODO DE TESTE: nenhuma cobrança real é feita. Troque por um gateway real na camada de integração.</div><div class=c><p>Total a pagar: <b>${R$(k.v)}</b> · prazo ${k.days} dia(s)</p><p class=m>O valor fica retido e só é liberado ao freelancer após você confirmar a conclusão.</p><button onclick="D(()=>pay(true),'Pagamento confirmado. Serviço iniciado.')">Simular pagamento aprovado</button><button class=d onclick="D(()=>pay(false))">Simular pagamento recusado</button><button class=s onclick="D(giveUp)">Desistir</button></div>`},
cons:()=>{const u=me(),L=DB.cons.filter(k=>[k.cid,k.fid].includes(u.id));return`<h1>${u.type=='cliente'?'Minhas contratações':'Meus serviços'}</h1>${L.length?`<div class="c tw"><table><tr><th>Com</th><th>Valor</th><th>Prazo</th><th>Status</th><th></th></tr>${L.map(k=>`<tr><td>${E(U(u.id==k.cid?k.fid:k.cid).name)}</td><td>${R$(k.v)}</td><td>${k.dl?fd(k.dl):k.days+' d'}</td><td>${k.status}</td><td><button onclick="go('con','${k.id}')">Abrir</button></td></tr>`).join('')}</table></div>`:'<div class=c>Nenhuma contratação ainda.</div>'}`},
con:()=>{const k=K(A),u=me();if(!k||![k.cid,k.fid].includes(u.id))return'<p>Contratação não encontrada.</p>';const C=u.id==k.cid,f=fee(k.v),late=k.dl&&new Date(k.dl)<new Date()&&ACT.includes(k.status),rv=DB.revs.some(r=>r.k==k.id),oth=k.cx&&k.cx.by!=u.id;
return`<button class=s onclick="go('cons')">← Voltar</button><h1>Contratação <span class=k>${k.status}</span></h1>${late?'<div class=w>Prazo vencido. Combine nova data no chat ou solicite cancelamento.</div>':''}<div class=c><p>Com: <b>${E(U(C?k.fid:k.cid).name)}</b> · Prazo: ${k.dl?fd(k.dl):k.days+' dia(s)'}</p>${C?`<p>Total pago: <b>${R$(k.v)}</b></p>`:`<p>Bruto ${R$(f.g)} · comissão 10% ${R$(f.c)} · <b>líquido estimado ${R$(f.n)}</b></p>`}<p>${E(k.x)}</p><button class=s onclick="go('chat','${k.conv}')">Abrir chat</button></div>
<div class=c>${k.status=='Em andamento'&&!C?`<button onclick="D(()=>kact('fin'),'Finalização solicitada.')">Finalizar trabalho</button>`:''}${k.status=='Finalização solicitada'?(C?`<button onclick="D(()=>kact('conf'),'Serviço finalizado.')">Confirmar finalização</button><button class=s onclick="D(()=>kact('adj'))">Preciso de ajustes</button>`:'<span class=m>Aguardando confirmação do cliente. O pagamento segue retido.</span>'):''}
${k.status=='Finalizado'&&C&&!rv&&F.rv?`<h2>Avaliar freelancer (opcional)</h2><label>Estrelas<select id=rn><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label>${inp('rx','Comentário')}<button onclick="D(rev,'Avaliação registrada.')">Enviar avaliação</button><button class=s onclick="F.rv=0;R()">Não avaliar</button>`:''}${k.status=='Finalizado'&&C&&!rv&&!F.rv?'<button class=s onclick="F.rv=1;R()">Avaliar freelancer</button>':''}
${ACT.includes(k.status)?`${k.nd?`<p>Novo prazo proposto: ${k.nd.d} dia(s) ${k.nd.by!=u.id?`<button onclick="D(()=>kact('dlA'))">Aceitar</button>`:'(aguardando a outra parte)'}</p>`:`<div class=g>${inp('ndd','Novo prazo (dias a partir de hoje)','number')}</div><button class=s onclick="D(()=>kact('dl'),'Proposta enviada.')">Propor novo prazo</button>`}
${k.cx?`<div class=w>Cancelamento solicitado: ${E(k.cx.why)}</div>${oth?`<label>Destino do valor acordado<select id=cxd><option value=refund>Reembolso ao cliente</option><option value=pay>Pagamento ao freelancer</option><option value=half>Divisão 50/50</option></select></label><button onclick="D(()=>kact('cxA'),'Cancelado por acordo.')">Aceitar</button><button class=d onclick="D(()=>kact('cxC'))">Contestar (abre disputa)</button>`:'<span class=m>Aguardando resposta.</span>'}`:`${inp('cxm','Motivo do cancelamento')}<button class=d onclick="D(()=>kact('cx'),'Solicitação enviada.')">Solicitar cancelamento</button>`}`:''}</div>
<h2>Histórico</h2><div class=c>${k.h.map(h=>`<div class=m>${fd(h[0])} — ${E(h[1])}</div>`).join('')}</div>`},
fin:()=>{const u=me(),P=DB.pays.filter(p=>K(p.k)?.fid==u.id),s=f=>P.filter(f).reduce((a,p)=>a+(p.n||0),0);return`<h1>Financeiro</h1><div class=g><div class=c>Retido (líquido previsto)<h2>${R$(s(p=>p.st=='retido'))}</h2></div><div class=c>Liberado<h2>${R$(s(p=>['liberado','dividido'].includes(p.st)))}</h2></div></div><div class="c tw"><table><tr><th>Data</th><th>Bruto</th><th>Comissão</th><th>Líquido</th><th>Situação</th></tr>${P.map(p=>`<tr><td>${fd(p.t)}</td><td>${R$(p.fr??p.v)}</td><td>${R$(p.c)}</td><td>${R$(p.n)}</td><td>${p.st}</td></tr>`).join('')||'<tr><td colspan=5>Sem transações.</td></tr>'}</table></div>`},
plans:()=>{const u=me(),pc=(id,n,v,t)=>`<div class=c><h2>${n} — ${R$(v)}/mês</h2><p>${t}</p>${u?.type=='freelancer'?(u.plan==id?'<span class=k>Plano atual</span>':`<button onclick="D(()=>buy('${id}'),'Plano ativado (pagamento de teste).')">Contratar</button>`):''}</div>`;return`<h1>Planos para freelancers</h1><div class=w>Os planos dão prioridade e selo no perfil. Não são recomendação de qualidade e dependem de perfil completo e boa avaliação.</div><div class=g><div class=c><h2>Comum — grátis</h2><p>Perfil básico e propostas.</p></div>${pc('destaque','Destaque',19.9,'Selo azul e prioridade sobre perfis comuns.')}${pc('premium','Premium',39.9,'Selo dourado, "Perfil Premium" e prioridade máxima.')}</div>${u?.plan?`<button class=s onclick="D(cancelPlan,'Plano cancelado.')">Cancelar plano</button>`:''}`},
notes:()=>{const u=me(),L=DB.notes.filter(n=>n.u==u.id).reverse();setTimeout(()=>{L.forEach(n=>n.r=true);save()},300);return`<h1>Notificações</h1>${L.map(n=>`<div class=c>${E(n.x)} <span class=m>${fd(n.t)}</span></div>`).join('')||'<div class=c>Nada por aqui ainda.</div>'}`},
adm:()=>{const u=DB.users,cnt=s=>DB.cons.filter(k=>k.status==s).length,w=id=>`<input id=w_${id} placeholder="Motivo / justificativa">`;
return`<h1>Painel administrativo</h1><div class=g>${[['Usuários',u.length],['Freelancers',u.filter(x=>x.type=='freelancer').length],['Clientes',u.filter(x=>x.type=='cliente').length],['Em andamento',cnt('Em andamento')],['Disputas abertas',DB.disp.filter(d=>d.st=='aberta').length],['Assinaturas ativas',DB.subs.filter(s=>s.st=='ativa').length],['Transações',DB.pays.length]].map(([a,b])=>`<div class=c>${a}<h2>${b}</h2></div>`).join('')}</div>
<h2>Disputas</h2>${DB.disp.map(d=>{const k=K(d.k);return`<div class=c><b>${d.st}</b> · ${R$(k.v)} · pedido por ${E(U(d.by).name)}: ${E(d.why)}<br><button class=s onclick="go('adm');F.dv='${d.id}';R()">Ver registros</button>${F.dv==d.id?`<div class=m>${k.h.map(h=>E(h[1])).join(' | ')}<br>Mensagens: ${CV(k.conv).m.map(m=>E(m.x||(m.p?'[proposta]':'[anexo]'))).join(' / ')}</div>`:''}${d.st=='aberta'?`<label>Decisão<select id=d_${d.id}><option value=refund>Reembolso ao cliente</option><option value=pay>Pagamento ao freelancer</option><option value=half>Divisão proporcional</option></select></label>${w(d.id)}<button onclick="D(()=>admin('dis','${d.id}'),'Disputa encerrada.')">Registrar decisão</button>`:`<div class=m>Decisão: ${d.dec.de} — ${E(d.dec.why)}</div>`}</div>`}).join('')||'<p class=m>Sem disputas.</p>'}
<h2>Usuários</h2><div class="c tw"><table>${u.filter(x=>x.type!='admin').map(x=>`<tr><td>${E(x.name)}<br><span class=m>${x.type} · ${x.status}</span></td><td>${w(x.id)}</td><td><button class=d onclick="D(()=>admin('blk','${x.id}'))">Suspender</button><button class=s onclick="D(()=>admin('unb','${x.id}'))">Reativar</button></td></tr>`).join('')}</table></div>
<h2>Assinaturas e qualidade</h2><div class="c tw"><table>${DB.subs.map(s=>{const f=U(s.f),a=avg(s.f);return`<tr><td>${E(f.name)}</td><td>${s.pl} · ${s.st}</td><td>${stars(a)}${a&&a<=3?' <b style="color:var(--er)">análise</b>':''}</td><td><button class=s onclick="D(()=>admin('ben','${s.f}'))">Suspender benefício</button><button class=s onclick="D(()=>admin('ret','${s.f}'))">Restaurar</button></td></tr>`}).join('')||'<tr><td>Sem assinaturas.</td></tr>'}</table></div>
<h2>Pagamentos</h2><div class="c tw"><table>${DB.pays.map(p=>`<tr><td>${p.gw}</td><td>${R$(p.v)}</td><td>com. ${R$(p.c)}</td><td>${p.st}</td></tr>`).join('')||'<tr><td>Sem pagamentos.</td></tr>'}</table></div>
<h2>Avaliações denunciadas</h2>${DB.revs.filter(r=>r.rep&&!r.hid).map(r=>`<div class=c>${'★'.repeat(r.n)} ${E(r.x)}<br><button class=d onclick="D(()=>admin('hide','${r.id}'))">Ocultar</button></div>`).join('')||'<p class=m>Nenhuma.</p>'}
<h2>Auditoria</h2><div class=c>${DB.audit.slice(-10).reverse().map(a=>`<div class=m>${fd(a.t)} · ${E(a.a)} · ${E(a.d)}</div>`).join('')}</div>`}};
const P={prof:['freelancer'],opps:['freelancer'],fin:['freelancer'],reqs:['cliente'],adm:['admin'],convs:['cliente','freelancer'],chat:['cliente','freelancer'],cons:['cliente','freelancer'],con:['cliente','freelancer'],pay:['cliente'],notes:['cliente','freelancer','admin']};
function nav(){const u=me();let l=[['home','Início']];if(!u)l.push(['plans','Planos'],['login','Entrar'],['reg','Cadastrar']);else{const t=u.type;if(t=='cliente')l.push(['reqs','Solicitações'],['convs','Mensagens'],['cons','Contratações']);if(t=='freelancer')l.push(['prof','Perfil'],['opps','Oportunidades'],['convs','Mensagens'],['cons','Serviços'],['fin','Financeiro'],['plans','Planos']);if(t=='admin')l.push(['adm','Painel']);const n=DB.notes.filter(x=>x.u==u.id&&!x.r).length;l.push(['notes','Avisos'+(n?' ('+n+')':'')])}
return`<header><b>ConectaFreela</b><nav>${l.map(([v,t])=>`<a class="${V==v?'on':''}" onclick="go('${v}')">${t}</a>`).join('')}${u?`<a onclick="out()">Sair (${E(u.name.split(' ')[0])})</a>`:''}</nav></header>`}
function R(){const u=me();if(DB.me&&!u)DB.me=null;if(P[V]&&(!u||!P[V].includes(u.type))){V=u?'home':'login'}$('#app').innerHTML=nav()+`<main>${VW[V]()}</main>`}
// ---------- comunicação com a API Node.js ----------
const API_BASE = '/api';
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Não foi possível acessar a API.');
  return data;
}

async function verificarAPI() {
  const indicador = document.querySelector('#api-status');
  if (!indicador) return;
  try {
    const status = await apiRequest('/health');
    indicador.textContent = status.database
      ? 'API conectada · Neon conectado'
      : 'API online · banco não configurado';
    indicador.className = status.database ? 'ok' : 'err';
  } catch (error) {
    indicador.textContent = 'API indisponível · modo demonstração';
    indicador.className = 'err';
  }
}

(async()=>{try{DB=JSON.parse(localStorage.getItem('cf'))}catch(e){}if(!DB||!DB.users)DB=await seed();if(DB.me&&Date.now()>(DB.exp||0))DB.me=null;await restoreSession();R();save();verificarAPI();})();
// A função apiRequest pode ser usada pelas telas para consultar/enviar dados ao servidor.
