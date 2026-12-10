import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, Heart, Plus, Trash2, CalendarDays, MessageCircle, X } from 'lucide-react';
import type { MemoryEntry } from './types';

const STORAGE_KEY = 'alguns-momentos-registros-v1';

function readEntries(): MemoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MemoryEntry =>
        typeof item?.id === 'string' &&
        typeof item?.createdAt === 'string' &&
        typeof item?.note === 'string',
    );
  } catch {
    return [];
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function groupByDate(entries: MemoryEntry[]) {
  return entries.reduce<Record<string, MemoryEntry[]>>((groups, entry) => {
    const date = new Date(entry.createdAt);
    const key = new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(date);
    (groups[key] ??= []).push(entry);
    return groups;
  }, {});
}

export default function App() {
  const [entries, setEntries] = useState<MemoryEntry[]>(readEntries);
  const [note, setNote] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const groupedEntries = useMemo(() => groupByDate(entries), [entries]);

  function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newEntry: MemoryEntry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      note: note.trim(),
    };
    setEntries((current) => [newEntry, ...current]);
    setNote('');
    setIsFormOpen(false);
  }

  function deleteEntry(id: string) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setShowDeleteConfirm(null);
  }

  function exportEntries() {
    const content = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        total: entries.length,
        entries,
      },
      null,
      2,
    );
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meus-momentos-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Página inicial">
          <span className="brand-mark"><Heart size={17} strokeWidth={1.7} /></span>
          <span>um diário particular</span>
        </a>
        <button
          className="icon-button export-button"
          onClick={exportEntries}
          disabled={entries.length === 0}
          aria-label="Exportar registros"
          title="Salvar uma cópia dos registros"
        >
          <Download size={17} />
          <span>Exportar</span>
        </button>
      </header>

      <section className="intro">
        <div className="eyebrow"><span /> PEQUENOS REGISTROS <span /></div>
        <h1>Alguns momentos<span>...</span></h1>
        <p>Pequenos registros de quando lembrei de você.</p>
        <div className="counter-card">
          <div className="counter-icon"><Heart size={20} strokeWidth={1.5} /></div>
          <strong>{String(entries.length).padStart(2, '0')}</strong>
          <span>{entries.length === 1 ? 'momento registrado' : 'momentos registrados'}</span>
        </div>
      </section>

      <section className="action-area" aria-label="Adicionar registro">
        {!isFormOpen ? (
          <button className="primary-button" onClick={() => setIsFormOpen(true)}>
            <Plus size={18} /> Registrar um momento
          </button>
        ) : (
          <form className="entry-form" onSubmit={addEntry}>
            <div className="form-heading">
              <div>
                <span className="form-kicker">UM NOVO REGISTRO</span>
                <h2>O que passou pela sua cabeça?</h2>
              </div>
              <button type="button" className="close-button" onClick={() => setIsFormOpen(false)} aria-label="Fechar">
                <X size={18} />
              </button>
            </div>
            <label htmlFor="note">Uma lembrança ou pensamento <span>(opcional)</span></label>
            <textarea
              id="note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Hoje lembrei daquela conversa..."
              maxLength={500}
              rows={3}
            />
            <div className="form-footer">
              <small>A data e o horário serão registrados automaticamente.</small>
              <button className="save-button" type="submit">Salvar registro</button>
            </div>
          </form>
        )}
      </section>

      <section className="history">
        <div className="section-heading">
          <div>
            <span className="section-kicker">SUAS LEMBRANÇAS</span>
            <h2>Histórico</h2>
          </div>
          <span className="entry-count">{entries.length} {entries.length === 1 ? 'registro' : 'registros'}</span>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><MessageCircle size={23} strokeWidth={1.4} /></div>
            <h3>Seu diário começa aqui</h3>
            <p>Quando bater aquela saudade, registre o momento. Não precisa escrever muito — às vezes, uma frase já guarda bastante coisa.</p>
          </div>
        ) : (
          <div className="timeline">
            {Object.entries(groupedEntries).map(([date, dayEntries]) => (
              <div className="day-group" key={date}>
                <div className="date-label"><CalendarDays size={14} /> {date}</div>
                {dayEntries.map((entry) => (
                  <article className="memory-card" key={entry.id}>
                    <div className="memory-time">{formatTime(entry.createdAt)}</div>
                    <div className="memory-content">
                      <span className="memory-dot" />
                      <p>{entry.note || 'Um momento que quis guardar.'}</p>
                    </div>
                    <button
                      className="delete-button"
                      onClick={() => setShowDeleteConfirm(entry.id)}
                      aria-label="Excluir registro"
                      title="Excluir registro"
                    >
                      <Trash2 size={15} />
                    </button>
                    {showDeleteConfirm === entry.id && (
                      <div className="confirm-row">
                        <span>Excluir este registro?</span>
                        <button onClick={() => deleteEntry(entry.id)}>Excluir</button>
                        <button onClick={() => setShowDeleteConfirm(null)}>Cancelar</button>
                      </div>
                    )}
                    <span className="sr-only">{formatDate(entry.createdAt)}</span>
                  </article>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="footer">
        <span>feito para guardar pequenos momentos</span>
        <Heart size={13} strokeWidth={1.5} />
      </footer>
      <p className="privacy-note">Seus registros ficam salvos neste navegador. Exporte uma cópia para manter um backup.</p>
    </main>
  );
}