interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export default function SearchBar({
  searchTerm,
  onSearchChange,
}: SearchBarProps) {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '480px' }}>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Buscar meme por título, descripción o etiqueta..."
        style={{
          width: '100%',
          padding: '0.65rem 1rem 0.65rem 2.5rem',
          backgroundColor: '#18191f',
          border: '1px solid #292a32',
          borderRadius: '8px',
          color: '#ececf2',
          fontSize: '0.9rem',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: '0.85rem',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#898b98',
          fontSize: '0.9rem',
          pointerEvents: 'none',
        }}
      >
        🔍
      </span>
    </div>
  );
}
