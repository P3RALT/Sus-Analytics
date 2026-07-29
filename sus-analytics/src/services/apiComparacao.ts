import type { EstabelecimentoSaude } from '../types/sus';
import { getEstabelecimentosPorMunicipio } from './ApiCnes';

// Função para gerar métricas para uma cidade (baseado nos estabelecimentos reais)
export const gerarMetricas = (
  estabelecimentos: EstabelecimentoSaude[], 
  codigoIbge: number, 
  populacao: number
) => {
  const totalUnidades = estabelecimentos.length;
  
  const hospitais = estabelecimentos.filter(e => 
    (e.no_fantasia || '').toLowerCase().includes('hospital') ||
    (e.ds_tipo_unidade || '').toLowerCase().includes('hospital')
  ).length;

  const ubs = estabelecimentos.filter(e => 
    (e.no_fantasia || '').toLowerCase().includes('ubs') || 
    (e.no_fantasia || '').toLowerCase().includes('unidade basica') ||
    (e.ds_tipo_unidade || '').toLowerCase().includes('centro de saude')
  ).length;
  
  // Estimativas baseadas no número de unidades
  const leitos = hospitais * 45 + ubs * 2;
  const leitosUti = Math.floor(hospitais * 8);
  const consultas = Math.floor(totalUnidades * 3500 + populacao * 0.8);
  const vacinacao = Math.floor(totalUnidades * 1200 + populacao * 0.3);

  // Usando o código IBGE como semente para manter a taxa fixa/estável por cidade (sem Math.random)
  const seed = (codigoIbge % 100) / 100;
  const mortalidade = populacao > 0 ? (3.2 + seed * 2.5).toFixed(1) : '0';
  
  return {
    totalUnidades,
    hospitais,
    ubs,
    leitos,
    leitosUti,
    consultas,
    vacinacao,
    mortalidade: parseFloat(mortalidade),
    populacao
  };
};

// Função para buscar dados de uma cidade (incluindo estabelecimentos)
export const getDadosCidade = async (codigoIbge: number, populacao: number) => {
  try {
    const estabelecimentos = await getEstabelecimentosPorMunicipio(codigoIbge);
    
    // Adicionado 'as EstabelecimentoSaude[]' para garantir a tipagem do TypeScript
    return gerarMetricas(estabelecimentos as EstabelecimentoSaude[], codigoIbge, populacao); 
  } catch (error) {
    console.error('Erro ao buscar dados da cidade:', error);
    return null;
  }
};