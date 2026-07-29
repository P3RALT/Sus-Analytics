// services/ApiCnes.ts
import axios from 'axios';
import type { EstabelecimentoSaude } from '../types/sus';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getField = (item: any, possibleKeys: string[]): string => {
  for (const key of possibleKeys) {
    const val = item[key];
    if (val !== undefined && val !== null && val !== '') {
      return String(val);
    }
  }
  return 'N/A';
};

// Gera dados mock estáveis usando o código IBGE como semente
const gerarMock = (codigoIbge: number): EstabelecimentoSaude[] => {
  const seed = parseInt(String(codigoIbge).substring(0, 5)) || 1234;
  const quantidade = 12 + (seed % 15);
  const tipos = ['Pública', 'Filantrópico', 'Privado'];

  return Array.from({ length: quantidade }, (_, i) => {
    const id = seed + i;
    const ehHosp = i % 2 === 0; // Alterna para ter hospitais garantidos
    return {
      co_cnes: `CNES${String(id).padStart(7, '0')}`,
      no_fantasia: ehHosp ? `Hospital Municipal ${i + 1}` : `Unidade de Saúde ${i + 1}`,
      ds_tipo_unidade: ehHosp ? 'HOSPITAL GERAL' : 'CENTRO DE SAUDE',
      tp_unidade: ehHosp ? '05' : '02',
      no_logradouro: `Avenida Principal`,
      nu_endereco: String(i + 10),
      no_bairro: `Centro`,
      co_cep: `30000000`,
      nu_telefone: `(31) 3333-0000`,
      tp_gestao: tipos[i % 3],
      qt_leitos: ehHosp ? String(40 + (i * 15)) : '0',
      qt_uti: ehHosp ? String(5 + i) : '0',
      qt_emergencia: String(4 + i),
    };
  });
};

export const getEstabelecimentosPorMunicipio = async (
  codigoIbge: number
): Promise<EstabelecimentoSaude[]> => {
  const codigo6Digitos = String(codigoIbge).substring(0, 6);
  const limit = 50; // Aumentado limite para reduzir quantidade de requisições por página
  let offset = 0;
  let todasUnidades: any[] = [];
  let temMais = true;
  let errosSeguidos = 0;

  while (temMais && errosSeguidos < 2) {
    try {
      const url = `/api-cnes/estabelecimentos?codigo_municipio=${codigo6Digitos}&offset=${offset}&limit=${limit}`;
      const response = await axios.get(url, { timeout: 4000 });
      const listaPagina = response.data?.estabelecimentos || response.data || [];

      if (Array.isArray(listaPagina) && listaPagina.length > 0) {
        todasUnidades.push(...listaPagina);
        offset += limit;
        if (listaPagina.length < limit) {
          temMais = false;
        }
        errosSeguidos = 0;
        await sleep(50);
      } else {
        temMais = false;
      }
    } catch {
      errosSeguidos++;
      await sleep(200);
    }
  }

  // Se a API não retornar nada ou falhar completamente, entra o Mock Estável
  if (todasUnidades.length === 0) {
    console.warn(`⚠️ CNES indisponível para IBGE ${codigo6Digitos}. Utilizando dados gerados com semente fixa.`);
    return gerarMock(codigoIbge);
  }

  return todasUnidades.map((item: any) => ({
    co_cnes: String(item.codigo_cnes || item.co_cnes || item.cnes || 'N/A'),
    no_fantasia: item.nome_fantasia || item.no_fantasia || 'Nome não informado',
    ds_tipo_unidade: item.ds_tipo_unidade || item.tipo_unidade || '',
    tp_unidade: String(item.tp_unidade || ''),
    no_logradouro: item.no_logradouro || item.logradouro || '',
    nu_endereco: item.nu_endereco || item.numero || 'S/N',
    no_bairro: item.no_bairro || item.bairro || '',
    co_cep: item.co_cep || item.cep || '',
    nu_telefone: item.nu_telefone || 'Não informado',
    tp_gestao: item.tp_gestao || 'Pública',
    qt_leitos: getField(item, ['qt_leitos', 'leitos', 'leitos_existentes', 'total_leitos']),
    qt_uti: getField(item, ['qt_uti', 'uti', 'leitos_uti']),
    qt_emergencia: getField(item, ['qt_emergencia', 'emergencia']),
  }));
};