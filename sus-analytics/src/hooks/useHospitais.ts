import { useState, useEffect } from 'react';
import { getEstabelecimentosPorMunicipio } from '../services/ApiCnes';
import type { Hospital } from '../types/hospital';

interface UseHospitaisProps {
  codigoIbge: number | null;
  cidadeNome: string;
  estadoUF: string;
}

export const useHospitais = ({ codigoIbge, cidadeNome, estadoUF }: UseHospitaisProps) => {
  const [hospitais, setHospitais] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!codigoIbge) {
      setHospitais([]);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const estabelecimentos = await getEstabelecimentosPorMunicipio(codigoIbge);

        // DEBUG: ver o que a API retornou
        if (estabelecimentos.length > 0) {
         console.log('🔍 Primeiro estabelecimento:', estabelecimentos[0]);
         console.log('🔍 Campos disponíveis:', Object.keys(estabelecimentos[0])); }

        const hospitaisMapeados: Hospital[] = estabelecimentos.map((item) => {
          let tipoNormalizado = item.tp_gestao || 'Pública';
          if (tipoNormalizado.toLowerCase().includes('filant')) {
            tipoNormalizado = 'Filantrópico';
          } else if (tipoNormalizado.toLowerCase().includes('priv')) {
            tipoNormalizado = 'Privado';
          } else {
            tipoNormalizado = 'Público';
          }

          return {
            cnes: item.co_cnes || 'N/A',
            nome: item.no_fantasia || 'Nome não informado',
            cidade: cidadeNome,
            estado: estadoUF,
            tipo: tipoNormalizado,
            telefone: item.nu_telefone || 'Não informado',
            endereco: `${item.no_logradouro || ''}, ${item.nu_endereco || 'S/N'}`.trim(),
            bairro: item.no_bairro || '',
            leitos: item.qt_leitos || 'N/A',
            uti: item.qt_uti || 'N/A',
            emergencia: item.qt_emergencia || 'N/A',
          };
        });

        setHospitais(hospitaisMapeados);
      } catch (err) {
        setError('Erro ao carregar hospitais. Tente novamente.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [codigoIbge, cidadeNome, estadoUF]);

  return { hospitais, loading, error };
};