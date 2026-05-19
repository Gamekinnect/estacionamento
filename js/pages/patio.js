import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { showError } from '../ui/alerts.js';
import { formatarDataHora } from '../utils/format.js';

const PAGE_SIZE = 10;

async function iniciar() {
  const perfil = await verificarAutenticacao(['proprietario']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: 'Pátio', subtitulo: 'Veículos atualmente estacionados' });
  const estado = { pagina: 1, total: 0 };
  document.querySelector('#app').innerHTML = `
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
  `;

  async function carregar() {
    const inicio = (estado.pagina - 1) * PAGE_SIZE;
    const fim = inicio + PAGE_SIZE - 1;
    const { data, error, count } = await supabase
      .from('movimentacoes')
      .select('id, data_hora_entrada, veiculos(placa, tipo_cliente, marcas(nome), modelos(nome), clientes(nome))', { count: 'exact' })
      .eq('status', 'aberta')
      .order('data_hora_entrada', { ascending: true })
      .range(inicio, fim);
    if (error) throw error;
    estado.total = count || 0;
    document.querySelector('#linhas').innerHTML = data.length
      ? data
          .map((item) => `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <td class="table-cell">${item.veiculos?.placa || '-'}</td>
            <td class="table-cell">${item.veiculos?.marcas?.nome || '-'}</td>
            <td class="table-cell">${item.veiculos?.modelos?.nome || '-'}</td>
            <td class="table-cell">${item.veiculos?.clientes?.nome || 'Avulso'}</td>
            <td class="table-cell">${item.veiculos?.tipo_cliente === 'mensalista' ? 'Mensalista' : 'Avulso'}</td>
            <td class="table-cell">${formatarDataHora(item.data_hora_entrada)}</td>
          </tr>`)
          .join('')
      : '<tr><td class="table-cell text-center text-slate-500" colspan="6">Não há veículos no pátio.</td></tr>';
    const totalPaginas = Math.max(Math.ceil(estado.total / PAGE_SIZE), 1);
    document.querySelector('#pagina-info').textContent = `Página ${estado.pagina} de ${totalPaginas}`;
    document.querySelector('#anterior').disabled = estado.pagina <= 1;
    document.querySelector('#proxima').disabled = estado.pagina >= totalPaginas;
  }

  document.querySelector('#anterior').addEventListener('click', () => {
    estado.pagina -= 1;
    carregar().catch((error) => showError('Erro ao carregar pátio', error));
  });
  document.querySelector('#proxima').addEventListener('click', () => {
    estado.pagina += 1;
    carregar().catch((error) => showError('Erro ao carregar pátio', error));
  });
  carregar().catch((error) => showError('Erro ao carregar pátio', error));
}

iniciar();
