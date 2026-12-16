import { useState } from 'react';
import ContactoService from '../services/contactoService';
import { mensajeDeError } from '../services/api';

export default function Contacto() {
  // Estados para los campos
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Estados de UI y mensajes
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  const dominiosValidos = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeExito('');

    // 1. Validar campos obligatorios
    if (!nombre.trim() || !correo.trim() || !asunto.trim() || !mensaje.trim()) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    // 2. Validar largo de nombre
    if (nombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }

    // 3. Validar dominio del correo
    const correoMinuscula = correo.trim().toLowerCase();
    const dominioPermitido = dominiosValidos.some((d) => correoMinuscula.endsWith(d));
    if (!dominioPermitido) {
      setError('El correo debe terminar en @duoc.cl, @profesor.duoc.cl o @gmail.com');
      return;
    }

    // 4. Validar largo de asunto y mensaje
    if (asunto.trim().length < 3) {
      setError('El asunto debe tener al menos 3 caracteres.');
      return;
    }

    if (mensaje.length > 500) {
      setError('El mensaje no puede superar los 500 caracteres.');
      return;
    }

    // 5. Envío real al backend (POST /api/v1/contacto)
    setEnviando(true);
    try {
      await ContactoService.enviar({
        nombre: nombre.trim(),
        correo: correoMinuscula,
        asunto: asunto.trim(),
        mensaje: mensaje.trim(),
      });

      setMensajeExito('¡Gracias por comunicarte con nosotros! Tu mensaje fue registrado y te responderemos a la brevedad.');
      setNombre('');
      setCorreo('');
      setAsunto('');
      setMensaje('');
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo enviar tu mensaje. Intenta nuevamente.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-7 col-lg-6">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">

                {/* Título y subtítulo */}
                <div className="text-center mb-4">
                  <span style={{ fontSize: '2.5rem' }}>✉️</span>
                  <h3 className="fw-bold text-primary mt-2">Formulario de Contacto</h3>
                  <p className="text-muted small">
                    ¿Dudas o consultas sobre tu pedido de gas? Escríbenos directamente.
                  </p>
                </div>

                {/* Alertas */}
                {error && <div className="alert alert-danger py-2 small">{error}</div>}
                {mensajeExito && <div className="alert alert-success py-2 small">{mensajeExito}</div>}

                <form onSubmit={handleSubmit}>
                  {/* Nombre */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre completo *</label>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: Juan Pérez"
                        maxLength={100}
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        disabled={enviando}
                    />
                  </div>

                  {/* Correo */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Correo electrónico *</label>
                    <input
                        type="email"
                        className="form-control"
                        placeholder="ejemplo@duoc.cl o @gmail.com"
                        maxLength={100}
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        disabled={enviando}
                    />
                  </div>

                  {/* Asunto */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Asunto *</label>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: Consulta de despacho o cilindro"
                        maxLength={120}
                        value={asunto}
                        onChange={(e) => setAsunto(e.target.value)}
                        disabled={enviando}
                    />
                  </div>

                  {/* Mensaje y Contador */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Mensaje o Consulta *</label>
                    <textarea
                        className="form-control"
                        rows="5"
                        maxLength={500}
                        placeholder="Escribe aquí tu consulta..."
                        value={mensaje}
                        onChange={(e) => setMensaje(e.target.value)}
                        disabled={enviando}
                    ></textarea>

                    {/* Contador dinámico */}
                    <div className="text-end mt-1">
                      <small className={`small ${mensaje.length >= 480 ? 'text-danger fw-bold' : 'text-muted'}`}>
                        {mensaje.length} / 500 caracteres
                      </small>
                    </div>
                  </div>

                  {/* Botón */}
                  <button
                      type="submit"
                      className="btn btn-primary w-100 fw-bold py-2"
                      disabled={enviando}
                  >
                    {enviando ? 'Enviando...' : 'Enviar Mensaje'}
                  </button>
                </form>

              </div>
            </div>
          </div>
        </div>
      </div>
  );
}