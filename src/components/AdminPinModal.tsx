import { useState } from 'react';

interface AdminPinModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

// Clave secreta de acceso
const ADMIN_PIN = '1810';

export default function AdminPinModal({
  onSuccess,
  onClose,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      onSuccess();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(5, 6, 8, 0.88)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '1rem',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#13141a',
          border: '1px solid #262730',
          borderRadius: '16px',
          maxWidth: '360px',
          width: '100%',
          padding: '1.5rem',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '2rem' }}>🔒</div>
        <div>
          <h3
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: '#ececf2',
              margin: 0,
            }}
          >
            Modo Administrador
          </h3>
          <p
            style={{
              fontSize: '0.8rem',
              color: '#898b98',
              marginTop: '0.25rem',
            }}
          >
            Ingresa el PIN de 4 dígitos para desbloquear la importación y
            eliminación.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
        >
          <input
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError(false);
            }}
            placeholder="****"
            autoFocus
            style={{
              width: '100%',
              backgroundColor: '#090a0d',
              border: `1px solid ${error ? '#f87171' : '#262730'}`,
              borderRadius: '8px',
              padding: '0.65rem',
              color: '#ececf2',
              fontSize: '1.2rem',
              textAlign: 'center',
              letterSpacing: '0.5em',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />

          {error && (
            <span
              style={{ fontSize: '0.75rem', color: '#f87171', fontWeight: 500 }}
            >
              PIN incorrecto. Inténtalo de nuevo.
            </span>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                color: '#898b98',
                border: '1px solid #262730',
                padding: '0.6rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                flex: 1,
                backgroundColor: '#a58bfa',
                color: '#111216',
                border: 'none',
                padding: '0.6rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Desbloquear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
