import {neon} from '@neondatabase/serverless';
import {cookies} from 'next/headers';
import {randomBytes} from 'node:crypto';
import {digest,hashPassword,verifyPassword} from '../../../lib/auth.mjs';
import {Invalid,text,key,id,date,workout,record,compare} from '../../../lib/core.mjs';
import {assist} from '../../../lib/ai.mjs';
export const runtime='nodejs';
export const maxDuration=60;
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
const fail=(msg,status=400)=>{throw new Invalid(msg,status)};
async function handler(req,{params}){try{
 const {route}=await params;const [action,target]=route;const method=req.method;
 if(route.length>2)fail('Rota não encontrada.',404);
 if(method!=='GET'){const origin=req.headers.get('origin');if(origin&&new URL(origin).host!==new URL(req.url).host)fail('Origem não permitida.',403)}
 if(!process.env.DATABASE_URL)fail('Banco não configurado. Defina DATABASE_URL.',503);
 const sql=neon(process.env.DATABASE_URL);const jar=await cookies();const token=jar.get('carga_session')?.value;
 let body={};if(method!=='GET'&&method!=='DELETE'){const raw=await req.text();if(raw.length>50000)fail('Requisição muito grande.',413);try{body=JSON.parse(raw)}catch{fail('JSON inválido.')}if(!body||typeof body!=='object'||Array.isArray(body))fail('Corpo inválido.')}
 if(action==='auth'&&method==='POST'&&['login','register'].includes(target)){
  const email=text(body.email,254).toLowerCase();const p=body.password;if(!/^\S+@\S+\.\S+$/.test(email)||typeof p!=='string'||p.length<8||p.length>128)fail('E-mail válido e senha de 8 a 128 caracteres são necessários.');let u;
  if(target==='register'){const nome=text(body.nome);[u]=await sql`INSERT INTO usuarios(nome,email,senha_hash) VALUES(${nome},${email},${hashPassword(p)}) ON CONFLICT(email) DO NOTHING RETURNING id,nome,email`;if(!u)fail('E-mail já cadastrado.',409)}else{[u]=await sql`SELECT * FROM usuarios WHERE email=${email}`;if(!u||!verifyPassword(p,u.senha_hash))fail('E-mail ou senha incorretos.',401)}
  const raw=randomBytes(32).toString('hex');await sql`INSERT INTO sessoes(token_hash,usuario_id,expira_em) VALUES(${digest(raw)},${u.id},now()+interval '7 days')`;jar.set('carga_session',raw,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:604800});return json({id:u.id,nome:u.nome,email:u.email});
 }
 if(action==='auth'&&target==='logout'&&method==='POST'){if(token)await sql`DELETE FROM sessoes WHERE token_hash=${digest(token)}`;jar.delete('carga_session');return json({ok:true})}
 const [user]=token?await sql`SELECT u.id,u.nome,u.email FROM usuarios u JOIN sessoes s ON s.usuario_id=u.id WHERE s.token_hash=${digest(token)} AND s.expira_em>now()`:[];
 if(!user)fail('Entre na sua conta.',401);const uid=user.id;
 const listWorkouts=()=>sql`SELECT t.id,t.nome,t.criado_em,coalesce(jsonb_agg(jsonb_build_object('id',te.id::text,'nome',e.nome,'series',te.series,'repeticoes',te.repeticoes) ORDER BY te.ordem) FILTER (WHERE te.id IS NOT NULL),'[]'::jsonb) AS exercicios FROM treinos t LEFT JOIN treino_exercicios te ON te.treino_id=t.id LEFT JOIN exercicios e ON e.id=te.exercicio_id WHERE t.usuario_id=${uid} GROUP BY t.id ORDER BY t.criado_em DESC,t.id DESC`;
 if(action==='me'&&method==='GET')return json(user);
 if(action==='snapshot'&&method==='GET'){
  const [treinos,exercicios,registros,resumo]=await Promise.all([listWorkouts(),sql`SELECT id,nome FROM exercicios WHERE usuario_id=${uid} ORDER BY nome`,sql`SELECT r.id,e.nome AS exercicio,r.data_treino::text,r.serie,r.repeticoes,r.carga FROM registros r JOIN exercicios e ON e.id=r.exercicio_id WHERE r.usuario_id=${uid} ORDER BY r.data_treino DESC,r.id DESC LIMIT 300`,sql`SELECT count(DISTINCT data_treino)::int AS dias,count(*)::int AS series,coalesce(sum(carga*repeticoes),0) AS volume FROM registros WHERE usuario_id=${uid}`]);return json({treinos,exercicios,registros,resumo:resumo[0]});
 }
 if(action==='treinos'&&method==='POST'&&!target){const w=workout(body);const items=JSON.stringify(w.exercicios.map((e,i)=>({...e,chave:key(e.nome),ordem:i+1})));const [t]=await sql`WITH dados AS (SELECT * FROM jsonb_to_recordset(${items}::jsonb) AS x(nome text,chave text,series int,repeticoes int,ordem int)), ex AS (INSERT INTO exercicios(usuario_id,nome,chave) SELECT ${uid},nome,chave FROM (SELECT DISTINCT ON (chave) nome,chave FROM dados ORDER BY chave,ordem) z ON CONFLICT(usuario_id,chave) DO UPDATE SET chave=excluded.chave RETURNING id,chave), tr AS (INSERT INTO treinos(usuario_id,nome) VALUES(${uid},${w.nome}) RETURNING id), ins AS (INSERT INTO treino_exercicios(usuario_id,treino_id,exercicio_id,series,repeticoes,ordem) SELECT ${uid},tr.id,ex.id,d.series,d.repeticoes,d.ordem FROM dados d JOIN ex USING(chave) CROSS JOIN tr RETURNING id) SELECT tr.id FROM tr`;return json(t,201)}
 if(action==='treinos'&&target&&['PATCH','DELETE'].includes(method)){const tid=id(target);const [t]=await sql`SELECT id FROM treinos WHERE id=${tid} AND usuario_id=${uid}`;if(!t)fail('Treino não encontrado.',404);
  if(method==='DELETE'){await sql`DELETE FROM treinos WHERE id=${tid} AND usuario_id=${uid}`;return json({ok:true})}
  const w=workout(body);const items=JSON.stringify(w.exercicios.map((e,i)=>({...e,chave:key(e.nome),ordem:i+1})));await sql.transaction([sql`UPDATE treinos SET nome=${w.nome} WHERE id=${tid} AND usuario_id=${uid}`,sql`DELETE FROM treino_exercicios WHERE treino_id=${tid} AND usuario_id=${uid}`,sql`INSERT INTO exercicios(usuario_id,nome,chave) SELECT ${uid},nome,chave FROM (SELECT DISTINCT ON (chave) nome,chave FROM jsonb_to_recordset(${items}::jsonb) AS x(nome text,chave text,ordem int) ORDER BY chave,ordem) z ON CONFLICT(usuario_id,chave) DO NOTHING`,sql`INSERT INTO treino_exercicios(usuario_id,treino_id,exercicio_id,series,repeticoes,ordem) SELECT ${uid},${tid},e.id,d.series,d.repeticoes,d.ordem FROM jsonb_to_recordset(${items}::jsonb) AS d(chave text,series int,repeticoes int,ordem int) JOIN exercicios e ON e.chave=d.chave AND e.usuario_id=${uid}`]);return json({ok:true});
 }
 if(action==='registros'&&method==='POST'&&!target){const r=record(body);const rows=JSON.stringify(r.series.map((s,i)=>({...s,serie:i+1})));await sql`WITH ex AS (INSERT INTO exercicios(usuario_id,nome,chave) VALUES(${uid},${r.exercicio},${key(r.exercicio)}) ON CONFLICT(usuario_id,chave) DO UPDATE SET chave=excluded.chave RETURNING id) INSERT INTO registros(usuario_id,exercicio_id,data_treino,serie,repeticoes,carga) SELECT ${uid},ex.id,${r.data_treino}::date,d.serie,d.repeticoes,d.carga FROM ex CROSS JOIN jsonb_to_recordset(${rows}::jsonb) AS d(serie int,repeticoes int,carga numeric)`;return json({ok:true},201)}
 if(action==='registros'&&target&&method==='DELETE'){const r=await sql`DELETE FROM registros WHERE id=${id(target)} AND usuario_id=${uid} RETURNING id`;if(!r.length)fail('Registro não encontrado.',404);return json({ok:true})}
 if(action==='evolucao'&&target&&method==='GET'){const eid=id(target);const [e]=await sql`SELECT nome FROM exercicios WHERE id=${eid} AND usuario_id=${uid}`;if(!e)fail('Exercício não encontrado.',404);const [dias,melhor]=await Promise.all([sql`SELECT data_treino::text, max(carga) AS carga, sum(carga*repeticoes) AS volume, count(*)::int AS series FROM registros WHERE usuario_id=${uid} AND exercicio_id=${eid} GROUP BY data_treino ORDER BY data_treino`,sql`SELECT carga,repeticoes,data_treino::text FROM registros WHERE usuario_id=${uid} AND exercicio_id=${eid} ORDER BY carga DESC,repeticoes DESC,data_treino DESC LIMIT 1`]);return json({exercicio:e.nome,dias,melhor:melhor[0]||null})}
 if(action==='assistente'&&method==='POST'&&!target){const prompt=text(body.prompt,1200),hoje=date(body.hoje);const [catalogo,fichas]=await Promise.all([sql`SELECT nome FROM exercicios WHERE usuario_id=${uid} ORDER BY id DESC LIMIT 150`,listWorkouts()]);const result=await assist(prompt,{exercicios:catalogo.map(e=>e.nome),fichas:fichas.slice(0,15).map(({nome,exercicios})=>({nome,exercicios:exercicios.map(({nome,series,repeticoes})=>({nome,series,repeticoes}))}))});
  if(['comparacao','registro','historico'].includes(result.acao)){
   if(result.acao==='historico'&&result.exercicio.toLowerCase()==='todos'){const dados=await sql`SELECT e.nome AS exercicio,count(*)::int AS series,min(r.data_treino)::text AS primeiro_dia,max(r.data_treino)::text AS ultimo_dia,max(r.carga) AS recorde FROM registros r JOIN exercicios e ON e.id=r.exercicio_id WHERE r.usuario_id=${uid} GROUP BY e.nome ORDER BY e.nome`;return json({...result,mensagem:'Resumo calculado a partir dos seus registros.',historico:dados})}
   const [ex]=await sql`SELECT id,nome FROM exercicios WHERE usuario_id=${uid} AND chave=${key(result.exercicio)}`;if(ex)result.exercicio=ex.nome;
   if(result.acao==='historico'){const hist=ex?await sql`SELECT data_treino::text,max(carga) AS carga,sum(carga*repeticoes) AS volume FROM registros WHERE usuario_id=${uid} AND exercicio_id=${ex.id} GROUP BY data_treino ORDER BY data_treino DESC LIMIT 30`:[];return json({...result,mensagem:hist.length?'Últimos dias registrados para este exercício.':'Ainda não há registros para este exercício.',historico:hist})}
   const [prior]=ex?await sql`SELECT carga,repeticoes,data_treino::text FROM registros WHERE usuario_id=${uid} AND exercicio_id=${ex.id} AND data_treino<=${hoje}::date ORDER BY data_treino DESC,id DESC LIMIT 1`:[];
   const comparison=compare(result.carga,prior);const [best]=ex?await sql`SELECT max(carga) AS carga FROM registros WHERE usuario_id=${uid} AND exercicio_id=${ex.id}`:[];return json({...result,mensagem:prior?'Comparação com a última série registrada deste exercício. Carga isolada não mede todo o desempenho.':'Ainda não há uma série anterior deste exercício para comparar.',comparacao:comparison,recorde:best?.carga??null});
  }
  return json(result);
 }
 return json({erro:'Rota não encontrada.'},404);
 }catch(e){if(!(e instanceof Invalid))console.error('Falha interna',e.code||e.name);return json({erro:e instanceof Invalid?e.message:'Falha no servidor. Confira a conexão do banco e tente novamente.'},e instanceof Invalid?e.status:500)}}
export {handler as GET,handler as POST,handler as PATCH,handler as DELETE};
