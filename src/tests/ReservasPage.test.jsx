
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ReservasPage from '../pages/ReservasPage';

import {
    reservaService,
    clienteService,
    paqueteService
} from '../api/nomadaServices';

// Simular los servicios del backend
vi.mock('../api/nomadaServices', () => ({
    reservaService: {
        listar: vi.fn(),
        crear: vi.fn(),
        cancelar: vi.fn()
    },
    clienteService: {
        listar: vi.fn()
    },
    paqueteService: {
        listar: vi.fn()
    }
}));

const clientes = [
    {
        id: 1,
        nombreCompleto: 'Cliente de prueba'
    }
];

const paquetes = [
    {
        id: 1,
        titulo: 'Aventura en Patagonia',
        precioPorPersona: 150000,
        cuposDisponibles: 2
    }
];

const reservas = [
    {
        id: 1,
        cliente: clientes[0],
        paqueteTuristico: paquetes[0],
        fechaViaje: '2027-01-20',
        cantidadPasajeros: 3,
        totalPagar: 450000,
        estado: 'CONFIRMADA'
    }
];

describe('ReservasPage', () => {

    beforeEach(() => {
        vi.resetAllMocks();

        reservaService.listar.mockResolvedValue(reservas);
        clienteService.listar.mockResolvedValue(clientes);
        paqueteService.listar.mockResolvedValue(paquetes);

        reservaService.crear.mockResolvedValue({});
        reservaService.cancelar.mockResolvedValue({});
    });

    // Completar formulario de reserva
    async function completarFormulario(user, cantidad) {

        await screen.findByRole('option', {
            name: 'Cliente de prueba'
        });

        await user.selectOptions(
            screen.getByLabelText('Cliente'),
            '1'
        );

        await user.selectOptions(
            screen.getByLabelText('Paquete turístico'),
            '1'
        );

        await user.type(
            screen.getByLabelText('Fecha de viaje'),
            '2027-01-20'
        );

        const inputPasajeros = screen.getByLabelText(
            'Cantidad de pasajeros'
        );

        await user.clear(inputPasajeros);

        await user.type(
            inputPasajeros,
            String(cantidad)
        );
    }

    // PRUEBA 1: Mostrar reservas existentes
    it('muestra las reservas con su estado y total', async () => {

        render(<ReservasPage />);

        expect(
            await screen.findByText('CONFIRMADA')
        ).toBeInTheDocument();

        expect(
            screen.getByText('$450.000')
        ).toBeInTheDocument();

        expect(reservaService.listar).toHaveBeenCalled();
    });

    // PRUEBA 2: Crear una reserva
    it('envía correctamente los datos de una nueva reserva', async () => {

        const user = userEvent.setup();

        render(<ReservasPage />);

        await completarFormulario(user, 2);

        await user.click(
            screen.getByRole('button', {
                name: 'Crear Reserva'
            })
        );

        await waitFor(() => {
            expect(reservaService.crear).toHaveBeenCalledWith({
                fechaViaje: '2027-01-20',
                cantidadPasajeros: 2,
                cliente: {
                    id: 1
                },
                paqueteTuristico: {
                    id: 1
                }
            });
        });
    });

    // PRUEBA 3: Manejar error HTTP 400
    it('muestra una alerta cuando no hay cupos suficientes', async () => {

        reservaService.crear.mockRejectedValueOnce(
            new Error('Cupos insuficientes. Disponibles: 2')
        );

        const user = userEvent.setup();

        render(<ReservasPage />);

        await completarFormulario(user, 5);

        await user.click(
            screen.getByRole('button', {
                name: 'Crear Reserva'
            })
        );

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Cupos insuficientes. Disponibles: 2'
        );
    });

    // PRUEBA 4: Cancelar reserva
    it('cancela una reserva y actualiza los datos', async () => {

        reservaService.listar
            .mockResolvedValueOnce(reservas)
            .mockResolvedValue([
                {
                    ...reservas[0],
                    estado: 'CANCELADA'
                }
            ]);

        paqueteService.listar
            .mockResolvedValueOnce(paquetes)
            .mockResolvedValue([
                {
                    ...paquetes[0],
                    cuposDisponibles: 5
                }
            ]);

        const user = userEvent.setup();

        render(<ReservasPage />);

        const boton = await screen.findByRole('button', {
            name: 'Cancelar'
        });

        await user.click(boton);

        await waitFor(() => {
            expect(reservaService.cancelar)
                .toHaveBeenCalledWith(1);
        });

        expect(
            await screen.findByText('CANCELADA')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('option', {
                name: 'Aventura en Patagonia (cupos: 5)'
            })
        ).toBeInTheDocument();
    });

    // PRUEBA 5: Evitar una segunda cancelación
    it('deshabilita el botón de una reserva cancelada', async () => {

        reservaService.listar.mockResolvedValue([
            {
                ...reservas[0],
                estado: 'CANCELADA'
            }
        ]);

        render(<ReservasPage />);

        expect(
            await screen.findByRole('button', {
                name: 'Cancelar'
            })
        ).toBeDisabled();
    });
});
