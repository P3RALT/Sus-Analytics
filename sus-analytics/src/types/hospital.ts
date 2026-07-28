// ARQUIVO: src/types/hospital.ts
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