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
        const estabelecimentos = await getEstabelecimentosPorMunicipio(codigoIbge);

        // Garante que é um array para não quebrar a aplicação
        if (!Array.isArray(estabelecimentos)) {
          throw new Error('Formato de dados inválido retornado pela API.');
        }

        const hospitaisMapeados: Hospital[] = estabelecimentos.map((item: any) => {
          // Normalização do Tipo de Gestão / Unidade
          let tipoNormalizado = item.tp_gestao || item.ds_tipo_unidade || 'Público';
          const lowerTipo = String(tipoNormalizado).toLowerCase();
          
          if (lowerTipo.includes('filant') || lowerTipo.includes('benefic')) {
            tipoNormalizado = 'Filantrópico';
          } else if (lowerTipo.includes('priv') || lowerTipo.includes('partic')) {
            tipoNormalizado = 'Privado';
          } else {
            tipoNormalizado = 'Público';
          }

          // Fallbacks para garantir que o Nome e Endereço não fiquem em branco
          const nome = item.no_fantasia || item.no_raz_soc || item.no_estabelecimento || item.nome || 'Nome não informado';
          const logradouro = item.no_logradouro || item.logradouro || '';
          const numero = item.nu_endereco || item.numero || 'S/N';
          const endereco = logradouro ? `${logradouro}, ${numero}`.trim() : 'Endereço não informado';
          const bairro = item.no_bairro || item.bairro || '';
          const telefone = item.nu_telefone || item.telefone || 'Não informado';

          // Conversão segura de leitos e UTI
          const leitos = item.qt_leitos !== undefined && item.qt_leitos !== null && item.qt_leitos !== '' 
            ? String(item.qt_leitos) 
            : 'N/A';
          const uti = item.qt_uti !== undefined && item.qt_uti !== null && item.qt_uti !== '' 
            ? String(item.qt_uti) 
            : 'N/A';
          const emergencia = item.qt_emergencia !== undefined && item.qt_emergencia !== null && item.qt_emergencia !== '' 
            ? String(item.qt_emergencia) 
            : 'N/A';

          return {
            cnes: String(item.co_cnes || item.cnes || 'N/A'),
            nome,
            cidade: cidadeNome || 'Cidade não selecionada',
            estado: estadoUF || 'UF',
            tipo: tipoNormalizado,
            telefone,
            endereco,
            bairro,
            leitos,
            uti,
            emergencia,
          };
        });

        setHospitais(hospitaisMapeados);

        // Buscar dados SIA via Dados Abertos
        setLoadingStats(true);
        try {
          const [producao, serie] = await Promise.all([
            getProducaoSIA(codigoIbge),
            getSerieSIA(codigoIbge, 6),
          ]);

          if (producao) {
            setStats({
              consultas: producao.totalConsultas ?? 0,
              exames: producao.totalExames ?? 0,
              procedimentos: producao.totalProcedimentos ?? 0,
              gastos: producao.valorTotal ?? 0,
              serie: Array.isArray(serie) ? serie : [],
            });
          } else {
            setStats(null);
          }
        } catch (siaError) {
          console.warn('⚠️ Erro ao carregar dados SIA:', siaError);
          setStats(null);
        } finally {
          setLoadingStats(false);
        }
      } catch (err) {
        setError('Erro ao carregar hospitais. Tente novamente.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [codigoIbge, cidadeNome, estadoUF]);

  return { hospitais, loading, error, stats, loadingStats };
};