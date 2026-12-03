
import { useEffect, useState } from 'react';
import {
    Button, Card, Col, Form, Row, Spinner, Table
} from 'react-bootstrap';

import {
    destinoService,
    paqueteService
} from '../api/nomadaServices';

import AlertaError from '../components/AlertaError';

const VACIO = {
    titulo: '',
    dias: '',
    precioPorPersona: '',
    cuposDisponibles: '',
    destinoId: ''
};

export default function PaquetesPage() {

    const [paquetes, setPaquetes] = useState([]);
    const [destinos, setDestinos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [form, setForm] = useState(VACIO);

    // Obtener paquetes y destinos desde el backend
    const cargar = async () => {
        try {
            setCargando(true);
            setError('');

            const [p, d] = await Promise.all([
                paqueteService.listar(),
                destinoService.listar()
            ]);

            setPaquetes(p);
            setDestinos(d);

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    // Cargar datos al abrir la página
    useEffect(() => {
        cargar();
    }, []);

    // Actualizar los campos del formulario
    const handleChange = (e) => {
        setForm(anterior => ({
            ...anterior,
            [e.target.name]: e.target.value
        }));
    };

    // Crear un paquete turístico
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await paqueteService.crear({
                titulo: form.titulo,
                dias: Number(form.dias),
                precioPorPersona: Number(form.precioPorPersona),
                cuposDisponibles: Number(form.cuposDisponibles),
                destino: {
                    id: Number(form.destinoId)
                }
            });

            setForm(VACIO);
            await cargar();

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="py-4">

            <h2 className="mb-3">Paquetes Turísticos</h2>

            <AlertaError
                mensaje={error}
                onClose={() => setError('')}
            />

            <Row className="g-4">

                <Col md={4}>
                    <Card className="shadow-sm">

                        <Card.Header as="h5">
                            Nuevo Paquete
                        </Card.Header>

                        <Card.Body>
                            <Form onSubmit={handleSubmit}>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="titulo">
                                        Título
                                    </Form.Label>

                                    <Form.Control
                                        id="titulo"
                                        name="titulo"
                                        value={form.titulo}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="dias">
                                        Días
                                    </Form.Label>

                                    <Form.Control
                                        id="dias"
                                        name="dias"
                                        type="number"
                                        min={1}
                                        value={form.dias}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="precioPorPersona">
                                        Precio por persona
                                    </Form.Label>

                                    <Form.Control
                                        id="precioPorPersona"
                                        name="precioPorPersona"
                                        type="number"
                                        min={1000}
                                        value={form.precioPorPersona}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="cuposDisponibles">
                                        Cupos
                                    </Form.Label>

                                    <Form.Control
                                        id="cuposDisponibles"
                                        name="cuposDisponibles"
                                        type="number"
                                        min={0}
                                        value={form.cuposDisponibles}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label htmlFor="destinoId">
                                        Destino
                                    </Form.Label>

                                    <Form.Select
                                        id="destinoId"
                                        name="destinoId"
                                        value={form.destinoId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Seleccione un destino
                                        </option>

                                        {destinos.map(d => (
                                            <option
                                                key={d.id}
                                                value={d.id}
                                            >
                                                {d.ciudad}, {d.pais}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Button
                                    type="submit"
                                    variant="success"
                                    className="w-100"
                                >
                                    Guardar Paquete
                                </Button>

                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8}>
                    <Card className="shadow-sm">

                        <Card.Header as="h5">
                            Paquetes Existentes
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
                                            <th>Título</th>
                                            <th>Destino</th>
                                            <th>Días</th>
                                            <th>Tarifa</th>
                                            <th>Cupos</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {paquetes.map(p => (
                                            <tr key={p.id}>
                                                <td>{p.id}</td>
                                                <td>{p.titulo}</td>
                                                <td>{p.destino?.ciudad}</td>
                                                <td>{p.dias}</td>
                                                <td>
                                                    ${Number(p.precioPorPersona)
                                                        .toLocaleString('es-CL')}
                                                </td>
                                                <td>{p.cuposDisponibles}</td>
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
