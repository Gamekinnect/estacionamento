import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { showError } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';
import { formatarDataHora, intervaloHoje } from '../utils/format.js';

async function contar(query) {
  const { count, error } = await query;
  if (error) throw error;
  return count || 0;
}

async function iniciar() {
  const perfil = await verificarAutenticacao(['proprietario']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: 'Dashboard', subtitulo: 'Resumo operacional do estacionamento' });

  const app = document.querySelector('#app');
  app.innerHTML = `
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
  `;

  try {
    const hoje = intervaloHoje();
    const [patio, mensalistas, entradasHoje, saidasHoje, recentes] = await Promise.all([
      contar(supabase.from('movimentacoes').select('id', { count: 'exact', head: true }).eq('status', 'aberta')),
      contar(supabase.from('clientes').select('id', { count: 'exact', head: true }).eq('ativo', true)),
      contar(
        supabase
          .from('movimentacoes')
          .select('id', { count: 'exact', head: true })
          .gte('data_hora_entrada', hoje.inicio)
          .lte('data_hora_entrada', hoje.fim),
      ),
      contar(
        supabase
          .from('movimentacoes')
          .select('id', { count: 'exact', head: true })
          .gte('data_hora_saida', hoje.inicio)
          .lte('data_hora_saida', hoje.fim),
      ),
      supabase
        .from('movimentacoes')
        .select('id, data_hora_entrada, status, veiculos(placa, marcas(nome), modelos(nome), clientes(nome))')
        .order('data_hora_entrada', { ascending: false })
        .limit(5),
    ]);
    if (recentes.error) throw recentes.error;

    const cards = [
      ['Veículos no pátio', patio, 'truck', 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-200'],
      ['Mensalistas ativos', mensalistas, 'user-group', 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200'],
      ['Entradas hoje', entradasHoje, 'check-circle', 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-200'],
      ['Saídas hoje', saidasHoje, 'arrow-left-on-rectangle', 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200'],
    ];

    document.querySelector('#cards').innerHTML = cards
      .map(
        ([label, value, icon, color]) => `<article class="card">
          <div class="flex items-center justify-between gap-4">
            <div><p class="text-sm text-slate-500 dark:text-slate-300">${label}</p><p class="mt-2 text-3xl font-bold">${value}</p></div>
            <div class="rounded-lg p-3 ${color}">${heroicon(icon, 'h-7 w-7')}</div>
          </div>
        </article>`,
      )
      .join('');

    document.querySelector('#recentes').innerHTML = recentes.data.length
      ? recentes.data
          .map((item) => {
            const veiculo = item.veiculos;
            return `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <td class="table-cell">${veiculo?.placa || '-'}</td>
              <td class="table-cell">${veiculo?.marcas?.nome || '-'} ${veiculo?.modelos?.nome || ''}</td>
              <td class="table-cell">${veiculo?.clientes?.nome || 'Avulso'}</td>
              <td class="table-cell">${formatarDataHora(item.data_hora_entrada)}</td>
              <td class="table-cell">${item.status === 'aberta' ? 'Aberta' : 'Encerrada'}</td>
            </tr>`;
          })
          .join('')
      : '<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há movimentações recentes.</td></tr>';
    renderHeroicons();
  } catch (error) {
    await showError('Erro ao carregar dashboard', error);
  }
}

iniciar();
