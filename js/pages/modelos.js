import { iniciarCrud } from './crud.js';

iniciarCrud({
  titulo: 'Modelos',
  subtitulo: 'Cadastro de modelos vinculados às marcas',
  tabela: 'modelos',
  formTitulo: 'Dados do modelo',
  campoBusca: 'nome',
  ordem: 'nome',
  selectLista: 'id, nome, marca_id, marcas(nome)',
  campos: [
    {
      nome: 'marca_id',
      label: 'Marca',
      tipo: 'select',
      obrigatorio: true,
      tabela: 'marcas',
      select: 'id, nome',
      rotuloOpcao: (item) => item.nome,
    },
    { nome: 'nome', label: 'Nome', obrigatorio: true },
  ],
  colunas: [
    { label: 'Marca', valor: (item) => item.marcas?.nome || '-' },
    { label: 'Modelo', valor: (item) => item.nome },
  ],
});
