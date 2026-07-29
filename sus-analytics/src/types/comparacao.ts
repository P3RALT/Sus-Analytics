// types/comparacao.ts
export interface DadosCidade {
  hospitais: number;
  leitos: number;
  consultas: number;
  vacinacao: number;
  mortalidade: number;
  gastos: number;       
  exames: number;        
  procedimentos: number; 
  internacoes: number; 

}

export interface MetricCardProps {
  label: string;
  value1: number;
  value2: number;
  icon: React.ElementType;
  unit?: string;
  prefix?: string;
  isDecimal?: boolean;
  invertColor?: boolean;
}