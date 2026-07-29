// services/apiSiaSus.ts
import axios from 'axios';
import type { ProducaoSIA } from '../types/procedimento';


 // Busca dados de produção ambulatorial (SIA) via API de Dados Abertos do SUS.
 // Se a API falhar ou não retornar dados, retorna um objeto com todos os campos zerados (sem simulação).
 
export const getProducaoSIA = async (
  codigoIbge: number,
  mes: number = new Date().getMonth() + 1,
  ano: number = new Date().getFullYear()
): Promise<ProducaoSIA> => {
  const codigo6 = String(codigoIbge).substring(0, 6);
  const mesStr = String(mes).padStart(2, '0');

  try {
    const url = `https://dadosabertos.saude.gov.br/sia/producao?municipio=${codigo6}&mes=${mesStr}&ano=${ano}`;
    console.log(`🔍 Buscando SIA: ${url}`);

    const response = await axios.get(url, {
      headers: { 'Accept': 'application/json' },
      timeout: 15000,
    });

    if (response.data && response.data.length > 0) {
      const data = response.data[0];
      console.log(`✅ SIA: ${data.totalConsultas} consultas, ${data.totalExames} exames`);

      return {
        municipio: data.municipio || String(codigoIbge),
        mes: data.mes || mes,
        ano: data.ano || ano,
        totalConsultas: data.totalConsultas || 0,
        totalExames: data.totalExames || 0,
        totalProcedimentos: data.totalProcedimentos || 0,
        valorTotal: data.valorTotal || 0,
        procedimentos: data.procedimentos || [],
      };
    } else {
      console.warn(`⚠️ Nenhum dado SIA para ${codigo6} (${mes}/${ano}).`);
      // Retorna zeros (não inventa dados)
      return {
        municipio: String(codigoIbge),
        mes,
        ano,
        totalConsultas: 0,
        totalExames: 0,
        totalProcedimentos: 0,
        valorTotal: 0,
        procedimentos: [],
      };
    }
  } catch (error: any) {
    console.error('❌ Erro na API de Dados Abertos:', error.message);
    // Retorna zeros (não simula dados)
    return {
      municipio: String(codigoIbge),
      mes,
      ano,
      totalConsultas: 0,
      totalExames: 0,
      totalProcedimentos: 0,
      valorTotal: 0,
      procedimentos: [],
    };
  }
};

/**
 * Busca série histórica (últimos N meses) – se falhar, insere zeros.
 */
export const getSerieSIA = async (
  codigoIbge: number,
  meses: number = 6
): Promise<{ mes: string; consultas: number; exames: number; procedimentos: number }[]> => {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;

  const resultados = [];

  for (let i = 0; i < meses; i++) {
    let mes = mesAtual - i;
    let anoRef = ano;
    if (mes <= 0) {
      mes += 12;
      anoRef -= 1;
    }
    try {
      const data = await getProducaoSIA(codigoIbge, mes, anoRef);
      const nomeMes = new Date(anoRef, mes - 1, 1).toLocaleString('pt-BR', { month: 'short' });
      resultados.push({
        mes: nomeMes,
        consultas: data.totalConsultas,
        exames: data.totalExames,
        procedimentos: data.totalProcedimentos,
      });
    } catch {
      // Em caso de erro, insere zeros (não simula)
      resultados.push({
        mes: `${mes}/${anoRef}`,
        consultas: 0,
        exames: 0,
        procedimentos: 0,
      });
    }
  }

  return resultados.reverse();
};