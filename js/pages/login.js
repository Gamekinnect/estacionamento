import '../../css/styles.css';
import { login, redirecionarPorPerfil } from '../auth.js';
import { showError } from '../ui/alerts.js';
import { renderHeroicons } from '../ui/icons.js';

renderHeroicons();

document.querySelector('#form-login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = String(form.get('email') || '').trim();
  const senha = String(form.get('senha') || '');

  if (!email || !senha) {
    await showError('Campos obrigatórios', 'Informe e-mail e senha para entrar.');
    return;
  }

  try {
    await login(email, senha);
    await redirecionarPorPerfil();
  } catch (error) {
    await showError('Erro ao entrar', error);
  }
});
