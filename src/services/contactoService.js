// src/services/contactoService.js
import api from './api'

const ContactoService = {
    enviar(datos) {
        return api.post('/contacto', datos)
    },

    listar() {
        return api.get('/contacto')
    },

    marcarLeido(id) {
        return api.patch(`/contacto/${id}/leido`)
    },

    eliminar(id) {
        return api.delete(`/contacto/${id}`)
    },
}

export default ContactoService