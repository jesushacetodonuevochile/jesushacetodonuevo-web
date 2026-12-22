import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Heart, MessageCircle, Send, Trash2 } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/nativityBoxes';

interface PrayerNote {
  id: string;
  name: string;
  message: string;
  type: 'oracion' | 'gratitud' | 'estudio';
  createdAt: string;
  prayerCount: number;
}

function PrayingHandsIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4.5v10.5" />
      <path d="M12 4.5c-.9 0-1.6.7-1.8 1.6L8.4 13.5l-2.6 2.8a1.4 1.4 0 0 0 .1 2l1.4 1.2a1.4 1.4 0 0 0 2-.1l2.7-3.2" />
      <path d="M12 4.5c.9 0 1.6.7 1.8 1.6l1.8 7.4 2.6 2.8a1.4 1.4 0 0 1-.1 2l-1.4 1.2a1.4 1.4 0 0 1-2-.1L12 16.2" />
      <path d="M12 1.8v1" />
      <path d="M8.6 2.7l.6.8" />
      <path d="M15.4 2.7l-.6.8" />
    </svg>
  );
}

const STORAGE_KEY = 'jhtn_asach_nuevo_comienzo_v1';
const PRAYED_STORAGE_KEY = 'jhtn_asach_prayed_ids_v1';
const CHRISTMAS_PRAYER_SCENE =
  '/src/assets/images/escena_navidad_mensaje_oracion_1797899031503.jpg';

const TYPE_LABELS: Record<PrayerNote['type'], string> = {
  oracion: 'Muro de oración',
  gratitud: 'Muro de gratitud',
  estudio: 'Estudio bíblico',
};

const INITIAL_NOTES: PrayerNote[] = [
  {
    id: 'seed-1',
    name: 'Asociación Sur Austral de Chile',
    message:
      'Oramos para que Jesús llene de paz, esperanza y un nuevo comienzo a cada hogar que visita este portal.',
    type: 'oracion',
    createdAt: 'Diciembre',
    prayerCount: 4,
  },
  {
    id: 'seed-2',
    name: 'Comunidad ASACh',
    message:
      'Agradecemos a Dios por acompañarnos todo este año y renovarnos cada día en su Palabra.',
    type: 'gratitud',
    createdAt: 'Diciembre',
    prayerCount: 2,
  },
];

