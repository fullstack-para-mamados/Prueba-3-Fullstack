import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import InicioPage from './pages/InicioPage';
import DestinosPage from './pages/DestinosPage';
import ClientesPage from './pages/ClientesPage';
import PaquetesPage from './pages/PaquetesPage';
import ReservasPage from './pages/ReservasPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="Nómada Austral" />
      <Container>
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/destinos" element={<DestinosPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="/paquetes" element={<PaquetesPage />} />
          <Route path="/reservas" element={<ReservasPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}
