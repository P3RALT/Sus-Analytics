// types/sus.ts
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
  qt_uti?: number | string;
  qt_emergencia?: number | string;
  no_razao_social?: string; 
  ds_tipo_unidade?: string;  
  tp_unidade?: string;
  qt_leitos?: string | number;
}