export function CandleReflectionSection() {
  const [notes, setNotes] = useState<PrayerNote[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PrayerNote>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => ({
            id: item.id ?? `nota-${Date.now()}`,
            name: item.name ?? 'Visitante',
            message: item.message ?? '',
            type:
              item.type === 'gratitud' || item.type === 'estudio' ? item.type : 'oracion',
            createdAt: item.createdAt ?? 'Diciembre',
            prayerCount: typeof item.prayerCount === 'number' ? item.prayerCount : 0,
          }));
        }
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_NOTES;
  });

  const [prayedIds, setPrayedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(PRAYED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [wallFilter, setWallFilter] = useState<'todos' | PrayerNote['type']>('todos');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [noteType, setNoteType] = useState<PrayerNote['type']>('oracion');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PRAYED_STORAGE_KEY, JSON.stringify(prayedIds));
    } catch {
      // Ignore storage errors
    }
  }, [prayedIds]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanMsg = message.trim();
    if (!cleanMsg) {
      setErrorMsg('Escribe tu pedido de oración, gratitud o consulta bíblica.');
      return;
    }

    const now = new Date();
    const dateLabel = now.toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'long',
    });

    const newNote: PrayerNote = {
      id: `nota-${Date.now()}`,
      name: name.trim() || 'Visitante',
      message: cleanMsg,
      type: noteType,
      createdAt: dateLabel,
      prayerCount: 0,
    };

    setNotes((prev) => [newNote, ...prev].slice(0, 9));
    setWallFilter('todos');
    setName('');
    setMessage('');
    setErrorMsg('');
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 3200);
  };

  const handleTogglePray = (id: string) => {
    const alreadyPrayed = prayedIds.includes(id);
    setPrayedIds((prev) =>
      alreadyPrayed ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              prayerCount: Math.max(0, note.prayerCount + (alreadyPrayed ? -1 : 1)),
            }
          : note
      )
    );
  };

  const handleRemove = (id: string) => {
    setNotes((prev) => prev.filter((item) => item.id !== id));
    setPrayedIds((prev) => prev.filter((item) => item !== id));
  };

  const visibleNotes =
    wallFilter === 'todos' ? notes : notes.filter((n) => n.type === wallFilter);

  const whatsAppText = `Hola, visito jesushacetodonuevo.cl y me gustaría conectar para ${
    noteType === 'estudio'
      ? 'conocer un estudio bíblico'
      : noteType === 'gratitud'
        ? 'compartir un motivo de gratitud'
        : 'dejar un pedido de oración'
  }.${message.trim() ? `\n\n${message.trim()}` : ''}`;

  return (
    <section
      id="comienzo"
      className="relative z-10 border-t border-[#E2D6C5] bg-[#F4EDE3] py-20 text-[#0C1E38] md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Section header above the unified Christmas prayer diorama */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7D5A1C]">
              Un nuevo comienzo · ASACh
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-tight text-[#0C1E38] md:text-[44px]">
              Queremos orar por ti
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#3D4C61]">
            Envíanos tu motivo por WhatsApp o déjalo aquí en nuestro muro de oración y
            gratitud para acompañarte juntos en oración.
          </p>
        </div>

        {/* Unified Midnight-Blue Christmas Showcase Frame */}
        <div className="mt-8 overflow-hidden rounded-sm border border-[#B89552]/55 bg-[#061326] text-[#F2F5FA] shadow-[0_28px_72px_-26px_rgba(12,30,56,0.52)]">
          {/* Upper 16:9 Full Christmas Diorama: Person sending message <-> Person praying beside Bible & lantern */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061326]">
            <img
              src={CHRISTMAS_PRAYER_SCENE}
              alt="Escena navideña en arcilla mate: a la izquierda una persona envía un mensaje desde su celular junto a guirnaldas iluminadas, y a la derecha otra persona ora junto a la Biblia abierta y un farol"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />

            {/* Soft midnight vignette blending the bottom wooden edge seamlessly into the embedded form */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#061326] via-[#061326]/55 to-transparent"
            />

            {/* Centered Christmas calligraphy nested inside the starry midnight-blue wall between both characters */}
            <div className="pointer-events-none absolute left-[35%] right-[36%] top-[24%] hidden flex-col items-center text-center sm:flex">
              <p
                className="text-[clamp(1.35rem,2.7vw,2.35rem)] leading-[1.06] text-[#F5DC9F] drop-shadow-[0_3px_14px_rgba(0,0,0,0.92)]"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                Jesús hace todo nuevo
              </p>
              <span className="mt-1.5 h-[1px] w-12 bg-[#DFB86B]/75" />
              <p className="mt-1.5 font-serif text-[clamp(0.85rem,1.35vw,1.15rem)] italic tracking-wide text-[#F4F7FC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                Oramos por ti
              </p>
            </div>
          </div>

          {/* Embedded Prayer Form + Muro de Oración y Gratitud seamlessly inside the same frame */}
          <div className="relative z-10 -mt-4 px-4 pb-8 sm:-mt-14 sm:px-8">
            {/* Compact mobile title shown cleanly under photo only on narrow screens */}
            <div className="mb-4 text-center sm:hidden">
              <p
                className="text-[28px] leading-tight text-[#F5DC9F]"
                style={{ fontFamily: 'var(--font-script)' }}
              >
                Jesús hace todo nuevo
              </p>
              <p className="font-serif text-base italic text-[#E7D3A3]">
                Oramos por ti
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mx-auto max-w-4xl rounded-sm border border-[#DFB86B]/40 bg-[#081931]/94 p-5 backdrop-blur-md shadow-[0_22px_52px_-20px_rgba(0,0,0,0.9)] sm:p-7"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#BAD4F5]/14 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-[#F2F5FA]">
                    Deja tu pedido o envíalo por WhatsApp
                  </h3>
                  <p className="mt-0.5 text-xs text-[#BFD2EA]">
                    Mientras tú escribes, nuestro equipo de oración en el Sur Austral de Chile ora contigo.
                  </p>
                </div>

                <div
                  className="flex flex-wrap gap-1.5"
                  role="radiogroup"
                  aria-label="Elegir muro o motivo"
                >
                  {(['oracion', 'gratitud', 'estudio'] as const).map((key) => {
                    const active = noteType === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setNoteType(key)}
                        className={`min-h-[34px] rounded-sm px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] ${
                          active
                            ? 'bg-[#DFB86B] text-[#061326]'
                            : 'border border-[#BAD4F5]/22 text-[#D2E0F2] hover:border-[#DFB86B]/60 hover:text-[#F0D79F]'
                        }`}
                      >
                        {TYPE_LABELS[key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label
                    htmlFor="prayer-name"
                    className="block text-xs font-medium text-[#C7D7EB]"
                  >
                    Tu nombre (opcional)
                  </label>
                  <input
                    id="prayer-name"
                    type="text"
                    maxLength={50}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Familia Pérez"
                    className="mt-1.5 w-full rounded-sm border border-[#BAD4F5]/22 bg-[#061326]/90 px-3.5 py-2.5 text-sm text-[#F2F5FA] placeholder-[#7F98B8] transition-colors focus:border-[#DFB86B] focus:outline-none focus:ring-1 focus:ring-[#DFB86B]"
                  />
                </div>

                <div className="sm:col-span-8">
                  <label
                    htmlFor="prayer-message"
                    className="block text-xs font-medium text-[#C7D7EB]"
                  >
                    ¿Por qué quieres que oremos contigo hoy?
                  </label>
                  <textarea
                    id="prayer-message"
                    rows={2}
                    maxLength={220}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Escribe aquí tu pedido de oración, gratitud o consulta..."
                    className="mt-1.5 w-full resize-none rounded-sm border border-[#BAD4F5]/22 bg-[#061326]/90 px-3.5 py-2.5 text-sm leading-relaxed text-[#F2F5FA] placeholder-[#7F98B8] transition-colors focus:border-[#DFB86B] focus:outline-none focus:ring-1 focus:ring-[#DFB86B]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="mt-2 text-xs text-[#F0C28C]" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#DFB86B] px-5 py-2 text-xs font-semibold tracking-wide text-[#061326] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E9C982] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D79F]"
                >
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dejar en el muro</span>
                </button>

                <a
                  href={buildWhatsAppUrl(whatsAppText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[#DFB86B]/55 bg-[#061326]/70 px-4 py-2 text-xs font-medium text-[#F5DC9F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#DFB86B] hover:text-[#061326] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                  <Send className="h-3 w-3" aria-hidden="true" />
                </a>

                {savedFlag && (
                  <p className="text-xs font-medium text-[#F5DC9F]" role="status">
                    ¡Listo! Tu nota quedó publicada en el muro.
                  </p>
                )}
              </div>
            </form>

            {/* Muro de oración y gratitud cards */}
            <div className="mt-8 border-t border-[#BAD4F5]/12 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-[#F2F5FA]">
                    Muro de oración y gratitud
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9DB4D0]">
                    Cada mensaje queda visible aquí para recordar y orar unos por otros.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filtrar notas del muro"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {(
                    [
                      { id: 'todos', label: 'Todos' },
                      { id: 'oracion', label: 'Oración' },
                      { id: 'gratitud', label: 'Gratitud' },
                      { id: 'estudio', label: 'Estudio' },
                    ] as const
                  ).map((tab) => {
                    const active = wallFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setWallFilter(tab.id)}
                        className={`min-h-[32px] rounded-sm px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFB86B] ${
                          active
                            ? 'bg-[#DFB86B] text-[#061326]'
                            : 'border border-[#BAD4F5]/20 text-[#C7D7EB] hover:border-[#DFB86B]/55 hover:text-[#F0D79F]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleNotes.map((note) => {
                  const isPrayed = prayedIds.includes(note.id);
                  return (
                    <article
                      key={note.id}
                      className="flex flex-col justify-between rounded-sm border border-[#DFB86B]/30 border-t-2 border-t-[#DFB86B] bg-[#FAF5EC] p-5 text-[#0C1E38] shadow-[0_12px_28px_-14px_rgba(0,0,0,0.75)] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold text-[#7D5A1C]">
                          <span className="inline-flex items-center gap-1.5">
                            {note.type === 'estudio' ? (
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {TYPE_LABELS[note.type]}
                          </span>
                          {note.id !== 'seed-1' && note.id !== 'seed-2' && (
                            <button
                              type="button"
                              onClick={() => handleRemove(note.id)}
                              aria-label={`Quitar mensaje de ${note.name}`}
                              className="rounded-sm p-1 text-[#6C7787] transition-colors hover:text-[#0C1E38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5A1C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        <p className="font-serif text-[19px] leading-snug text-[#0C1E38]">
                          «{note.message}»
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0C1E38]/10 pt-3 text-xs text-[#59677A]">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate font-medium text-[#2B3B52]">{note.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">{note.createdAt}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTogglePray(note.id)}
                          aria-pressed={isPrayed}
                          aria-label={
                            isPrayed
                              ? `Ya estás orando por ${note.name}. ${note.prayerCount} personas orando`
                              : `Marcar que estás orando por ${note.name}. ${note.prayerCount} personas orando`
                          }
                          className={`inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5A1C] ${
                            isPrayed
                              ? 'border-[#7D5A1C] bg-[#7D5A1C] text-[#FAF6F0] shadow-sm'
                              : 'border-[#0C1E38]/16 bg-white/70 text-[#2B3B52] hover:border-[#7D5A1C] hover:text-[#7D5A1C]'
                          }`}
                        >
                          <PrayingHandsIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>{isPrayed ? 'Orando' : 'Orar'}</span>
                          <span
                            className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] tabular-nums ${
                              isPrayed
                                ? 'bg-[#FAF6F0]/22 text-[#FAF6F0]'
                                : 'bg-[#0C1E38]/8 text-[#0C1E38]'
                            }`}
                          >
                            {note.prayerCount}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
