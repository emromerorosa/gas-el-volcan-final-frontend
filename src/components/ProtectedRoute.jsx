import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// Protege una ruta: exige sesión iniciada y, opcionalmente, uno de los roles indicados.
//   <ProtectedRoute roles={['Administrador']}> ...página... </ProtectedRoute>
//   - Mientras valida el token con /api/v1/auth/me: muestra carga sin redirigir antes de tiempo.
//   - Sin sesión: lleva al login y recuerda a dónde quería ir.
//   - Con sesión pero con un rol no permitido: lleva a "No autorizado".
function ProtectedRoute({ roles, children }) {
  const { usuario, cargandoSesion } = useAuth()
  const ubicacion = useLocation()

  if (cargandoSesion) {
    return (
        <div className="container py-5 text-center text-muted">
          Verificando sesión...
        </div>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: ubicacion }} />
  }
  if (roles && !roles.includes(usuario.tipoUsuario)) {
    return <Navigate to="/no-autorizado" replace />
  }
  return children
}

export default ProtectedRoute