import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { destinoService } from '../api/nomadaServices';
import AlertaError from '../components/AlertaError';

const VACIO = { ciudad: '', pais: '', descripcion: '', imagenUrl: '' };

export default function DestinosPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(VACIO);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await destinoService.listar();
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
      await destinoService.crear(formulario);
      setFormulario(VACIO);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      await destinoService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Destinos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Destino</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="ciudad">Ciudad</Form.Label>
                  <Form.Control
                    id="ciudad"
                    name="ciudad"
                    value={formulario.ciudad}
                    onChange={handleChange}
                    placeholder="Ej: Puerto Natales"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="pais">País</Form.Label>
                  <Form.Control
                    id="pais"
                    name="pais"
                    value={formulario.pais}
                    onChange={handleChange}
                    placeholder="Ej: Chile"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="descripcion">Descripción</Form.Label>
                  <Form.Control
                    id="descripcion"
                    name="descripcion"
                    value={formulario.descripcion}
                    onChange={handleChange}
                    placeholder="Ej: Puerta de entrada a Torres del Paine"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="imagenUrl">Imagen (URL, opcional)</Form.Label>
                  <Form.Control
                    id="imagenUrl"
                    name="imagenUrl"
                    value={formulario.imagenUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Guardar Destino
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Destinos Existentes</Card.Header>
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
                      <th>Ciudad</th>
                      <th>País</th>
                      <th>Descripción</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">
                          No hay registros disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.ciudad}</td>
                          <td>{item.pais}</td>
                          <td>{item.descripcion}</td>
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