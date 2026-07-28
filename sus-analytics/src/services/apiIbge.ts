// ARQUIVO: src/services/apiIbge.ts
import axios from 'axios';
import type { Municipio, Estado } from '../types/sus';

const ibgeApi = axios.create({
  baseURL: 'https://servicodados.ibge.gov.br/api/v1/localidades',
});

// Busca a lista de todos os estados do Brasil ordenados alfabeticamente.
export const getEstados = async (): Promise<Estado[]> => {
  const response = await ibgeApi.get('/estados?orderBy=nome');
  return response.data;
};

// Busca os municípios passando a Sigla (ex: "MG") ou ID da UF
export const getMunicipiosPorUF = async (uf: string | number): Promise<Municipio[]> => {
  const response = await ibgeApi.get(`/estados/${uf}/municipios?orderBy=nome`);
  return response.data;
};