import { useEffect, useState } from 'react';
import { Table, Button, Badge } from 'react-bootstrap';
import AdminLayout from '../../components/AdminLayout';
import EstadoCarga from '../../components/EstadoCarga';
import ContactoService from '../../services/contactoService';
import { mensajeDeError } from '../../services/api';

const normalizarLista = (respuesta) => {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data?.content)) return respuesta.data.content;
    return [];
};

export default function AdminContacto() {
    const [mensajes, setMensajes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargarMensajes = async () => {
        setCargando(true);
        setError('');
        try {
            const respuesta = await ContactoService.listar();
            setMensajes(normalizarLista(respuesta));
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudieron cargar los mensajes de contacto.'));
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarMensajes();
    }, []);

    const handleMarcarLeido = async (id) => {
        try {
            await ContactoService.marcarLeido(id);
            await cargarMensajes();
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudo actualizar el estado del mensaje.'));
        }
    };

    const handleEliminar = async (id) => {
        if (!window.confirm('¿Eliminar este mensaje de contacto?')) return;
        try {
            await ContactoService.eliminar(id);
            await cargarMensajes();
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudo eliminar el mensaje.'));
        }
    };

    return (
        <AdminLayout>
            <h2>Mensajes de Contacto</h2>
            <p className="text-muted">Consultas enviadas por clientes desde el formulario público</p>

            <EstadoCarga cargando={cargando} error={error} />

            <Table striped bordered hover responsive className="bg-white shadow-sm mt-3">
                <thead>
                <tr>
                    <th>Fecha</th>
                    <th>Remitente</th>
                    <th>Asunto</th>
                    <th>Mensaje</th>
                    <th>Estado</th>
                    <th style={{ width: '190px' }}>Acciones</th>
                </tr>
                </thead>
                <tbody>
                {mensajes.map((m) => (
                    <tr key={m.id}>
                        <td className="small text-muted">
                            {m.fechaCreacion ? new Date(m.fechaCreacion).toLocaleString('es-CL') : '-'}
                        </td>
                        <td>
                            <div className="fw-semibold">{m.nombre}</div>
                            <div className="small text-muted">{m.correo}</div>
                        </td>
                        <td className="fw-semibold">{m.asunto}</td>
                        <td>{m.mensaje}</td>
                        <td>
                            <Badge bg={m.leido ? 'secondary' : 'primary'}>
                                {m.leido ? 'Leído' : 'Nuevo'}
                            </Badge>
                        </td>
                        <td>
                            {!m.leido && (
                                <Button
                                    size="sm"
                                    variant="outline-success"
                                    className="me-2"
                                    onClick={() => handleMarcarLeido(m.id)}
                                >
                                    Marcar leído
                                </Button>
                            )}
                            <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleEliminar(m.id)}
                            >
                                Eliminar
                            </Button>
                        </td>
                    </tr>
                ))}
                {!cargando && mensajes.length === 0 && (
                    <tr>
                        <td colSpan="6" className="text-center text-muted py-3">
                            No hay mensajes de contacto recibidos.
                        </td>
                    </tr>
                )}
                </tbody>
            </Table>
        </AdminLayout>
    );
}