// services/ApiCnes.ts

import type { EstabelecimentoSaude } from '../types/sus';


 // Função auxiliar para extrair um campo de um objeto, tentando várias chaves possíveis.
 // Retorna o primeiro valor não vazio encontrado, ou undefined.
 
const extractValue = (obj: any, keys: string[]): string | undefined => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return undefined;
};


export const getEstabelecimentosPorMunicipio = async (
  codigoIbge: number
): Promise<EstabelecimentoSaude[]> => {
  // A API do CNES espera apenas os 6 primeiros dígitos do IBGE
  const codigo6Digitos = String(codigoIbge).substring(0, 6);

  // Monta a URL usando o proxy configurado no Vite
  const url = `/api-cnes/estabelecimentos?codigo_municipio=${codigo6Digitos}&limit=100`;
  console.log(`🔍 Buscando CNES: ${url}`);

  try {
    const response = await fetch(url);

    // Se a resposta não for bem-sucedida, lança erro
    if (!response.ok) {
      throw new Error(`Falha na API do CNES (Status ${response.status}).`);
    }

    const data = await response.json();

    // Tenta extrair a lista de estabelecimentos (a estrutura pode variar)
    let listaBasica: any[] = [];
    if (Array.isArray(data)) {
      listaBasica = data;
    } else if (data?.estabelecimentos && Array.isArray(data.estabelecimentos)) {
      listaBasica = data.estabelecimentos;
    } else if (data?.data && Array.isArray(data.data)) {
      listaBasica = data.data;
    } else if (data?.records && Array.isArray(data.records)) {
      listaBasica = data.records;
    }

    // Se não encontrou nenhum estabelecimento, retorna array vazio (sem mock)
    if (listaBasica.length === 0) {
      console.warn(`⚠️ Nenhum estabelecimento encontrado para o município ${codigo6Digitos}.`);
      return [];
    }

    console.log(`✅ Encontrados ${listaBasica.length} estabelecimentos.`);

    // Mapeia os dados brutos para o tipo EstabelecimentoSaude (com fallbacks para 'N/A')
    return listaBasica.map((item: any): EstabelecimentoSaude => {
      const leitos = extractValue(item, ['qt_leitos', 'leitos', 'leitos_existentes', 'numero_leitos']) || 'N/A';
      const uti = extractValue(item, ['qt_uti', 'uti', 'leitos_uti']) || 'N/A';
      const emergencia = extractValue(item, ['qt_emergencia', 'emergencia', 'leitos_emergencia']) || 'N/A';

      return {
        co_cnes: extractValue(item, ['co_cnes', 'cnes', 'codigo']) || 'N/A',
        no_fantasia: extractValue(item, ['no_fantasia', 'fantasia', 'nome_fantasia', 'nome']) || 'Nome não informado',
        no_logradouro: extractValue(item, ['no_logradouro', 'logradouro', 'endereco']) || '',
        nu_endereco: extractValue(item, ['nu_endereco', 'numero', 'num']) || 'S/N',
        no_bairro: extractValue(item, ['no_bairro', 'bairro']) || '',
        co_cep: extractValue(item, ['co_cep', 'cep']) || '',
        nu_telefone: extractValue(item, ['nu_telefone', 'telefone', 'tel']) || 'Não informado',
        tp_gestao: extractValue(item, ['tp_gestao', 'gestao', 'tipo_gestao']) || 'Pública',
        // Campos opcionais (podem ser number ou string)
        qt_leitos: leitos !== 'N/A' ? Number(leitos) : undefined,
        qt_uti: uti !== 'N/A' ? Number(uti) : undefined,
        qt_emergencia: emergencia !== 'N/A' ? Number(emergencia) : undefined,
        // Campos adicionais (não obrigatórios)
        ds_tipo_unidade: extractValue(item, ['ds_tipo_unidade', 'tipo_unidade']),
        tp_unidade: extractValue(item, ['tp_unidade']),
        no_razao_social: extractValue(item, ['no_razao_social', 'razao_social']),
      };
    });
  } catch (error) {
    // Em caso de erro (rede, CORS, etc.), loga o erro e retorna array vazio
    console.error('❌ Erro ao buscar estabelecimentos do CNES:', error);
    return []; // retorna lista vazia
  }
};