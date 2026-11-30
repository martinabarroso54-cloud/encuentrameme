import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { IconImage, IconGif } from './Icons';

interface SidebarProps {
  activePage: 'images' | 'gifs' | 'import';
  setActivePage: (page: 'images' | 'gifs' | 'import') => void;
  isAdmin: boolean;
  onRequestAdmin: () => void;
}

export default function Sidebar({
  activePage,
  setActivePage,
  isAdmin,
  onRequestAdmin,
}: SidebarProps) {
  const [totalCount, setTotalCount] = useState<number | null>(null);

  useEffect(() => {
    fetchTotalCount();
  }, [activePage]);

  const fetchTotalCount = async () => {
    try {
      const { count, error } = await supabase
        .from('memes')
        .select('*', { count: 'exact', head: true });

      if (!error && count !== null) {
        setTotalCount(count);
      }
    } catch (err) {
      console.error('Error al obtener conteo:', err);
    }
  };

  const navItems = [
    { id: 'images', label: 'Imágenes', icon: <IconImage size={18} /> },
    { id: 'gifs', label: 'GIFs', icon: <IconGif size={18} /> },
    { id: 'import', label: 'Importar', icon: '➕' },
  ] as const;

  return (
    <aside
      style={{
        width: '240px',
        backgroundColor: '#111216',
        borderRight: '1px solid #292a32',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.5rem 1rem',
        boxSizing: 'border-box',
        minHeight: '100vh',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: '0.25rem',
          }}
        >
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#a58bfa',
                color: '#111216',
                fontWeight: 800,
                fontSize: '1.2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              M
            </div>
            <div>
              <h2
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#ececf2',
                  margin: 0,
                }}
              >
                Meme Finder
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#898b98' }}>
                Biblioteca personal
              </span>
            </div>
          </div>
        </div>

        <nav
          style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0 0.75rem',
              marginBottom: '0.4rem',
            }}
          >
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#5c5e6b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Biblioteca
            </span>
            {totalCount !== null && (
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#a58bfa',
                  backgroundColor: '#211f2d',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  border: '1px solid #322b48',
                }}
              >
                {totalCount} {totalCount === 1 ? 'MEME' : 'MEMES'}
              </span>
            )}
          </div>

          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isActive ? '#211f2d' : 'transparent',
                  color: isActive ? '#a58bfa' : '#898b98',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                {typeof item.icon === 'string' ? (
                  <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                ) : (
                  item.icon
                )}
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div
        style={{
          paddingTop: '1rem',
          borderTop: '1px solid #292a32',
          paddingLeft: '0.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <p
          style={{
            fontSize: '0.75rem',
            color: '#5c5e6b',
            margin: 0,
            fontWeight: 500,
          }}
        >
          MEME FINDER · v0.1
        </p>
        <button
          onClick={onRequestAdmin}
          title={
            isAdmin
              ? 'Modo Administrador Activo'
              : 'Desbloquear permisos de Admin'
          }
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: isAdmin ? '#4ade80' : '#5c5e6b',
            fontSize: '0.85rem',
            cursor: 'pointer',
            padding: '0.2rem',
          }}
        >
          {isAdmin ? '🔓' : '🔒'}
        </button>
      </div>
    </aside>
  );
}
