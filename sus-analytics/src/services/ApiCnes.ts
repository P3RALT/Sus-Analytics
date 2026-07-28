import axios from 'axios';
import type { EstabelecimentoSaude } from '../types/sus';

// Função auxiliar para evitar Rate Limit (bloqueio por rajada de requisições)
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
// Função auxiliar para extrair o Fallback
const getField = (item: any, possibleKeys: string[]): string => {
  for (const key of possibleKeys) {
    const val = item[key];
    if (val !== undefined && val !== null && val !== '') {
      return String(val);
    }
  }
  // Tenta buscar em campos aninhados (ex: item.leitos.quantidade)
  for (const key of possibleKeys) {
    const parts = key.split('.');
    let current = item;
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        current = undefined;
        break;
      }
    }
    if (current !== undefined && current !== null && current !== '') {
      return String(current);
    }
  }
  return 'N/A';
};


// GET ESTABELECIMENTOS POR MUNICÍPIO (CNES) - Com paginação e tratamento de Rate Limit
export const getEstabelecimentosPorMunicipio = async (
  codigoIbge: number,
  maxPaginas = 200 // Limite estendido para cobrir até 4.000 estabelecimentos
): Promise<EstabelecimentoSaude[]> => {
  const codigo6Digitos = String(codigoIbge).substring(0, 6);

  let todosEstabelecimentos: any[] = [];
  let offset = 0;
  const limit = 20; // Limite padrão mantido pela API do CNES
  let temMais = true;
  let paginasConsultadas = 0;

  while (temMais && paginasConsultadas < maxPaginas) {
    try {
      const response = await axios.get(
        `/api-cnes/estabelecimentos?codigo_municipio=${codigo6Digitos}&offset=${offset}&limit=${limit}`
      );

      const listaPagina = response.data?.estabelecimentos || response.data || [];

      if (Array.isArray(listaPagina) && listaPagina.length > 0) {
        todosEstabelecimentos.push(...listaPagina);
        offset += limit;
        // Se a página retornou menos que o limite, chegamos ao final do catálogo
        if (listaPagina.length < limit) {
          temMais = false;
        }
      } else {
        temMais = false;
      }

      paginasConsultadas++;

      // Aguarda 100ms entre as chamadas para não sofrer bloqueio (HTTP 429)
      if (temMais) {
        await sleep(100);
      }
    } catch (error) {
      console.error(`Erro ao buscar página ${paginasConsultadas + 1} do CNES:`, error);
      // Para o loop e retorna o que já conseguiu buscar em vez de zerar tudo
      temMais = false;
    }
  }

  // Mapeamento e normalização dos dados obtidos
  return todosEstabelecimentos.map((item: any) => {
    const logradouro =
      item.no_logradouro ||
      item.nome_logradouro ||
      item.logradouro ||
      item.ds_logradouro ||
      item.endereco ||
      item.endereco_estabelecimento ||
      '';

    const numero =
      item.nu_endereco ||
      item.numero_endereco ||
      item.numero ||
      item.numero_estabelecimento ||
      item.nu_numero ||
      'S/N';

    const bairro =
      item.no_bairro ||
      item.bairro ||
      item.bairro_estabelecimento ||
      item.ds_bairro ||
      '';

    const cep =
      item.co_cep ||
      item.codigo_cep ||
      item.cep ||
      item.codigo_cep_estabelecimento ||
      '';

    const telefone =
      item.nu_telefone ||
      item.numero_telefone ||
      item.telefone ||
      item.numero_telefone_estabelecimento ||
      item.telefone_1 ||
      item.nu_ddd_telefone ||
      'Não informado';

    const gestao =
      item.tp_gestao ||
      item.tipo_gestao ||
      item.ds_gestao ||
      'Pública';

    const qt_leitos = getField(item, [
  'qt_leitos', 'leitos', 'leitos_existentes', 'quantidade_leitos',
  'numero_leitos', 'leitos_sus', 'leitos_disponiveis',
  'leitos', 'leitos_total', 'total_leitos', 'leitos_esus',
  'leitos_sistema_unico', 'leitos_sus_contratados',
  // nomes comuns em alguns endpoints
  'leitos_clinicos', 'leitos_cirurgicos', 'leitos_obstetricos',
  'leitos_pediatricos', 'leitos_uti', 'uti_leitos'
]);

const qt_uti = getField(item, [
  'qt_uti', 'uti', 'leitos_uti', 'quantidade_uti',
  'unidade_terapia_intensiva', 'leitos_uti_existentes',
  'leitos_uti', 'uti_leitos', 'leitos_de_uti',
  'leitos_unidade_intensiva', 'uti_total'
]);

const qt_emergencia = getField(item, [
  'qt_emergencia', 'emergencia', 'leitos_emergencia',
  'pronto_socorro', 'atendimento_emergencia',
  'leitos_emergencia', 'emergencia_leitos',
  'leitos_pronto_socorro', 'leitos_de_emergencia'
]);

    return {
      co_cnes: String(item.codigo_cnes || item.co_cnes || item.cnes || 'N/A'),
      no_fantasia: item.nome_fantasia || item.no_fantasia || item.nome_razao_social || 'Nome não informado',
      no_logradouro: logradouro,
      nu_endereco: String(numero),
      no_bairro: bairro,
      co_cep: String(cep),
      nu_telefone: String(telefone),
      tp_gestao: gestao,
      qt_leitos: qt_leitos,
      qt_uti: qt_uti,
      qt_emergencia: qt_emergencia,
    };
  });
};