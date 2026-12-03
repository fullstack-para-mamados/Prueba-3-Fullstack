import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clienteService } from '../api/nomadaServices';
import ClientesPage from '../pages/ClientesPage';

vi.mock('../api/nomadaServices', () => ({
  clienteService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('ClientesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza la lista de pasajeros obtenida desde el backend', async () => {
    clienteService.listar.mockResolvedValueOnce([
      {
        id: 1,
        nombreCompleto: 'Camila Valdés',
        email: 'camila.valdes@correo.cl',
        telefono: '+56987654321',
        documentoIdentidad: '18.456.789-2',
      },
    ]);

    render(<ClientesPage />);

    expect(await screen.findByText('Camila Valdés')).toBeInTheDocument();
    expect(screen.getByText('camila.valdes@correo.cl')).toBeInTheDocument();
    expect(screen.getByText('18.456.789-2')).toBeInTheDocument();
  });

  it('envía los datos del formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: 2,
          nombreCompleto: 'Diego Rojas',
          email: 'diego@correo.cl',
          telefono: '+56911112222',
          documentoIdentidad: '12.345.678-9',
        },
      ]);
    clienteService.crear.mockResolvedValueOnce({ id: 2 });

    render(<ClientesPage />);

    await user.type(await screen.findByLabelText(/Nombre completo/i), 'Diego Rojas');
    await user.type(screen.getByLabelText(/Email/i), 'diego@correo.cl');
    await user.type(screen.getByLabelText(/Teléfono/i), '+56911112222');
    await user.type(screen.getByLabelText(/Documento de identidad/i), '12.345.678-9');
    await user.click(screen.getByRole('button', { name: /Guardar Pasajero/i }));

    await waitFor(() => {
      expect(clienteService.crear).toHaveBeenCalledTimes(1);
    });
    expect(clienteService.crear).toHaveBeenCalledWith({
      nombreCompleto: 'Diego Rojas',
      email: 'diego@correo.cl',
      telefono: '+56911112222',
      documentoIdentidad: '12.345.678-9',
    });
    expect(await screen.findByText('Diego Rojas')).toBeInTheDocument();
  });

  it('elimina un pasajero y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([
        {
          id: 1,
          nombreCompleto: 'Camila Valdés',
          email: 'camila.valdes@correo.cl',
          telefono: '+56987654321',
          documentoIdentidad: '18.456.789-2',
        },
      ])
      .mockResolvedValueOnce([]);
    clienteService.eliminar.mockResolvedValueOnce();

    render(<ClientesPage />);

    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    await waitFor(() => {
      expect(clienteService.eliminar).toHaveBeenCalledWith(1);
    });
    expect(await screen.findByText(/No hay registros disponibles/i)).toBeInTheDocument();
  });

  it('muestra alerta de error cuando el backend rechaza el email', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([]);
    clienteService.crear.mockRejectedValueOnce(
      new Error('email: Formato de correo electrónico inválido')
    );

    render(<ClientesPage />);

    await user.type(await screen.findByLabelText(/Email/i), 'correo-malo');
    await user.click(screen.getByRole('button', { name: /Guardar Pasajero/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Formato de correo electrónico inválido');
  });
});