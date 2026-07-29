// types/hospital.ts
export interface Hospital {
  cnes: string;
  nome: string;
  cidade: string;      
  estado: string;      
  tipo: string;        
  telefone: string;
  endereco: string;    
  bairro: string;
  leitos?: string;
  uti?: string;
  emergencia?: string;
}

export interface UseHospitaisProps {
  codigoIbge: number | null;
  cidadeNome: string;
  estadoUF: string; }

export  interface HospitaisStats {
  consultas: number;
  exames: number;
  procedimentos: number;
  gastos: number;
  serie: { mes: string; consultas: number; exames: number; procedimentos: number }[]
}