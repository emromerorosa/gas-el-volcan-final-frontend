import { useEffect, useState } from 'react'
import { AuthContext } from './useAuth'
import AuthService from '../services/authService'
import { borrarSesion, guardarSesion, leerSesion } from '../services/sesionStorage'
import { ROL_ADMIN, ROL_CLIENTE, ROL_VENDEDOR, ROLES_PANEL } from '../utils/roles'

// Envuelve la app y comparte la sesión (quién inició sesión y con qué rol) con todos los componentes
export function AuthProvider({ children }) {
  // Al cargar (o recargar) la página, la sesión se recupera desde localStorage
  const [sesion, setSesion] = useState(() => leerSesion())
  const [cargandoSesion, setCargandoSesion] = useState(() => Boolean(leerSesion()?.accessToken))

  // Valida la sesión contra el backend (/api/v1/auth/me) al arrancar o recargar la app.
  // Si el token expiró y se renovó vía interceptor, actualiza los datos reales del perfil.
  // Si la sesión ya no es válida, la limpia automáticamente.
  useEffect(() => {
    let activo = true

    async function validarSesion() {
      const sesionLocal = leerSesion()
      if (!sesionLocal?.accessToken) {
        if (activo) setCargandoSesion(false)
        return
      }

      try {
        const respuesta = await AuthService.me()
        if (!activo) return
        const sesionActualizada = {
          ...leerSesion(),
          correo: respuesta.data.correo,
          nombre: respuesta.data.nombre,
          tipoUsuario: respuesta.data.tipoUsuario,
        }
        guardarSesion(sesionActualizada)
        setSesion(sesionActualizada)
      } catch (error) {
        if (!activo) return
        // Solo cierra sesión si el servidor rechazó la autenticación (401/403).
        // Si es un fallo temporal de red, mantiene la sesión local hasta reconectar.
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          borrarSesion()
          setSesion(null)
        }
      } finally {
        if (activo) setCargandoSesion(false)
      }
    }

    validarSesion()
    return () => {
      activo = false
    }
  }, [])

  // Si la renovación del token falla (ver api.js), se cierra la sesión en toda la aplicación
  useEffect(() => {
    const alExpirar = () => setSesion(null)
    window.addEventListener('sesion-expirada', alExpirar)
    return () => window.removeEventListener('sesion-expirada', alExpirar)
  }, [])

  // Inicia sesión: pide los tokens al backend, los guarda y devuelve los datos del usuario.
  // Si el backend rechaza las credenciales, lanza el error (la página lo muestra).
  async function login(correo, password) {
    const respuesta = await AuthService.login(correo, password)
    guardarSesion(respuesta.data)
    setSesion(respuesta.data)
    return respuesta.data
  }

  // Cierra la sesión: revoca el refresh token en el servidor y borra la sesión local.
  // Aunque el servidor no responda, la sesión local se borra igual.
  async function logout() {
    try {
      if (sesion?.refreshToken) await AuthService.logout(sesion.refreshToken)
    } catch {
      // Sin conexión o token ya vencido: igual se cierra la sesión en este navegador
    } finally {
      borrarSesion()
      setSesion(null)
    }
  }

  const tipo = sesion?.tipoUsuario
  const valor = {
    usuario: sesion ? { correo: sesion.correo, nombre: sesion.nombre, tipoUsuario: tipo } : null,
    estaAutenticado: Boolean(sesion),
    cargandoSesion,
    esAdmin: tipo === ROL_ADMIN,
    esVendedor: tipo === ROL_VENDEDOR,
    esCliente: tipo === ROL_CLIENTE,
    puedeAdministrar: ROLES_PANEL.includes(tipo),
    login,
    logout,
  }

  return <AuthContext value={valor}>{children}</AuthContext>
}