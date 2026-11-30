interface Meme {
  id: string;
  title: string;
  description: string;
  type: 'image' | 'gif';
  imageUrl: string;
  tags: string[];
}

interface MemeCardProps {
  meme: Meme;
  onClick: () => void;
}

export default function MemeCard({ meme, onClick }: MemeCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: '#18191f',
        border: '1px solid #292a32',
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease, border-color 0.2s ease',
        boxSizing: 'border-box',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.borderColor = '#a58bfa';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = '#292a32';
      }}
    >
      <div
        style={{
          width: '100%',
          height: '220px',
          backgroundColor: '#0d0e12',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <img
          src={meme.imageUrl}
          alt={meme.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <span
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            backgroundColor:
              meme.type === 'gif' ? '#a58bfa' : 'rgba(17, 18, 22, 0.75)',
            color: meme.type === 'gif' ? '#111216' : '#ececf2',
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '0.2rem 0.5rem',
            borderRadius: '4px',
            backdropFilter: 'blur(4px)',
            textTransform: 'uppercase',
          }}
        >
          {meme.type}
        </span>
      </div>

      <div
        style={{
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem',
        }}
      >
        <h3
          style={{
            fontSize: '1rem',
            fontWeight: 600,
            color: '#ececf2',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {meme.title}
        </h3>
        {meme.description && (
          <p
            style={{
              fontSize: '0.8rem',
              color: '#898b98',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {meme.description}
          </p>
        )}
      </div>
    </div>
  );
}
