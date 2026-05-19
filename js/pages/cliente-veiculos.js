import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { showError } from '../ui/alerts.js';

async function iniciar() {
  const perfil = await verificarAutenticacao(['cliente']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: 'Meus veículos', subtitulo: 'Veículos vinculados ao seu cadastro', area: 'cliente' });
  document.querySelector('#app').innerHTML = `
    <section class="card">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px]">
          <thead class="table-head"><tr><th class="px-4 py-3">Placa</th><th class="px-4 py-3">Marca</th><th class="px-4 py-3">Modelo</th><th class="px-4 py-3">Cor</th><th class="px-4 py-3">Situação</th></tr></thead>
          <tbody id="linhas"></tbody>
        </table>
      </div>
    </section>`;
  try {
    const { data: cliente, error: erroCliente } = await supabase.from('clientes').select('id').eq('user_id', perfil.user_id).single();
    if (erroCliente) throw erroCliente;
    const { data, error } = await supabase
      .from('veiculos')
      .select('placa, cor, ativo, marcas(nome), modelos(nome)')
      .eq('cliente_id', cliente.id)
      .order('placa');
    if (error) throw error;
    document.querySelector('#linhas').innerHTML = data.length
      ? data.map((item) => `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60"><td class="table-cell">${item.placa}</td><td class="table-cell">${item.marcas?.nome || '-'}</td><td class="table-cell">${item.modelos?.nome || '-'}</td><td class="table-cell">${item.cor || '-'}</td><td class="table-cell">${item.ativo ? 'Ativo' : 'Inativo'}</td></tr>`).join('')
      : '<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há veículos vinculados ao seu cadastro.</td></tr>';
  } catch (error) {
    await showError('Erro ao carregar veículos', error);
  }
}

iniciar();
