import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Images from './pages/Images';
import Gifs from './pages/Gifs';
import Import from './pages/Import';
import AdminPinModal from './components/AdminPinModal';

export default function App() {
  const [activePage, setActivePage] = useState<'images' | 'gifs' | 'import'>(
    'images'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pendingPage, setPendingPage] = useState<'import' | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const handlePageChange = (page: 'images' | 'gifs' | 'import') => {
    if (page === 'import' && !isAdmin) {
      setPendingPage('import');
      setShowPinModal(true);
    } else {
      setActivePage(page);
    }
  };

  const handleRequestAdmin = (actionOnSuccess?: () => void) => {
    if (actionOnSuccess) {
      setPendingAction(() => actionOnSuccess);
    }
    setShowPinModal(true);
  };

  const handleAdminSuccess = () => {
    setIsAdmin(true);
    setShowPinModal(false);

    if (pendingPage) {
      setActivePage(pendingPage);
      setPendingPage(null);
    }

    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#0d0e12',
        color: '#ececf2',
      }}
    >
      <Sidebar
        activePage={activePage}
        setActivePage={handlePageChange}
        isAdmin={isAdmin}
        onRequestAdmin={() => handleRequestAdmin()}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header
          activePage={activePage}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <main style={{ padding: '2rem', flex: 1 }}>
          {activePage === 'images' && (
            <Images
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              isAdmin={isAdmin}
              onRequestAdmin={handleRequestAdmin}
            />
          )}
          {activePage === 'gifs' && (
            <Gifs
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              isAdmin={isAdmin}
              onRequestAdmin={handleRequestAdmin}
            />
          )}
          {activePage === 'import' && <Import />}
        </main>
      </div>

      {showPinModal && (
        <AdminPinModal
          onSuccess={handleAdminSuccess}
          onClose={() => {
            setShowPinModal(false);
            setPendingPage(null);
            setPendingAction(null);
          }}
        />
      )}
    </div>
  );
}
