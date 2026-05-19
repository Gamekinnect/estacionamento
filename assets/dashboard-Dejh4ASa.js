import{v as x,s as r}from"./auth-D227RLIW.js";import{m as f}from"./layout-BWpCkvvH.js";import{h as g,r as v,s as y}from"./icons-Ct5r0s6X.js";import{i as _,f as w}from"./format-BE35trmn.js";async function d(s){const{count:n,error:t}=await s;if(t)throw t;return n||0}async function k(){const s=await x(["proprietario"]);if(!s)return;f({perfil:s,titulo:"Dashboard",subtitulo:"Resumo operacional do estacionamento"});const n=document.querySelector("#app");n.innerHTML=`
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" id="cards"></section>
    <section class="card mt-6">
      <h2 class="mb-4 text-base font-bold">Movimentações recentes</h2>
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px]">
          <thead class="table-head">
            <tr><th class="px-4 py-3">Placa</th><th class="px-4 py-3">Veículo</th><th class="px-4 py-3">Cliente</th><th class="px-4 py-3">Entrada</th><th class="px-4 py-3">Status</th></tr>
          </thead>
          <tbody id="recentes"></tbody>
        </table>
      </div>
    </section>
  `;try{const t=_(),[m,p,h,u,o]=await Promise.all([d(r.from("movimentacoes").select("id",{count:"exact",head:!0}).eq("status","aberta")),d(r.from("clientes").select("id",{count:"exact",head:!0}).eq("ativo",!0)),d(r.from("movimentacoes").select("id",{count:"exact",head:!0}).gte("data_hora_entrada",t.inicio).lte("data_hora_entrada",t.fim)),d(r.from("movimentacoes").select("id",{count:"exact",head:!0}).gte("data_hora_saida",t.inicio).lte("data_hora_saida",t.fim)),r.from("movimentacoes").select("id, data_hora_entrada, status, veiculos(placa, marcas(nome), modelos(nome), clientes(nome))").order("data_hora_entrada",{ascending:!1}).limit(5)]);if(o.error)throw o.error;const b=[["Veículos no pátio",m,"truck","bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-200"],["Mensalistas ativos",p,"user-group","bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200"],["Entradas hoje",h,"check-circle","bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-200"],["Saídas hoje",u,"arrow-left-on-rectangle","bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200"]];document.querySelector("#cards").innerHTML=b.map(([e,a,c,l])=>`<article class="card">
          <div class="flex items-center justify-between gap-4">
            <div><p class="text-sm text-slate-500 dark:text-slate-300">${e}</p><p class="mt-2 text-3xl font-bold">${a}</p></div>
            <div class="rounded-lg p-3 ${l}">${g(c,"h-7 w-7")}</div>
          </div>
        </article>`).join(""),document.querySelector("#recentes").innerHTML=o.data.length?o.data.map(e=>{var c,l,i;const a=e.veiculos;return`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <td class="table-cell">${(a==null?void 0:a.placa)||"-"}</td>
              <td class="table-cell">${((c=a==null?void 0:a.marcas)==null?void 0:c.nome)||"-"} ${((l=a==null?void 0:a.modelos)==null?void 0:l.nome)||""}</td>
              <td class="table-cell">${((i=a==null?void 0:a.clientes)==null?void 0:i.nome)||"Avulso"}</td>
              <td class="table-cell">${w(e.data_hora_entrada)}</td>
              <td class="table-cell">${e.status==="aberta"?"Aberta":"Encerrada"}</td>
            </tr>`}).join(""):'<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há movimentações recentes.</td></tr>',v()}catch(t){await y("Erro ao carregar dashboard",t)}}k();
