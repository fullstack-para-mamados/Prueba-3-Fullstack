import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService } from '../api/nomadaServices';
import DestinosPage from '../pages/DestinosPage';

vi.mock('../api/nomadaServices', () => ({
  destinoService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('DestinosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza la lista de destinos obtenida desde el backend', async () => {
    destinoService.listar.mockResolvedValueOnce([
      { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Entrada a Torres del Paine' },
    ]);

    render(<DestinosPage />);

    expect(await screen.findByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('Chile')).toBeInTheDocument();
  });

  it('envía los datos del formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 2, ciudad: 'Ushuaia', pais: 'Argentina', descripcion: 'Fin del mundo' },
      ]);
    destinoService.crear.mockResolvedValueOnce({ id: 2 });

    render(<DestinosPage />);

    await user.type(await screen.findByLabelText(/Ciudad/i), 'Ushuaia');
    await user.type(screen.getByLabelText(/País/i), 'Argentina');
    await user.type(screen.getByLabelText(/Descripción/i), 'Fin del mundo');
    await user.click(screen.getByRole('button', { name: /Guardar Destino/i }));

    await waitFor(() => {
      expect(destinoService.crear).toHaveBeenCalledTimes(1);
    });
    expect(destinoService.crear).toHaveBeenCalledWith(
      expect.objectContaining({ ciudad: 'Ushuaia', pais: 'Argentina', descripcion: 'Fin del mundo' })
    );
    expect(await screen.findByText('Ushuaia')).toBeInTheDocument();
  });

  it('elimina un destino y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar
      .mockResolvedValueOnce([{ id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'x' }])
      .mockResolvedValueOnce([]);
    destinoService.eliminar.mockResolvedValueOnce();

    render(<DestinosPage />);

    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    await waitFor(() => {
      expect(destinoService.eliminar).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText(/No hay registros disponibles/i)).toBeInTheDocument();
  });

  it('muestra alerta de error cuando el backend rechaza la operación', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([]);
    destinoService.crear.mockRejectedValueOnce(new Error('ciudad: El nombre de la ciudad es obligatorio'));

    render(<DestinosPage />);

    await user.click(await screen.findByRole('button', { name: /Guardar Destino/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El nombre de la ciudad es obligatorio');
  });
});