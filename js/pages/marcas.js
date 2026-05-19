import { iniciarCrud } from './crud.js';

iniciarCrud({
  titulo: 'Marcas',
  subtitulo: 'Cadastro de marcas de veículos',
  tabela: 'marcas',
  formTitulo: 'Dados da marca',
  campoBusca: 'nome',
  ordem: 'nome',
  selectLista: 'id, nome',
  campos: [{ nome: 'nome', label: 'Nome', obrigatorio: true }],
  colunas: [{ label: 'Nome', valor: (item) => item.nome }],
});
