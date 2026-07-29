// hooks/useHospitais.ts
import { useState, useEffect } from 'react';
import { getEstabelecimentosPorMunicipio } from '../services/ApiCnes';
import { getProducaoSIA, getSerieSIA } from '../services/apiSiaSus';
import type { Hospital, UseHospitaisProps, HospitaisStats } from '../types/hospital';

export const useHospitais = ({ codigoIbge, cidadeNome, estadoUF }: UseHospitaisProps) => {
  const [hospitais, setHospitais] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<HospitaisStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    if (!codigoIbge) {
      setHospitais([]);
      setStats(null);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // 1. Buscar estabelecimentos (CNES) — agora sem mock
        const estabelecimentos = await getEstabelecimentosPorMunicipio(codigoIbge);

        // Se o array estiver vazio, não há dados — exibirá "Nenhum estabelecimento"
        if (!Array.isArray(estabelecimentos) || estabelecimentos.length === 0) {
          setHospitais([]);
          // Continua para tentar buscar SIA mesmo sem hospitais (pode haver dados ambulatoriais)
        } else {
          // Mapeia para o tipo Hospital
          const hospitaisMapeados: Hospital[] = estabelecimentos.map((item: any) => {
            let tipoNormalizado = item.tp_gestao || 'Público';
            const lowerTipo = String(tipoNormalizado).toLowerCase();
            if (lowerTipo.includes('filant') || lowerTipo.includes('benefic')) {
              tipoNormalizado = 'Filantrópico';
            } else if (lowerTipo.includes('priv') || lowerTipo.includes('partic')) {
              tipoNormalizado = 'Privado';
            } else {
              tipoNormalizado = 'Público';
            }

            return {
              cnes: String(item.co_cnes || 'N/A'),
              nome: item.no_fantasia || 'Nome não informado',
              cidade: cidadeNome || '',
              estado: estadoUF || '',
              tipo: tipoNormalizado,
              telefone: item.nu_telefone || 'Não informado',
              endereco: `${item.no_logradouro || ''}, ${item.nu_endereco || 'S/N'}`.trim(),
              bairro: item.no_bairro || '',
              leitos: item.qt_leitos !== undefined ? String(item.qt_leitos) : 'N/A',
              uti: item.qt_uti !== undefined ? String(item.qt_uti) : 'N/A',
              emergencia: item.qt_emergencia !== undefined ? String(item.qt_emergencia) : 'N/A',
            };
          });
          setHospitais(hospitaisMapeados);
        }

        // 2. Buscar dados SIA (independente de ter ou não hospitais)
        setLoadingStats(true);
        try {
          const [producao, serie] = await Promise.all([
            getProducaoSIA(codigoIbge),
            getSerieSIA(codigoIbge, 6),
          ]);

          setStats({
            consultas: producao.totalConsultas ?? 0,
            exames: producao.totalExames ?? 0,
            procedimentos: producao.totalProcedimentos ?? 0,
            gastos: producao.valorTotal ?? 0,
            serie: Array.isArray(serie) ? serie : [],
          });
        } catch (siaError) {
          console.warn('⚠️ Erro ao carregar dados SIA:', siaError);
          setStats(null);
        } finally {
          setLoadingStats(false);
        }
      } catch (err) {
        console.error('❌ Erro geral:', err);
        setError('Erro ao carregar dados. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [codigoIbge, cidadeNome, estadoUF]);

  return { hospitais, loading, error, stats, loadingStats };
};