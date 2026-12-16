import { useEffect, useState } from 'react';
import { Table, Button, Form, Card, Row, Col, Badge } from 'react-bootstrap';
import AdminLayout from '../../components/AdminLayout';
import EstadoCarga from '../../components/EstadoCarga';
import CategoriasService from '../../services/categoriasService';
import { mensajeDeError } from '../../services/api';

const normalizarLista = (respuesta) => {
    if (Array.isArray(respuesta)) return respuesta;
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.content)) return respuesta.content;
    if (Array.isArray(respuesta?.data?.content)) return respuesta.data.content;
    return [];
};

export default function AdminCategorias() {
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    // Estado del formulario (crear o editar)
    const [editandoId, setEditandoId] = useState(null);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [activa, setActiva] = useState(true);
    const [guardando, setGuardando] = useState(false);

    const cargarCategorias = async () => {
        setCargando(true);
        setError('');
        try {
            const respuesta = await CategoriasService.listar();
            setCategorias(normalizarLista(respuesta));
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudieron cargar las categorías.'));
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarCategorias();
    }, []);

    const limpiarFormulario = () => {
        setEditandoId(null);
        setNombre('');
        setDescripcion('');
        setActiva(true);
    };

    const iniciarEdicion = (cat) => {
        setEditandoId(cat.id);
        setNombre(cat.nombre || '');
        setDescripcion(cat.descripcion || '');
        setActiva(cat.activa !== false);
        setError('');
        setMensaje('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMensaje('');

        if (!nombre.trim()) {
            setError('El nombre de la categoría es obligatorio.');
            return;
        }

        setGuardando(true);
        try {
            const payload = {
                nombre: nombre.trim(),
                descripcion: descripcion.trim(),
                activa,
            };

            if (editandoId) {
                await CategoriasService.actualizar(editandoId, payload);
                setMensaje('Categoría actualizada correctamente.');
            } else {
                await CategoriasService.crear(payload);
                setMensaje('Categoría creada correctamente.');
            }

            limpiarFormulario();
            await cargarCategorias();
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudo guardar la categoría.'));
        } finally {
            setGuardando(false);
        }
    };

    const handleEliminar = async (cat) => {
        if (!window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) return;
        setError('');
        setMensaje('');
        try {
            await CategoriasService.eliminar(cat.id);
            setMensaje('Categoría eliminada.');
            if (editandoId === cat.id) limpiarFormulario();
            await cargarCategorias();
        } catch (e) {
            setError(mensajeDeError(e, 'No se pudo eliminar la categoría (puede tener productos asociados).'));
        }
    };

    return (
        <AdminLayout>
            <h2>Gestión de Categorías</h2>
            <p className="text-muted">Crea, edita o desactiva las categorías del catálogo de productos</p>

            {mensaje && <div className="alert alert-success py-2 small">{mensaje}</div>}
            <EstadoCarga cargando={cargando} error={error} />

            <Card className="shadow-sm mb-4">
                <Card.Body>
                    <Card.Title className="h6 mb-3">
                        {editandoId ? 'Editar Categoría' : 'Nueva Categoría'}
                    </Card.Title>
                    <Form onSubmit={handleSubmit}>
                        <Row className="g-3 align-items-end">
                            <Col md={4}>
                                <Form.Label>Nombre *</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Ej: Cilindros de Gas"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    disabled={guardando}
                                />
                            </Col>
                            <Col md={5}>
                                <Form.Label>Descripción</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Breve descripción"
                                    value={descripcion}
                                    onChange={(e) => setDescripcion(e.target.value)}
                                    disabled={guardando}
                                />
                            </Col>
                            <Col md={3} className="d-flex gap-2">
                                <Button type="submit" variant="primary" disabled={guardando}>
                                    {guardando ? 'Guardando...' : editandoId ? 'Actualizar' : 'Crear'}
                                </Button>
                                {editandoId && (
                                    <Button type="button" variant="secondary" onClick={limpiarFormulario} disabled={guardando}>
                                        Cancelar
                                    </Button>
                                )}
                            </Col>
                            {editandoId && (
                                <Col xs={12}>
                                    <Form.Check
                                        type="switch"
                                        label="Categoría activa"
                                        checked={activa}
                                        onChange={(e) => setActiva(e.target.checked)}
                                    />
                                </Col>
                            )}
                        </Row>
                    </Form>
                </Card.Body>
            </Card>

            <Table striped bordered hover responsive className="bg-white shadow-sm">
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                    <th style={{ width: '180px' }}>Acciones</th>
                </tr>
                </thead>
                <tbody>
                {categorias.map((cat) => (
                    <tr key={cat.id}>
                        <td>{cat.id}</td>
                        <td className="fw-semibold">{cat.nombre}</td>
                        <td>{cat.descripcion || '-'}</td>
                        <td>
                            <Badge bg={cat.activa !== false ? 'success' : 'secondary'}>
                                {cat.activa !== false ? 'Activa' : 'Inactiva'}
                            </Badge>
                        </td>
                        <td>
                            <Button
                                size="sm"
                                variant="outline-primary"
                                className="me-2"
                                onClick={() => iniciarEdicion(cat)}
                            >
                                Editar
                            </Button>
                            <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleEliminar(cat)}
                            >
                                Eliminar
                            </Button>
                        </td>
                    </tr>
                ))}
                {!cargando && categorias.length === 0 && (
                    <tr>
                        <td colSpan="5" className="text-center text-muted py-3">
                            No hay categorías registradas.
                        </td>
                    </tr>
                )}
                </tbody>
            </Table>
        </AdminLayout>
    );
}