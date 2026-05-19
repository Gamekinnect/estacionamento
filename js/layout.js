import '../css/styles.css';
import { logout } from './auth.js';
import { renderHeroicons } from './ui/icons.js';
import { showError } from './ui/alerts.js';
import { appUrl } from './utils/paths.js';

const menuProprietario = [
  ['Dashboard', 'pages/dashboard.html', 'chart-bar'],
  ['Marcas', 'pages/marcas.html', 'document-text'],
  ['Modelos', 'pages/modelos.html', 'document-text'],
  ['Clientes', 'pages/clientes.html', 'user-group'],
  ['Veículos', 'pages/veiculos.html', 'truck'],
  ['Movimentações', 'pages/movimentacoes.html', 'clock'],
  ['Pátio', 'pages/patio.html', 'check-circle'],
  ['Histórico', 'pages/historico.html', 'document-text'],
];

const menuCliente = [
  ['Meu painel', 'cliente/dashboard-cliente.html', 'chart-bar'],
  ['Meus veículos', 'cliente/veiculos-cliente.html', 'truck'],
  ['Meu histórico', 'cliente/historico-cliente.html', 'document-text'],
];

export function montarLayout({ perfil, titulo, subtitulo, area = 'proprietario' }) {
  const menu = area === 'cliente' ? menuCliente : menuProprietario;
  const atual = window.location.pathname;
  document.body.innerHTML = `
    <div class="min-h-screen lg:flex">
      <aside id="sidebar" class="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <div class="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
          <img src="${appUrl('assets/logo.png')}" alt="Logotipo do sistema" class="h-10 w-10 rounded-lg object-contain" />
          <span class="text-lg font-bold">Estacionamento</span>
        </div>
        <nav class="space-y-1 p-4">
          ${menu
            .map(([label, href, icon]) => {
              const active = atual.endsWith(href);
              return `<a href="${appUrl(href)}" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                active
                  ? 'bg-primary text-white'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }">
                <span data-heroicon="${icon}"></span>${label}
              </a>`;
            })
            .join('')}
        </nav>
      </aside>
      <div class="lg:pl-64">
        <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:px-6">
          <div>
            <h1 class="text-lg font-bold text-slate-900 dark:text-white">${titulo}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-300">${subtitulo || ''}</p>
          </div>
          <div class="flex items-center gap-3">
            <div class="hidden text-right sm:block">
              <p class="text-sm font-semibold">${perfil.nome}</p>
              <p class="text-xs capitalize text-slate-500 dark:text-slate-300">${perfil.tipo_usuario}</p>
            </div>
            <button id="btn-sair" class="btn-secondary" type="button">
              <span data-heroicon="arrow-left-on-rectangle"></span>
              Sair
            </button>
          </div>
        </header>
        <main id="app" class="p-4 lg:p-6"></main>
      </div>
    </div>
  `;

  document.querySelector('#btn-sair').addEventListener('click', async () => {
    try {
      await logout();
    } catch (error) {
      showError('Erro ao sair', error);
    }
  });
  renderHeroicons();
}
