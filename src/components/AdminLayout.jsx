import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import '../styles/admin.css';

export default function AdminLayout({ children }) {
  const { esAdmin } = useAuth();

  const claseActiva = ({ isActive }) => (isActive ? 'active' : '');

  return (
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <h4>Panel Admin</h4>
          <ul className="admin-menu">
            {esAdmin && (
                <li>
                  <NavLink to="/admin" end className={claseActiva}>
                    Dashboard
                  </NavLink>
                </li>
            )}
            <li>
              <NavLink to="/admin/productos" className={claseActiva}>
                Productos
              </NavLink>
            </li>
            {esAdmin && (
                <li>
                  <NavLink to="/admin/categorias" className={claseActiva}>
                    Categorías
                  </NavLink>
                </li>
            )}
            {esAdmin && (
                <li>
                  <NavLink to="/admin/usuarios" className={claseActiva}>
                    Usuarios
                  </NavLink>
                </li>
            )}
            {esAdmin && (
                <li>
                  <NavLink to="/admin/blogs" className={claseActiva}>
                    Blogs
                  </NavLink>
                </li>
            )}
            <li>
              <NavLink to="/admin/pedidos" className={claseActiva}>
                Pedidos
              </NavLink>
            </li>
            {esAdmin && (
                <li>
                  <NavLink to="/admin/contacto" className={claseActiva}>
                    Contacto
                  </NavLink>
                </li>
            )}
          </ul>
        </aside>
        <main className="admin-content">
          {children || <Outlet />}
        </main>
      </div>
  );
}