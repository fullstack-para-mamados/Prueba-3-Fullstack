
import { useEffect, useState } from 'react';
import {
    Badge, Button, Card, Col, Form, Row, Spinner, Table
} from 'react-bootstrap';

import {
    reservaService,
    clienteService,
    paqueteService
} from '../api/nomadaServices';

import AlertaError from '../components/AlertaError';

const VACIO = {
    fechaViaje: '',
    cantidadPasajeros: 1,
    clienteId: '',
    paqueteId: ''
};

export default function ReservasPage() {

    const [reservas, setReservas] = useState([]);
    const [clientes, setClientes] = useState([]);
    const [paquetes, setPaquetes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [form, setForm] = useState(VACIO);

    // Cargar reservas, clientes y paquetes
    const cargar = async () => {
        try {
            setCargando(true);
            setError('');

            const [r, c, p] = await Promise.all([
                reservaService.listar(),
                clienteService.listar(),
                paqueteService.listar()
            ]);

            setReservas(r);
            setClientes(c);
            setPaquetes(p);

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargar();
    }, []);

    // Actualizar el formulario
    const handleChange = (e) => {
        setForm(anterior => ({
            ...anterior,
            [e.target.name]: e.target.value
        }));
    };

    // Crear una reserva
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await reservaService.crear({
                fechaViaje: form.fechaViaje,
                cantidadPasajeros: Number(
                    form.cantidadPasajeros
                ),
                cliente: {
                    id: Number(form.clienteId)
                },
                paqueteTuristico: {
                    id: Number(form.paqueteId)
                }
            });

            setForm(VACIO);
            await cargar();

        } catch (err) {
            setError(err.message);
        }
    };

    // Cancelar reserva mediante PATCH
    const handleCancelar = async (id) => {
        try {
            setError('');

            await reservaService.cancelar(id);
            await cargar();

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="py-4">

            <h2 className="mb-3">Gestión de Reservas</h2>

            <AlertaError
                mensaje={error}
                onClose={() => setError('')}
            />

            <Row className="g-4">

                <Col md={4}>
                    <Card className="shadow-sm">

                        <Card.Header as="h5">
                            Nueva Reserva
                        </Card.Header>

                        <Card.Body>
                            <Form onSubmit={handleSubmit}>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="clienteId">
                                        Cliente
                                    </Form.Label>

                                    <Form.Select
                                        id="clienteId"
                                        name="clienteId"
                                        value={form.clienteId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Seleccione un cliente
                                        </option>

                                        {clientes.map(c => (
                                            <option
                                                key={c.id}
                                                value={c.id}
                                            >
                                                {c.nombreCompleto}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="paqueteId">
                                        Paquete turístico
                                    </Form.Label>

                                    <Form.Select
                                        id="paqueteId"
                                        name="paqueteId"
                                        value={form.paqueteId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Seleccione un paquete
                                        </option>

                                        {paquetes.map(p => (
                                            <option
                                                key={p.id}
                                                value={p.id}
                                            >
                                                {p.titulo}
                                                {' (cupos: '}
                                                {p.cuposDisponibles}
                                                {')'}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="fechaViaje">
                                        Fecha de viaje
                                    </Form.Label>

                                    <Form.Control
                                        id="fechaViaje"
                                        name="fechaViaje"
                                        type="date"
                                        value={form.fechaViaje}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="cantidadPasajeros">
                                        Cantidad de pasajeros
                                    </Form.Label>

                                    <Form.Control
                                        id="cantidadPasajeros"
                                        name="cantidadPasajeros"
                                        type="number"
                                        min={1}
                                        value={form.cantidadPasajeros}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Button
                                    type="submit"
                                    variant="success"
                                    className="w-100"
                                >
                                    Crear Reserva
                                </Button>

                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card className="shadow-sm">

                        <Card.Header as="h5">
                            Reservas Existentes
                        </Card.Header>

                        <Card.Body>

                            {cargando ? (
                                <div className="text-center py-4">
                                    <Spinner
                                        animation="border"
                                        role="status"
                                    />
                                </div>
                            ) : (
                                <Table striped bordered hover responsive>

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Cliente</th>
                                            <th>Paquete</th>
                                            <th>Fecha</th>
                                            <th>Pasajeros</th>
                                            <th>Total</th>
                                            <th>Estado</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {reservas.map(r => (
                                            <tr key={r.id}>
                                                <td>{r.id}</td>

                                                <td>
                                                    {r.cliente?.nombreCompleto}
                                                </td>

                                                <td>
                                                    {r.paqueteTuristico?.titulo}
                                                </td>

                                                <td>{r.fechaViaje}</td>

                                                <td>
                                                    {r.cantidadPasajeros}
                                                </td>

                                                <td>
                                                    ${Number(r.totalPagar)
                                                        .toLocaleString('es-CL')}
                                                </td>

                                                <td>
                                                    <Badge bg={
                                                        r.estado === 'CONFIRMADA'
                                                            ? 'success'
                                                            : 'secondary'
                                                    }>
                                                        {r.estado}
                                                    </Badge>
                                                </td>

                                                <td>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        disabled={
                                                            r.estado === 'CANCELADA'
                                                        }
                                                        onClick={() =>
                                                            handleCancelar(r.id)
                                                        }
                                                    >
                                                        Cancelar
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                </Table>
                            )}

                        </Card.Body>
                    </Card>
                </Col>

            </Row>
        </div>
    );
}
