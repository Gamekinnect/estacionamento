import{v as L,s as l}from"./auth-D227RLIW.js";import{m as k}from"./layout-BWpCkvvH.js";import{h as f,s as c,r as A,t as y,c as j}from"./icons-Ct5r0s6X.js";const p=10;async function M(a){const m=await L(["proprietario"]);if(!m)return;k({perfil:m,titulo:a.titulo,subtitulo:a.subtitulo});const s={pagina:1,total:0,editando:null,opcoes:{}},h=document.querySelector("#app");h.innerHTML=`
    <section class="grid gap-6 xl:grid-cols-[minmax(280px,420px)_1fr]">
      <form id="form-crud" class="card space-y-4">
        <h2 class="text-base font-bold">${a.formTitulo}</h2>
        <div id="campos" class="space-y-4"></div>
        <div class="flex flex-wrap gap-2">
          <button class="btn-primary" type="submit">${f("check-circle")} Salvar</button>
          <button class="btn-secondary" id="btn-limpar" type="button">Limpar</button>
        </div>
      </form>
      <section class="card">
        <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-base font-bold">Registros</h2>
            <p class="text-sm text-slate-500 dark:text-slate-300">Gerencie os dados cadastrados.</p>
          </div>
          <label class="block sm:w-72">
            <span class="label">Buscar</span>
            <input id="busca" class="input mt-1" placeholder="Digite para filtrar" />
          </label>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[720px]">
            <thead class="table-head"><tr id="cabecalho"></tr></thead>
            <tbody id="linhas"></tbody>
          </table>
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p id="pagina-info" class="text-sm text-slate-500 dark:text-slate-300"></p>
          <div class="flex gap-2">
            <button id="anterior" class="btn-secondary" type="button">Anterior</button>
            <button id="proxima" class="btn-secondary" type="button">Próxima</button>
          </div>
        </div>
      </section>
    </section>
  `;async function x(){for(const t of a.campos.filter(o=>o.tipo==="select"&&!o.opcoes)){const{data:o,error:e}=await l.from(t.tabela).select(t.select).order(t.ordem||"nome");if(e)throw e;s.opcoes[t.nome]=o||[]}}function w(){document.querySelector("#campos").innerHTML=a.campos.map(t=>{if(t.tipo==="select"){const o=(t.opcoes||s.opcoes[t.nome]||[]).map(e=>`<option value="${e.id}">${t.rotuloOpcao(e)}</option>`).join("");return`<label class="block"><span class="label">${t.label}</span><select name="${t.nome}" class="input mt-1" ${t.obrigatorio?"required":""}><option value="">Selecione</option>${o}</select></label>`}return`<label class="block"><span class="label">${t.label}</span><input name="${t.nome}" type="${t.tipo||"text"}" class="input mt-1" ${t.obrigatorio?"required":""} /></label>`}).join("")}function b(){s.editando=null,document.querySelector("#form-crud").reset()}async function d(){const t=(s.pagina-1)*p,o=t+p-1,e=document.querySelector("#busca").value.trim();let r=l.from(a.tabela).select(a.selectLista,{count:"exact"});e&&a.campoBusca&&(r=r.ilike(a.campoBusca,`%${e}%`)),r=r.order(a.ordem||"id",{ascending:a.crescente??!0}).range(t,o);const{data:i,error:n,count:S}=await r;if(n)throw n;s.total=S||0,document.querySelector("#cabecalho").innerHTML=a.colunas.map(u=>`<th class="px-4 py-3">${u.label}</th>`).join("")+'<th class="px-4 py-3">Ações</th>',document.querySelector("#linhas").innerHTML=i.length?i.map(u=>`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
              ${a.colunas.map(E=>`<td class="table-cell">${E.valor(u)}</td>`).join("")}
              <td class="table-cell">
                <div class="flex gap-2">
                  <button class="btn-secondary !px-3" data-editar="${u.id}" type="button">${f("pencil-square","h-4 w-4")} Editar</button>
                  ${a.campoAtivo?`<button class="btn-danger !px-3" data-status="${u.id}" type="button">${u[a.campoAtivo]?"Inativar":"Reativar"}</button>`:""}
                </div>
              </td>
            </tr>`).join(""):`<tr><td class="table-cell text-center text-slate-500" colspan="${a.colunas.length+1}">Não há registros para os filtros atuais.</td></tr>`;const v=Math.max(Math.ceil(s.total/p),1);document.querySelector("#pagina-info").textContent=`Página ${s.pagina} de ${v}`,document.querySelector("#anterior").disabled=s.pagina<=1,document.querySelector("#proxima").disabled=s.pagina>=v,A()}async function $(t){t.preventDefault();const o=new FormData(t.currentTarget),e={};for(const i of a.campos){const n=String(o.get(i.nome)||"").trim();if(i.obrigatorio&&!n){await c("Campo obrigatório",`Informe ${i.label.toLowerCase()}.`);return}e[i.nome]=i.normalizar?i.normalizar(n):n}a.antesSalvar&&await a.antesSalvar(e,s.editando);const r=s.editando?await l.from(a.tabela).update(e).eq("id",s.editando):await l.from(a.tabela).insert(e);if(r.error)throw r.error;await y("success","Registro salvo com sucesso."),b(),await d()}async function g(t){const{data:o,error:e}=await l.from(a.tabela).select(a.selectEdicao||"*").eq("id",t).single();if(e)throw e;s.editando=t;for(const r of a.campos){const i=document.querySelector(`[name="${r.nome}"]`);i&&(i.value=o[r.nome]??"")}}async function q(t){const{data:o,error:e}=await l.from(a.tabela).select(`id, ${a.campoAtivo}`).eq("id",t).single();if(e)throw e;const r=!o[a.campoAtivo];if(!(await j(r?"Reativar registro?":"Inativar registro?",r?"O registro voltará a ficar disponível.":"O registro deixará de aparecer como ativo.",r?"Reativar":"Inativar")).isConfirmed)return;const n=await l.from(a.tabela).update({[a.campoAtivo]:r}).eq("id",t);if(n.error)throw n.error;await y("success",r?"Registro reativado.":"Registro inativado."),await d()}try{await x(),w(),await d()}catch(t){await c("Erro ao carregar dados",t)}document.querySelector("#form-crud").addEventListener("submit",t=>$(t).catch(o=>c("Erro ao salvar",o))),document.querySelector("#btn-limpar").addEventListener("click",b),document.querySelector("#busca").addEventListener("input",()=>{s.pagina=1,d().catch(t=>c("Erro ao buscar",t))}),document.querySelector("#anterior").addEventListener("click",()=>{s.pagina-=1,d().catch(t=>c("Erro ao paginar",t))}),document.querySelector("#proxima").addEventListener("click",()=>{s.pagina+=1,d().catch(t=>c("Erro ao paginar",t))}),document.querySelector("#linhas").addEventListener("click",t=>{var r,i;const o=(r=t.target.closest("[data-editar]"))==null?void 0:r.dataset.editar,e=(i=t.target.closest("[data-status]"))==null?void 0:i.dataset.status;o&&g(o).catch(n=>c("Erro ao editar",n)),e&&q(e).catch(n=>c("Erro ao alterar status",n))})}export{M as i};
