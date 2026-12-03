import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService } from '../api/nomadaServices';
import AlertaError from '../components/AlertaError';

const VACIO = {
  nombreCompleto: '',
  email: '',
  telefono: '',
  documentoIdentidad: '',
};

export default function ClientesPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(VACIO);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await clienteService.listar();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await clienteService.crear(formulario);
      setFormulario(VACIO);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await clienteService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Registro de Pasajeros</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Pasajero</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombreCompleto">Nombre completo</Form.Label>
                  <Form.Control
                    id="nombreCompleto"
                    name="nombreCompleto"
                    value={formulario.nombreCompleto}
                    onChange={handleChange}
                    placeholder="Ej: Camila Valdés"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="email">Email</Form.Label>
                  <Form.Control
                    id="email"
                    name="email"
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder="Ej: camila@correo.cl"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +56987654321"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="documentoIdentidad">Documento de identidad</Form.Label>
                  <Form.Control
                    id="documentoIdentidad"
                    name="documentoIdentidad"
                    value={formulario.documentoIdentidad}
                    onChange={handleChange}
                    placeholder="Ej: 18.456.789-2"
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Guardar Pasajero
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Pasajeros Registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Teléfono</th>
                      <th>Documento</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          No hay registros disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombreCompleto}</td>
                          <td>{item.email}</td>
                          <td>{item.telefono}</td>
                          <td>{item.documentoIdentidad}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(item.id)}
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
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