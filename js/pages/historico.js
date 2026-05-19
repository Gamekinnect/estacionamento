import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { showError } from '../ui/alerts.js';
import { formatarDataHora, formatarMoeda, normalizarPlaca } from '../utils/format.js';

const PAGE_SIZE = 10;

export async function montarHistorico({ area = 'proprietario', clienteId = null } = {}) {
  const perfil = await verificarAutenticacao([area === 'cliente' ? 'cliente' : 'proprietario']);
  if (!perfil) return;
  montarLayout({
    perfil,
    titulo: area === 'cliente' ? 'Meu histórico' : 'Histórico',
    subtitulo: 'Consulta de movimentações abertas e encerradas',
    area,
  });
  const estado = { pagina: 1, total: 0 };
  document.querySelector('#app').innerHTML = `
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
  `;

  async function carregar() {
    const form = new FormData(document.querySelector('#filtros'));
    const inicio = (estado.pagina - 1) * PAGE_SIZE;
    const fim = inicio + PAGE_SIZE - 1;
    let query = supabase
      .from('movimentacoes')
      .select('id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos!inner(placa, clientes(nome), marcas(nome), modelos(nome))', { count: 'exact' });
    const placa = normalizarPlaca(form.get('placa'));
    if (placa) query = query.ilike('veiculos.placa', `%${placa}%`);
    if (form.get('status')) query = query.eq('status', form.get('status'));
    if (form.get('inicio')) query = query.gte('data_hora_entrada', `${form.get('inicio')}T00:00:00`);
    if (form.get('fim')) query = query.lte('data_hora_entrada', `${form.get('fim')}T23:59:59`);
    if (clienteId) query = query.eq('veiculos.cliente_id', clienteId);
    const { data, error, count } = await query.order('data_hora_entrada', { ascending: false }).range(inicio, fim);
    if (error) throw error;
    estado.total = count || 0;
    document.querySelector('#linhas').innerHTML = data.length
      ? data
          .map((item) => `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
            <td class="table-cell">${item.veiculos?.placa || '-'}</td>
            <td class="table-cell">${item.veiculos?.marcas?.nome || '-'} ${item.veiculos?.modelos?.nome || ''}</td>
            <td class="table-cell">${item.veiculos?.clientes?.nome || 'Avulso'}</td>
            <td class="table-cell">${formatarDataHora(item.data_hora_entrada)}</td>
            <td class="table-cell">${formatarDataHora(item.data_hora_saida)}</td>
            <td class="table-cell">${formatarMoeda(item.valor_cobrado)}</td>
            <td class="table-cell">${item.status === 'aberta' ? 'Aberta' : 'Encerrada'}</td>
          </tr>`)
          .join('')
      : '<tr><td class="table-cell text-center text-slate-500" colspan="7">Não há movimentações para os filtros atuais.</td></tr>';
    const totalPaginas = Math.max(Math.ceil(estado.total / PAGE_SIZE), 1);
    document.querySelector('#pagina-info').textContent = `Página ${estado.pagina} de ${totalPaginas}`;
    document.querySelector('#anterior').disabled = estado.pagina <= 1;
    document.querySelector('#proxima').disabled = estado.pagina >= totalPaginas;
  }

  document.querySelector('#filtros').addEventListener('submit', (event) => {
    event.preventDefault();
    estado.pagina = 1;
    carregar().catch((error) => showError('Erro ao carregar histórico', error));
  });
  document.querySelector('#limpar').addEventListener('click', () => {
    document.querySelector('#filtros').reset();
    estado.pagina = 1;
    carregar().catch((error) => showError('Erro ao carregar histórico', error));
  });
  document.querySelector('#anterior').addEventListener('click', () => {
    estado.pagina -= 1;
    carregar().catch((error) => showError('Erro ao carregar histórico', error));
  });
  document.querySelector('#proxima').addEventListener('click', () => {
    estado.pagina += 1;
    carregar().catch((error) => showError('Erro ao carregar histórico', error));
  });
  carregar().catch((error) => showError('Erro ao carregar histórico', error));
}

if (window.location.pathname.includes('/pages/historico.html')) {
  montarHistorico();
}
