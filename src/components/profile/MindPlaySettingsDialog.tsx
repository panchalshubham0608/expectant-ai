import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Puzzle, Sparkles, X } from 'lucide-react';
import { saveAiPuzzlesPreference } from '../../services/profiles/profileService';

interface MindPlaySettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  profileId: string;
  initialEnabled?: boolean;
}

function MindPlaySettingsModalContent({
  onClose,
  userId,
  profileId,
  initialEnabled = true,
}: Omit<MindPlaySettingsDialogProps, 'isOpen'>) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await saveAiPuzzlesPreference(userId, profileId, enabled);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mind-play-settings-title"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Puzzle size={20} />
            </div>
            <div>
              <h2 id="mind-play-settings-title" className="text-xl font-bold text-gray-900">
                AI Mind Puzzles
              </h2>
              <p className="text-xs text-gray-500">
                Control Gemini API usage for daily puzzles
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-indigo-50/60 px-4 py-3.5 ring-1 ring-indigo-100">
            <div>
              <p className="text-sm font-semibold text-gray-900">Generate daily AI puzzles</p>
              <p className="mt-0.5 text-xs text-gray-500">
                Create fresh daily mysteries, word pictures, scrambles, and riddles via Gemini
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => setEnabled((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                enabled ? 'bg-indigo-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-gray-500">
            Turning this off stops Gemini API requests for puzzles in both Mindful Play and
            scheduled nightly daily digests. All 13 built-in offline games and curated sample
            puzzles remain available at zero API cost.
          </p>

          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Sparkles size={15} />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}

export default function MindPlaySettingsDialog(props: MindPlaySettingsDialogProps) {
  if (!props.isOpen) return null;
  return (
    <MindPlaySettingsModalContent
      key={String(props.initialEnabled !== false)}
      onClose={props.onClose}
      userId={props.userId}
      profileId={props.profileId}
      initialEnabled={props.initialEnabled !== false}
    />
  );
}
