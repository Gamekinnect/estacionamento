import{v as d,s as i}from"./auth-D227RLIW.js";import{m as n}from"./layout-BWpCkvvH.js";import{s as u}from"./icons-Ct5r0s6X.js";async function h(){const t=await d(["cliente"]);if(t){n({perfil:t,titulo:"Meus veículos",subtitulo:"Veículos vinculados ao seu cadastro",area:"cliente"}),document.querySelector("#app").innerHTML=`
    <section class="card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px]">
          <thead class="table-head"><tr><th class="px-4 py-3">Placa</th><th class="px-4 py-3">Marca</th><th class="px-4 py-3">Modelo</th><th class="px-4 py-3">Cor</th><th class="px-4 py-3">Situação</th></tr></thead>
          <tbody id="linhas"></tbody>
        </table>
      </div>
    </section>`;try{const{data:e,error:s}=await i.from("clientes").select("id").eq("user_id",t.user_id).single();if(s)throw s;const{data:l,error:o}=await i.from("veiculos").select("placa, cor, ativo, marcas(nome), modelos(nome)").eq("cliente_id",e.id).order("placa");if(o)throw o;document.querySelector("#linhas").innerHTML=l.length?l.map(a=>{var c,r;return`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60"><td class="table-cell">${a.placa}</td><td class="table-cell">${((c=a.marcas)==null?void 0:c.nome)||"-"}</td><td class="table-cell">${((r=a.modelos)==null?void 0:r.nome)||"-"}</td><td class="table-cell">${a.cor||"-"}</td><td class="table-cell">${a.ativo?"Ativo":"Inativo"}</td></tr>`}).join(""):'<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há veículos vinculados ao seu cadastro.</td></tr>'}catch(e){await u("Erro ao carregar veículos",e)}}}h();
