import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function InicioPage() {
  return (
    <Row className="justify-content-center mt-4">
      <Col md={8}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <Card.Title as="h2">Nomada Austral</Card.Title  >
            <Card.Text className="text-muted">
                Desde este panel puedes gestionar los destinos, los pasajeros,
                los paquetes turísticos y las reservas de Nómada Austral.
            </Card.Text>
            <Button as={Link} to="/destinos" variant="primary">
              Ver Destinos
            </Button>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}