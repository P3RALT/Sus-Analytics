// ARQUIVO: src/types/sus.ts
export interface Estado {
  id: number;
  sigla: string;
  nome: string;
}

export interface Municipio {
  id: number;
  nome: string;
  microrregiao?: {
    mesorregiao: {
      UF: {
        sigla: string;
        nome: string;
      };
    };
  };
}

export interface EstabelecimentoSaude {
  co_cnes: string;
  no_fantasia: string;
  no_logradouro: string;
  nu_endereco: string;
  no_bairro: string;
  co_cep: string;
  nu_telefone: string;
  tp_gestao: string;
  // Novos campos (opcionais)
  qt_leitos?: string;
  qt_uti?: string;
  qt_emergencia?: string;
}