'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type LlamaStatus = {
  running: boolean;
  healthy: boolean;
  url: string;
};

declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean;
      selectModelFile: () => Promise<string | null>;
      getModelPath: () => Promise<string | null>;
      setModelPath: (modelPath: string) => Promise<boolean>;
      startLlamaServer: () => Promise<{ ok: boolean; message: string }>;
      stopLlamaServer: () => Promise<{ ok: boolean; message: string }>;
      getLlamaStatus: () => Promise<LlamaStatus>;
    };
  }
}

// The Electron preload API only exists in the desktop renderer. Reading it
// through useSyncExternalStore keeps the server render (false) and the client
// render in sync without a setState-in-effect hydration flag.
const subscribeElectron = () => () => {};
const electronSnapshot = () => Boolean(window.electronAPI?.isElectron);
const electronServerSnapshot = () => false;

export function AISettings() {
  const [open, setOpen] = useState(false);
  const [modelPath, setModelPath] = useState<string | null>(null);
  const [status, setStatus] = useState<LlamaStatus>({
    running: false,
    healthy: false,
    url: 'http://localhost:8080',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isElectron = useSyncExternalStore(
    subscribeElectron,
    electronSnapshot,
    electronServerSnapshot,
  );

  useEffect(() => {
    if (!isElectron || !window.electronAPI) return;
    const api = window.electronAPI;

    const load = async () => {
      setModelPath(await api.getModelPath());
      setStatus(await api.getLlamaStatus());
    };
    load();

    const interval = setInterval(async () => {
      setStatus(await api.getLlamaStatus());
    }, 3000);
    return () => clearInterval(interval);
  }, [isElectron]);

  const handleSelectFile = async () => {
    if (!window.electronAPI) return;
    setBusy(true);
    setError(null);
    try {
      const p = await window.electronAPI.selectModelFile();
      if (p) setModelPath(p);
    } finally {
      setBusy(false);
    }
  };

  const handleStart = async () => {
    if (!window.electronAPI) return;
    setBusy(true);
    setError(null);
    try {
      const res = await window.electronAPI.startLlamaServer();
      if (!res.ok) setError(res.message);
      setStatus(await window.electronAPI.getLlamaStatus());
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    if (!window.electronAPI) return;
    setBusy(true);
    setError(null);
    try {
      await window.electronAPI.stopLlamaServer();
      setStatus(await window.electronAPI.getLlamaStatus());
    } finally {
      setBusy(false);
    }
  };

  if (!isElectron) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#243049] bg-[#161c2e] text-[#d6dde8] text-[11px] hover:bg-[#1e263d]"
        title="Configure local AI model"
      >
        AI Settings
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-lg border border-neutral-700 bg-neutral-950 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-neutral-100">
                Local AI Model
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-xs text-neutral-400 hover:text-neutral-200"
              >
                Close
              </button>
            </div>

            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wide text-neutral-500">
                GGUF file
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="flex-1 truncate rounded bg-neutral-900 px-3 py-2 text-sm text-neutral-300"
                  title={modelPath ?? undefined}
                >
                  {modelPath || 'No model selected'}
                </div>
                <button
                  onClick={handleSelectFile}
                  disabled={busy}
                  className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  Select…
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wide text-neutral-500">
                llama-server
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    status.healthy
                      ? 'bg-green-500'
                      : status.running
                        ? 'bg-yellow-500'
                        : 'bg-neutral-600'
                  }`}
                />
                <span className="text-sm text-neutral-300">
                  {status.healthy
                    ? 'Healthy'
                    : status.running
                      ? 'Starting / not healthy'
                      : 'Not running'}
                </span>
                <span className="ml-auto text-xs text-neutral-500">
                  {status.url}
                </span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleStart}
                  disabled={busy || status.running || !modelPath}
                  className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-50"
                >
                  Start Server
                </button>
                <button
                  onClick={handleStop}
                  disabled={busy || !status.running}
                  className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
                >
                  Stop Server
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded bg-red-950 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default AISettings;