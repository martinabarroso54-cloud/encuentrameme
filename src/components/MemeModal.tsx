import { useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  IconWhatsApp,
  IconInstagram,
  IconTwitter,
  IconDownload,
} from './Icons';

interface Meme {
  id: string;
  title: string;
  description: string;
  type: 'image' | 'gif';
  imageUrl: string;
  tags: string[];
}

interface MemeModalProps {
  meme: Meme;
  onClose: () => void;
  onDeleteSuccess: (id: string) => void;
  onTagClick?: (tag: string) => void;
  isAdmin?: boolean;
  onRequestAdmin?: (actionOnSuccess?: () => void) => void;
}

export default function MemeModal({
  meme,
  onClose,
  onDeleteSuccess,
  onTagClick,
  isAdmin = false,
  onRequestAdmin,
}: MemeModalProps) {
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const showFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(''), 2500);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(meme.imageUrl);
      showFeedback('¡Enlace copiado al portapapeles!');
    } catch (err) {
      console.error('Error al copiar enlace:', err);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(meme.imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${meme.title.toLowerCase().replace(/\s+/g, '_')}.${
        meme.type === 'gif' ? 'gif' : 'png'
      }`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.open(meme.imageUrl, '_blank');
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Mira este meme: "${meme.title}" ${meme.imageUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareX = () => {
    const text = encodeURIComponent(meme.title);
    const url = encodeURIComponent(meme.imageUrl);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      '_blank'
    );
  };

  const handleShareInstagram = async () => {
    await handleCopyLink();
    showFeedback('¡Enlace copiado! Pégalo en tu historia de Instagram');
  };

  const executeDelete = async () => {
    if (
      !window.confirm(`¿Estás seguro de que deseas eliminar "${meme.title}"?`)
    )
      return;

    setIsDeleting(true);
    try {
      const { error: dbError } = await supabase
        .from('memes')
        .delete()
        .eq('id', meme.id);

      if (dbError) throw dbError;

      const urlParts = meme.imageUrl.split('/memes/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('memes').remove([filePath]);
      }

      onDeleteSuccess(meme.id);
      onClose();
    } catch (err: any) {
      alert('Error al eliminar: ' + (err.message || 'Inténtalo de nuevo.'));
      setIsDeleting(false);
    }
  };

  const handleDelete = () => {
    if (!isAdmin) {
      onRequestAdmin?.(() => executeDelete());
    } else {
      executeDelete();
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
        zIndex: 1000,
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
          maxWidth: '480px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          padding: '1.25rem',
          boxSizing: 'border-box',
          gap: '1rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '0.85rem',
            right: '0.85rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#898b98',
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          ✕
        </button>

        <div
          style={{
            width: '100%',
            maxHeight: '340px',
            backgroundColor: '#090a0d',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #1f2029',
          }}
        >
          <img
            src={meme.imageUrl}
            alt={meme.title}
            style={{
              maxWidth: '100%',
              maxHeight: '340px',
              objectFit: 'contain',
            }}
          />
        </div>

        <div
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
        >
          <h2
            style={{
              fontSize: '1.2rem',
              fontWeight: 700,
              color: '#ececf2',
              margin: 0,
            }}
          >
            {meme.title}
          </h2>
          {meme.description && (
            <p
              style={{
                fontSize: '0.85rem',
                color: '#898b98',
                margin: 0,
                lineHeight: 1.4,
              }}
            >
              {meme.description}
            </p>
          )}
        </div>

        {meme.tags && meme.tags.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            {meme.tags.map((tag, idx) => (
              <button
                key={idx}
                onClick={() => onTagClick?.(tag)}
                title={`Filtrar por #${tag}`}
                style={{
                  backgroundColor: '#1c1b26',
                  color: '#a58bfa',
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.55rem',
                  borderRadius: '6px',
                  border: '1px solid #2e2a40',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {feedbackMessage && (
          <div
            style={{
              backgroundColor: '#14291d',
              border: '1px solid #234d34',
              color: '#4ade80',
              fontSize: '0.8rem',
              padding: '0.45rem',
              borderRadius: '6px',
              textAlign: 'center',
              fontWeight: 500,
            }}
          >
            {feedbackMessage}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            borderTop: '1px solid #1f2029',
            paddingTop: '0.85rem',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '0.4rem',
            }}
          >
            <button
              onClick={handleShareWhatsApp}
              title="Compartir en WhatsApp"
              style={{
                backgroundColor: '#161d19',
                color: '#25D366',
                border: '1px solid #1f3629',
                padding: '0.5rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              <IconWhatsApp size={16} color="#25D366" /> WhatsApp
            </button>

            <button
              onClick={handleShareX}
              title="Compartir en X"
              style={{
                backgroundColor: '#17181c',
                color: '#ececf2',
                border: '1px solid #262730',
                padding: '0.5rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              <IconTwitter size={15} color="#ececf2" /> X
            </button>

            <button
              onClick={handleShareInstagram}
              title="Compartir en Instagram"
              style={{
                backgroundColor: '#211720',
                color: '#e6683c',
                border: '1px solid #3d2235',
                padding: '0.5rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              <IconInstagram size={16} color="#e6683c" /> Instagram
            </button>

            <button
              onClick={handleCopyLink}
              title="Copiar Enlace Directo"
              style={{
                backgroundColor: '#1b1b26',
                color: '#a58bfa',
                border: '1px solid #2c2a40',
                padding: '0.5rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              🔗 Copiar
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
            <button
              onClick={handleDownload}
              style={{
                flex: 2,
                backgroundColor: '#a58bfa',
                color: '#111216',
                border: 'none',
                padding: '0.65rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <IconDownload size={16} color="#111216" /> Descargar{' '}
              {meme.type.toUpperCase()}
            </button>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                color: '#f87171',
                border: '1px solid #3d2222',
                padding: '0.65rem',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.8rem',
                cursor: isDeleting ? 'wait' : 'pointer',
              }}
            >
              {isDeleting ? '...' : isAdmin ? '🗑️ Eliminar' : '🔒 Eliminar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
