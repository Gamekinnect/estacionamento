import{v as $,s as w}from"./auth-D227RLIW.js";import{m as L}from"./layout-BWpCkvvH.js";import{s as r}from"./icons-Ct5r0s6X.js";import{n as P,f as E,a as k}from"./format-BE35trmn.js";const i=10;async function A({area:c="proprietario",clienteId:n=null}={}){const d=await $([c==="cliente"?"cliente":"proprietario"]);if(!d)return;L({perfil:d,titulo:c==="cliente"?"Meu histórico":"Histórico",subtitulo:"Consulta de movimentações abertas e encerradas",area:c});const e={pagina:1,total:0};document.querySelector("#app").innerHTML=`
    <section class="card">
      <form id="filtros" class="mb-4 grid gap-3 md:grid-cols-4">
        <label><span class="label">Placa</span><input name="placa" class="input mt-1" /></label>
        <label><span class="label">Início</span><input name="inicio" type="date" class="input mt-1" /></label>
        <label><span class="label">Fim</span><input name="fim" type="date" class="input mt-1" /></label>
        <label><span class="label">Status</span><select name="status" class="input mt-1"><option value="">Todos</option><option value="aberta">Aberta</option><option value="encerrada">Encerrada</option></select></label>
        <div class="md:col-span-4 flex gap-2"><button class="btn-primary" type="submit">Filtrar</button><button class="btn-secondary" id="limpar" type="button">Limpar</button></div>
      </form>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[920px]">
          <thead class="table-head"><tr><th class="px-4 py-3">Placa</th><th class="px-4 py-3">Veículo</th><th class="px-4 py-3">Cliente</th><th class="px-4 py-3">Entrada</th><th class="px-4 py-3">Saída</th><th class="px-4 py-3">Valor</th><th class="px-4 py-3">Status</th></tr></thead>
          <tbody id="linhas"></tbody>
        </table>
      </div>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p id="pagina-info" class="text-sm text-slate-500 dark:text-slate-300"></p>
        <div class="flex gap-2"><button id="anterior" class="btn-secondary">Anterior</button><button id="proxima" class="btn-secondary">Próxima</button></div>
      </div>
    </section>
  `;async function s(){const a=new FormData(document.querySelector("#filtros")),l=(e.pagina-1)*i,S=l+i-1;let t=w.from("movimentacoes").select("id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos!inner(placa, clientes(nome), marcas(nome), modelos(nome))",{count:"exact"});const p=P(a.get("placa"));p&&(t=t.ilike("veiculos.placa",`%${p}%`)),a.get("status")&&(t=t.eq("status",a.get("status"))),a.get("inicio")&&(t=t.gte("data_hora_entrada",`${a.get("inicio")}T00:00:00`)),a.get("fim")&&(t=t.lte("data_hora_entrada",`${a.get("fim")}T23:59:59`)),n&&(t=t.eq("veiculos.cliente_id",n));const{data:u,error:m,count:q}=await t.order("data_hora_entrada",{ascending:!1}).range(l,S);if(m)throw m;e.total=q||0,document.querySelector("#linhas").innerHTML=u.length?u.map(o=>{var h,f,g,v,y,x,_;return`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <td class="table-cell">${((h=o.veiculos)==null?void 0:h.placa)||"-"}</td>
            <td class="table-cell">${((g=(f=o.veiculos)==null?void 0:f.marcas)==null?void 0:g.nome)||"-"} ${((y=(v=o.veiculos)==null?void 0:v.modelos)==null?void 0:y.nome)||""}</td>
            <td class="table-cell">${((_=(x=o.veiculos)==null?void 0:x.clientes)==null?void 0:_.nome)||"Avulso"}</td>
            <td class="table-cell">${E(o.data_hora_entrada)}</td>
            <td class="table-cell">${E(o.data_hora_saida)}</td>
            <td class="table-cell">${k(o.valor_cobrado)}</td>
            <td class="table-cell">${o.status==="aberta"?"Aberta":"Encerrada"}</td>
          </tr>`}).join(""):'<tr><td class="table-cell text-center text-slate-500" colspan="7">Não há movimentações para os filtros atuais.</td></tr>';const b=Math.max(Math.ceil(e.total/i),1);document.querySelector("#pagina-info").textContent=`Página ${e.pagina} de ${b}`,document.querySelector("#anterior").disabled=e.pagina<=1,document.querySelector("#proxima").disabled=e.pagina>=b}document.querySelector("#filtros").addEventListener("submit",a=>{a.preventDefault(),e.pagina=1,s().catch(l=>r("Erro ao carregar histórico",l))}),document.querySelector("#limpar").addEventListener("click",()=>{document.querySelector("#filtros").reset(),e.pagina=1,s().catch(a=>r("Erro ao carregar histórico",a))}),document.querySelector("#anterior").addEventListener("click",()=>{e.pagina-=1,s().catch(a=>r("Erro ao carregar histórico",a))}),document.querySelector("#proxima").addEventListener("click",()=>{e.pagina+=1,s().catch(a=>r("Erro ao carregar histórico",a))}),s().catch(a=>r("Erro ao carregar histórico",a))}window.location.pathname.includes("/pages/historico.html")&&A();export{A as m};
