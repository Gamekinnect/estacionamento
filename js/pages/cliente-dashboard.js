import { supabase } from '../lib/supabase.js';
import { verificarAutenticacao } from '../auth.js';
import { montarLayout } from '../layout.js';
import { showError } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';

async function iniciar() {
  const perfil = await verificarAutenticacao(['cliente']);
  if (!perfil) return;
  montarLayout({ perfil, titulo: 'Meu painel', subtitulo: 'Resumo dos seus veículos', area: 'cliente' });
  document.querySelector('#app').innerHTML = '<section id="cards" class="grid gap-4 sm:grid-cols-3"></section>';
  try {
    const { data: cliente, error: erroCliente } = await supabase.from('clientes').select('id').eq('user_id', perfil.user_id).single();
    if (erroCliente) throw erroCliente;
    const [veiculos, abertas, encerradas] = await Promise.all([
      supabase.from('veiculos').select('id', { count: 'exact', head: true }).eq('cliente_id', cliente.id).eq('ativo', true),
      supabase.from('movimentacoes').select('id, veiculos!inner(cliente_id)', { count: 'exact', head: true }).eq('status', 'aberta').eq('veiculos.cliente_id', cliente.id),
      supabase.from('movimentacoes').select('id, veiculos!inner(cliente_id)', { count: 'exact', head: true }).eq('status', 'encerrada').eq('veiculos.cliente_id', cliente.id),
    ]);
    for (const resposta of [veiculos, abertas, encerradas]) if (resposta.error) throw resposta.error;
    const cards = [
      ['Veículos ativos', veiculos.count || 0, 'truck'],
      ['No pátio agora', abertas.count || 0, 'clock'],
      ['Movimentações encerradas', encerradas.count || 0, 'check-circle'],
    ];
    document.querySelector('#cards').innerHTML = cards
      .map(([label, valor, icon]) => `<article class="card"><div class="flex items-center justify-between"><div><p class="text-sm text-slate-500 dark:text-slate-300">${label}</p><p class="mt-2 text-3xl font-bold">${valor}</p></div><div class="rounded-lg bg-purple-100 p-3 text-purple-700 dark:bg-purple-950 dark:text-purple-200">${heroicon(icon, 'h-7 w-7')}</div></div></article>`)
      .join('');
    renderHeroicons();
  } catch (error) {
    await showError('Erro ao carregar painel', error);
  }
}

iniciar();
