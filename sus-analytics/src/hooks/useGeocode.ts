import { useState, useEffect } from 'react';
import { geocodeAddress } from '../services/apiGeocode';

interface GeocodeState {
  lat: number | null;
  lon: number | null;
  address: string | null;
  loading: boolean;
  error: string | null;
}

export const useGeocode = (endereco: string) => {
  const [state, setState] = useState<GeocodeState>({
    lat: null,
    lon: null,
    address: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!endereco || endereco.trim() === '') {
      setState({ lat: null, lon: null, address: null, loading: false, error: 'Endereço vazio' });
      return;
    }

    let canceled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    geocodeAddress(endereco)
      .then((result) => {
        if (!canceled) {
          if (result) {
            setState({
              lat: result.lat,
              lon: result.lon,
              address: result.display_name,
              loading: false,
              error: null,
            });
          } else {
            setState({
              lat: null,
              lon: null,
              address: null,
              loading: false,
              error: 'Endereço não encontrado',
            });
          }
        }
      })
    

    return () => {
      canceled = true;
    };
  }, [endereco]);

  return state;
};