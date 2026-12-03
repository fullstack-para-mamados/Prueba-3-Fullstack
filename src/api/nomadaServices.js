import apiClient from './axiosConfig';
import { crearServicioCrud } from './entidadService';

export const destinoService = crearServicioCrud('destinos');
export const clienteService = crearServicioCrud('clientes');
export const paqueteService = crearServicioCrud('paquetes');

export const reservaService = {
  ...crearServicioCrud('reservas'),
  cancelar: async (id) => {
    const { data } = await apiClient.patch(`/reservas/${id}/cancelar`);
    return data;
  },
};
