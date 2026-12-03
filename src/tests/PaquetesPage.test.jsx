
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import PaquetesPage from '../pages/PaquetesPage';

import {
    paqueteService,
    destinoService
} from '../api/nomadaServices';

// Simular los servicios del backend
vi.mock('../api/nomadaServices', () => ({
    paqueteService: {
        listar: vi.fn(),
        crear: vi.fn()
    },
    destinoService: {
        listar: vi.fn()
    }
}));

const destinos = [
    {
        id: 1,
        ciudad: 'Puerto Natales',
        pais: 'Chile'
    }
];

const paquetes = [
    {
        id: 1,
        titulo: 'Aventura en Patagonia',
        dias: 5,
        precioPorPersona: 150000,
        cuposDisponibles: 10,
        destino: destinos[0]
    }
];

describe('PaquetesPage', () => {

    beforeEach(() => {
        vi.resetAllMocks();

        paqueteService.listar.mockResolvedValue(paquetes);
        destinoService.listar.mockResolvedValue(destinos);
        paqueteService.crear.mockResolvedValue({});
    });

    // Completar el formulario
    async function completarFormulario(user) {

        await screen.findByRole('option', {
            name: 'Puerto Natales, Chile'
        });

        await user.type(
            screen.getByLabelText('Título'),
            'Tour de prueba'
        );

        await user.type(
            screen.getByLabelText('Días'),
            '5'
        );

        await user.type(
            screen.getByLabelText('Precio por persona'),
            '150000'
        );

        await user.type(
            screen.getByLabelText('Cupos'),
            '10'
        );

        await user.selectOptions(
            screen.getByLabelText('Destino'),
            '1'
        );
    }

    // PRUEBA 1: Listar paquetes y destinos
    it('muestra los paquetes y destinos existentes', async () => {

        render(<PaquetesPage />);

        expect(
            await screen.findByText('Aventura en Patagonia')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('option', {
                name: 'Puerto Natales, Chile'
            })
        ).toBeInTheDocument();

        expect(paqueteService.listar).toHaveBeenCalled();
        expect(destinoService.listar).toHaveBeenCalled();
    });

    // PRUEBA 2: Crear paquete con destino asociado
    it('crea un paquete con el destino como objeto anidado', async () => {

        const user = userEvent.setup();

        render(<PaquetesPage />);

        await completarFormulario(user);

        await user.click(
            screen.getByRole('button', {
                name: 'Guardar Paquete'
            })
        );

        await waitFor(() => {
            expect(paqueteService.crear).toHaveBeenCalledWith({
                titulo: 'Tour de prueba',
                dias: 5,
                precioPorPersona: 150000,
                cuposDisponibles: 10,
                destino: {
                    id: 1
                }
            });
        });

        await waitFor(() => {
            expect(paqueteService.listar)
                .toHaveBeenCalledTimes(2);
        });
    });

    // PRUEBA 3: Mostrar error del backend
    it('muestra una alerta cuando falla la creación', async () => {

        paqueteService.crear.mockRejectedValueOnce(
            new Error('Error al crear el paquete')
        );

        const user = userEvent.setup();

        render(<PaquetesPage />);

        await completarFormulario(user);

        await user.click(
            screen.getByRole('button', {
                name: 'Guardar Paquete'
            })
        );

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent('Error al crear el paquete');
    });
});
