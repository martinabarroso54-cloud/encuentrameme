import SearchBar from './SearchBar';

interface HeaderProps {
  activePage: 'images' | 'gifs' | 'import';
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export default function Header({
  activePage,
  searchTerm,
  onSearchChange,
}: HeaderProps) {
  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        borderBottom: '1px solid #292a32',
        backgroundColor: '#111216',
        height: '65px',
        boxSizing: 'border-box',
      }}
    >
      {activePage !== 'import' ? (
        <SearchBar searchTerm={searchTerm} onSearchChange={onSearchChange} />
      ) : (
        <div style={{ fontWeight: 600, color: '#a58bfa', fontSize: '0.95rem' }}>
          Modo Importación
        </div>
      )}
    </header>
  );
}
