// src/services/categoriasService.js
import api from './api'

const RUTA = '/categorias'

function aCuerpo(categoria) {
    return {
        nombre: categoria.nombre?.trim(),
        descripcion: categoria.descripcion?.trim() || null,
        activa: categoria.activa !== false,
    }
}

const CategoriasService = {
    listar() {
        return api.get(RUTA).then((r) => r.data)
    },

    obtener(id) {
        return api.get(`${RUTA}/${id}`).then((r) => r.data)
    },

    crear(categoria) {
        return api.post(RUTA, aCuerpo(categoria)).then((r) => r.data)
    },

    actualizar(id, categoria) {
        return api.put(`${RUTA}/${id}`, aCuerpo(categoria)).then((r) => r.data)
    },

    eliminar(id) {
        return api.delete(`${RUTA}/${id}`)
    },
}

export default CategoriasService