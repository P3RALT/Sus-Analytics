// types/procedimento.ts
export interface ProcedimentoSIA {
  codigo: string;
  descricao: string;
  quantidade: number;
  valor: number;
}

export interface ProducaoSIA {
  municipio: string;
  mes: number;
  ano: number;
  totalConsultas: number;
  totalExames: number;
  totalProcedimentos: number;
  valorTotal: number;
  procedimentos: ProcedimentoSIA[];
}