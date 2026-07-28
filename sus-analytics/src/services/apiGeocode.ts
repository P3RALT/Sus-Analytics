import axios from 'axios';

interface GeocodeResult {
  lat: number;
  lon: number;
  display_name: string;
}

export const geocodeAddress = async (address: string): Promise<GeocodeResult | null> => {
  if (!address || address.trim() === '') return null;

  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: address,
        format: 'json',
        limit: 1,
        addressdetails: 0,
      },
      headers: {
        'User-Agent': 'SUSAnalytics/1.0',
      },
      timeout: 5000, // 5 segundos
    });

    const data = response.data;
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        display_name: data[0].display_name,
      };
    }
    return null;
  } catch (error) {
    console.error('Erro na geocodificação:', error);
    return null;
  }
};