import{v as y,s as w}from"./auth-D227RLIW.js";import{m as E}from"./layout-BWpCkvvH.js";import{s}from"./icons-Ct5r0s6X.js";import{f as _}from"./format-BE35trmn.js";const r=10;async function q(){const c=await y(["proprietario"]);if(!c)return;E({perfil:c,titulo:"Pátio",subtitulo:"Veículos atualmente estacionados"});const a={pagina:1,total:0};document.querySelector("#app").innerHTML=`
    <section class="card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[840px]">
          <thead class="table-head"><tr><th class="px-4 py-3">Placa</th><th class="px-4 py-3">Marca</th><th class="px-4 py-3">Modelo</th><th class="px-4 py-3">Cliente</th><th class="px-4 py-3">Tipo</th><th class="px-4 py-3">Entrada</th></tr></thead>
          <tbody id="linhas"></tbody>
        </table>
      </div>
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p id="pagina-info" class="text-sm text-slate-500 dark:text-slate-300"></p>
        <div class="flex gap-2"><button id="anterior" class="btn-secondary">Anterior</button><button id="proxima" class="btn-secondary">Próxima</button></div>
      </div>
    </section>
  `;async function o(){const t=(a.pagina-1)*r,f=t+r-1,{data:l,error:n,count:g}=await w.from("movimentacoes").select("id, data_hora_entrada, veiculos(placa, tipo_cliente, marcas(nome), modelos(nome), clientes(nome))",{count:"exact"}).eq("status","aberta").order("data_hora_entrada",{ascending:!0}).range(t,f);if(n)throw n;a.total=g||0,document.querySelector("#linhas").innerHTML=l.length?l.map(e=>{var d,p,u,m,h,b,v,x;return`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <td class="table-cell">${((d=e.veiculos)==null?void 0:d.placa)||"-"}</td>
            <td class="table-cell">${((u=(p=e.veiculos)==null?void 0:p.marcas)==null?void 0:u.nome)||"-"}</td>
            <td class="table-cell">${((h=(m=e.veiculos)==null?void 0:m.modelos)==null?void 0:h.nome)||"-"}</td>
            <td class="table-cell">${((v=(b=e.veiculos)==null?void 0:b.clientes)==null?void 0:v.nome)||"Avulso"}</td>
            <td class="table-cell">${((x=e.veiculos)==null?void 0:x.tipo_cliente)==="mensalista"?"Mensalista":"Avulso"}</td>
            <td class="table-cell">${_(e.data_hora_entrada)}</td>
          </tr>`}).join(""):'<tr><td class="table-cell text-center text-slate-500" colspan="6">Não há veículos no pátio.</td></tr>';const i=Math.max(Math.ceil(a.total/r),1);document.querySelector("#pagina-info").textContent=`Página ${a.pagina} de ${i}`,document.querySelector("#anterior").disabled=a.pagina<=1,document.querySelector("#proxima").disabled=a.pagina>=i}document.querySelector("#anterior").addEventListener("click",()=>{a.pagina-=1,o().catch(t=>s("Erro ao carregar pátio",t))}),document.querySelector("#proxima").addEventListener("click",()=>{a.pagina+=1,o().catch(t=>s("Erro ao carregar pátio",t))}),o().catch(t=>s("Erro ao carregar pátio",t))}q();
