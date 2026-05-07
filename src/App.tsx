import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import NavBar, { type TabId } from './components/NavBar';
import Onboarding, { hasSeenOnboarding } from './components/Onboarding';
import AccueilPage from './pages/AccueilPage';
import ClientsPage from './pages/ClientsPage';
import CalendrierFiscalPage from './pages/CalendrierFiscalPage';
import ParametresPage from './pages/ParametresPage';
import WhatsAppMessagesPage from './pages/WhatsAppMessagesPage';
import CommentCaMarchePage from './pages/CommentCaMarchePage';
import NotificationsPage from './pages/NotificationsPage';
import FicheClientPage from './pages/FicheClientPage';
import WhatsAppHistoryPage from './pages/WhatsAppHistoryPage';
import AddClientPage from './pages/AddClientPage';
import { clients as initialClients } from './data/clients';
import { getAlertCount } from './data/categories';
import type { Category } from './data/categories';
import type { Client } from './data/clients';

type SubPage = 'whatsapp' | 'comment' | 'notifications' | 'fiche' | 'whatsapp-history' | 'add-client' | null;

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('accueil');
  const [subPage, setSubPage] = useState<SubPage>(null);
  const [clientFilter, setClientFilter] = useState<Category | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientsList, setClientsList] = useState<Client[]>(initialClients);
  const [toast, setToast] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(!hasSeenOnboarding());

  useEffect(() => {
    if (showOnboarding) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [showOnboarding]);

  const alertCount = getAlertCount(clientsList);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleCategoryTap = useCallback((category: Category) => {
    setClientFilter(category);
    setActiveTab('clients');
    setSubPage(null);
  }, []);

  const handleBellClick = useCallback(() => {
    setSubPage('notifications');
  }, []);

  const handleWhatsAppTap = useCallback(() => {
    setSubPage('whatsapp');
  }, []);

  const handleCommentTap = useCallback(() => {
    setSubPage('comment');
  }, []);

  const handleClientTap = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setSubPage('fiche');
  }, []);

  const handleAddClient = useCallback(() => {
    setSubPage('add-client');
  }, []);

  const handleWhatsAppHistory = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setSubPage('whatsapp-history');
  }, []);

  const handleBackFromSub = useCallback(() => {
    setSubPage(null);
    setSelectedClientId(null);
  }, []);

  const handleTabChange = useCallback((tab: TabId) => {
    setActiveTab(tab);
    setSubPage(null);
    setClientFilter(null);
    setSelectedClientId(null);
  }, []);

  const handleUpdateClient = useCallback((updated: Client) => {
    setClientsList((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  }, []);

  const handleDeclared = useCallback((clientName: string) => {
    showToast(`✅ Déclaration confirmée — ${clientName} transféré vers Déclarés`);
    setTimeout(() => {
      setSubPage(null);
      setSelectedClientId(null);
    }, 500);
  }, [showToast]);

  const handleAddNewClient = useCallback((client: Client) => {
    setClientsList((prev) => [...prev, client]);
    showToast('✅ Client ajouté avec succès');
    setTimeout(() => {
      setSubPage(null);
      setActiveTab('clients');
      setClientFilter(null);
    }, 500);
  }, [showToast]);

  const selectedClient = selectedClientId
    ? clientsList.find((c) => c.id === selectedClientId) ?? null
    : null;

  // Onboarding overlay
  if (showOnboarding) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <Header alertCount={alertCount} onBellClick={handleBellClick} />
          <NavBar activeTab={activeTab} onTabChange={handleTabChange} />
          <main className="flex-1 overflow-y-auto relative">
            <AccueilPage
              clients={clientsList}
              onCategoryTap={handleCategoryTap}
              onClientTap={handleClientTap}
              onWhatsAppTap={handleWhatsAppTap}
              onCommentTap={handleCommentTap}
            />
          </main>
        </div>
        <Onboarding onClose={() => setShowOnboarding(false)} />
      </div>
    );
  }

  // Sub-page rendering
  if (subPage === 'notifications') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <NotificationsPage clients={clientsList} onBack={handleBackFromSub} onClientTap={handleClientTap} />
          </main>
        </div>
      </div>
    );
  }

  if (subPage === 'whatsapp') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <WhatsAppMessagesPage onBack={handleBackFromSub} />
          </main>
        </div>
      </div>
    );
  }

  if (subPage === 'comment') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <CommentCaMarchePage onBack={handleBackFromSub} />
          </main>
        </div>
      </div>
    );
  }

  if (subPage === 'fiche' && selectedClient) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <FicheClientPage
              client={selectedClient}
              onBack={handleBackFromSub}
              onWhatsAppHistory={handleWhatsAppHistory}
              onUpdateClient={handleUpdateClient}
              onDeclared={handleDeclared}
            />
          </main>
        </div>
      </div>
    );
  }

  if (subPage === 'whatsapp-history' && selectedClientId) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <WhatsAppHistoryPage
              clientId={selectedClientId}
              onBack={handleBackFromSub}
            />
          </main>
        </div>
      </div>
    );
  }

  if (subPage === 'add-client') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
        <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <AddClientPage
              onBack={handleBackFromSub}
              onAdd={handleAddNewClient}
            />
          </main>
        </div>
      </div>
    );
  }

  // Main tab pages
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F0F4F8' }}>
      <div className="mx-auto max-w-[390px] min-h-screen flex flex-col">
        <Header alertCount={alertCount} onBellClick={handleBellClick} />
        <NavBar activeTab={activeTab} onTabChange={handleTabChange} />
        <main className="flex-1 overflow-y-auto relative">
          {toast && (
            <div className="absolute top-3 left-0 right-0 z-50 flex justify-center px-4">
              <div className="bg-green-600 text-white text-[13px] font-semibold px-4 py-2.5 rounded-xl shadow-lg text-center max-w-[360px]">
                {toast}
              </div>
            </div>
          )}

          {activeTab === 'accueil' ? (
            <AccueilPage
              clients={clientsList}
              onCategoryTap={handleCategoryTap}
              onClientTap={handleClientTap}
              onWhatsAppTap={handleWhatsAppTap}
              onCommentTap={handleCommentTap}
            />
          ) : activeTab === 'clients' ? (
            <ClientsPage
              clients={clientsList}
              filter={clientFilter}
              onClientTap={handleClientTap}
              onAddClient={handleAddClient}
            />
          ) : activeTab === 'echeances' ? (
            <CalendrierFiscalPage clients={clientsList} onClientTap={handleClientTap} />
          ) : (
            <ParametresPage />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
