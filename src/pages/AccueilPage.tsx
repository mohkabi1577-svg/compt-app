import { useState } from 'react';
import { ChevronRight, CheckCircle, X } from 'lucide-react';
import { getCategory, getCategoryCount, CATEGORY_META, getNextMonthTransferDate } from '../data/categories';
import type { Category } from '../data/categories';
import type { Client } from '../data/clients';

const categoryOrder: Category[] = ['URGENT', 'EN_ATTENTE', 'COMPLET_A_DECLARER', 'DECLARE_CE_MOIS_CI'];

type ViewMode = 'liste' | 'kanban';

interface AccueilPageProps {
  clients: Client[];
  onCategoryTap: (category: Category) => void;
  onClientTap: (clientId: string) => void;
  onWhatsAppTap: () => void;
  onCommentTap: () => void;
}

export default function AccueilPage({ clients, onCategoryTap, onClientTap, onWhatsAppTap, onCommentTap }: AccueilPageProps) {
  const [view, setView] = useState<ViewMode>('liste');
  const [showGuide, setShowGuide] = useState(false);
  const transferDate = getNextMonthTransferDate();

  const grouped = categoryOrder.map((cat) => {
    const meta = CATEGORY_META[cat];
    const count = getCategoryCount(clients, cat);
    const matched = clients.filter((c) => getCategory(c) === cat);
    return { cat, meta, count, clients: matched };
  });

  return (
    <div className="pb-6">
      {/* Section 1: View Toggle */}
      <div className="flex justify-center gap-2 py-3">
        <button
          onClick={() => setView('kanban')}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: view === 'kanban' ? '#1e3a5f' : '#FFFFFF',
            color: view === 'kanban' ? '#FFFFFF' : '#1e3a5f',
            border: view === 'kanban' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          ⊞ Tableau
        </button>
        <button
          onClick={() => setView('liste')}
          className="px-5 py-2 rounded-full text-[13px] font-bold transition-colors"
          style={{
            backgroundColor: view === 'liste' ? '#1e3a5f' : '#FFFFFF',
            color: view === 'liste' ? '#FFFFFF' : '#1e3a5f',
            border: view === 'liste' ? '1.5px solid #1e3a5f' : '1.5px solid #1e3a5f',
          }}
        >
          ☰ Liste
        </button>
      </div>

      {/* Section 2A: Liste View */}
      {view === 'liste' && (
        <div className="px-4 space-y-3.5">
          {grouped.map(({ cat, meta, count }) => (
            <button
              key={cat}
              onClick={() => onCategoryTap(cat)}
              className="w-full bg-white rounded-[14px] p-[18px] text-left min-h-[85px]"
              style={{
                border: `1.5px solid ${meta.color}`,
                borderLeft: `6px solid ${meta.color}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-[30px] leading-none flex-shrink-0">
                  {cat === 'COMPLET_A_DECLARER' ? (
                    <CheckCircle size={30} style={{ color: meta.color }} />
                  ) : (
                    meta.emoji
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-bold leading-tight" style={{ color: meta.color }}>
                    {meta.buttonTitle}
                  </p>
                  <p className="text-[12px] text-gray-500 mt-0.5 leading-snug">
                    {meta.buttonSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="text-[36px] font-bold leading-none" style={{ color: meta.color }}>
                    {count}
                  </span>
                  {cat === 'DECLARE_CE_MOIS_CI' && (
                    <span className="text-[10px] text-gray-400 block -mt-4">
                      Transfert auto le {transferDate}
                    </span>
                  )}
                  <ChevronRight size={14} className="text-gray-400 ml-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Section 2B: Kanban View */}
      {view === 'kanban' && (
        <div className="px-4 overflow-x-auto">
          <div className="flex gap-2.5 pb-2" style={{ minWidth: `${4 * 170}px` }}>
            {grouped.map(({ cat, meta, count, clients: matched }) => (
              <div
                key={cat}
                className="flex-shrink-0 rounded-xl overflow-hidden"
                style={{ width: 160, backgroundColor: '#F5F5F5' }}
              >
                <div
                  className="px-2 py-2.5"
                  style={{ backgroundColor: meta.color }}
                >
                  <p className="text-white text-[13px] font-bold flex items-center gap-1">
                    {cat === 'COMPLET_A_DECLARER' ? (
                      <CheckCircle size={14} />
                    ) : (
                      meta.emoji
                    )} {meta.label} ({count})
                  </p>
                </div>
                <div className="p-2 space-y-2">
                  {matched.map((client) => (
                    <button
                      key={client.id}
                      onClick={() => onClientTap(client.id)}
                      className="w-full bg-white rounded-lg p-2.5 text-left"
                      style={{
                        borderLeft: `4px solid ${meta.color}`,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                      }}
                    >
                      <p className="text-[13px] font-bold" style={{ color: '#1e3a5f' }}>
                        {client.name}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {client.regime}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Éch: {new Date(client.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </p>
                    </button>
                  ))}
                  {matched.length === 0 && (
                    <div className="text-center py-3">
                      <span className="text-[20px] text-gray-300 block">{meta.emoji}</span>
                      <p className="text-[10px] text-gray-400 mt-1">Aucun dossier</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 4: WhatsApp Banner */}
      <div className="px-4 mt-4">
        <button
          onClick={onWhatsAppTap}
          className="w-full rounded-xl px-4 py-3.5 text-center"
          style={{ backgroundColor: '#16A34A' }}
        >
          <p className="text-white text-[13px] leading-snug">
            Waqti a envoyé 4 messages WhatsApp cette semaine — sans aucune action de votre part
          </p>
        </button>
      </div>

      {/* Section 5: Comment ça marche */}
      <div className="px-4 mt-4 flex justify-start">
        <button
          onClick={onCommentTap}
          className="text-[14px] font-medium"
          style={{ color: '#0D9488' }}
        >
          Comment ça marche ? →
        </button>
      </div>

      {/* Guide modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setShowGuide(false)}>
          <div
            className="w-full max-w-md bg-white rounded-t-[20px] p-5 pb-8 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto" />
              <button onClick={() => setShowGuide(false)} className="text-gray-400 -mr-1">
                <X size={20} />
              </button>
            </div>
            <p className="text-[16px] font-bold text-center" style={{ color: '#1e3a5f' }}>
              Comment ça marche ?
            </p>
            <div className="mt-4 space-y-2.5">
              {[
                'Ajouter client → Fiche → Checklist pièces',
                'Waqti envoie WhatsApp auto J-5/J-3',
                'Client répond → cochez les pièces reçues',
                'Bouton "Confirmer" → passe en "Déclaré"',
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
                    style={{ backgroundColor: '#1e3a5f' }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-[13px] text-gray-600 leading-snug pt-0.5">{step}</p>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full mt-5 py-2.5 rounded-xl text-[13px] font-semibold text-white"
              style={{ backgroundColor: '#1e3a5f' }}
            >
              Compris !
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
