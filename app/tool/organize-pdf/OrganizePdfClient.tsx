'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { apiPostBlob } from '../../lib/api';

type PageCard = { key: string; index: number; rotation: number; thumb: string };

let pdfjsLib: { getDocument: (src: { data: Uint8Array }) => { promise: Promise<PdfDoc> }; GlobalWorkerOptions: { workerSrc: string } } | null = null;

type PdfDoc = {
  numPages: number;
  getPage: (n: number) => Promise<{
    getViewport: (opts: { scale: number }) => { width: number; height: number };
    render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
  }>;
};

async function loadPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  const lib = await import('pdfjs-dist');
  lib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  pdfjsLib = lib as unknown as NonNullable<typeof pdfjsLib>;
  return pdfjsLib;
}

export default function OrganizePdfClient() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageCard[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [dragKey, setDragKey] = useState<string | null>(null);

  const loadFile = async (next: File) => {
    setError('');
    setDownloadUrl('');
    setBusy(true);
    setFile(next);
    try {
      const lib = await loadPdfjs();
      const data = new Uint8Array(await next.arrayBuffer());
      const doc = await lib.getDocument({ data }).promise;
      const cards: PageCard[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 0.28 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
        cards.push({ key: `${i}-${Date.now()}`, index: i - 1, rotation: 0, thumb: canvas.toDataURL('image/jpeg', 0.7) });
      }
      setPages(cards);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read this PDF');
      setPages([]);
    } finally {
      setBusy(false);
    }
  };

  const move = (fromKey: string, toKey: string) => {
    if (fromKey === toKey) return;
    setPages((prev) => {
      const next = [...prev];
      const from = next.findIndex((p) => p.key === fromKey);
      const to = next.findIndex((p) => p.key === toKey);
      if (from < 0 || to < 0) return prev;
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const download = async () => {
    if (!file || !pages.length) return;
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('pages', pages.map((p) => p.index + 1).join(','));
      form.append('rotations', pages.map((p) => p.rotation).join(','));
      const blob = await apiPostBlob('/pdf/organize-pdf', form);
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Organize failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-white border-b px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/tools" className="text-sm font-semibold text-slate-500">← Tools</Link>
          <h1 className="text-lg font-black text-slate-900">Organize PDF</h1>
        </div>
        <p className="text-xs text-slate-500 max-w-xl">
          Drag thumbnails to reorder. Rotate or delete a page, then download. For one quick job use{' '}
          <Link href="/tool/reorder-pages" className="font-semibold text-[#2596be]">Reorder Pages</Link>,{' '}
          <Link href="/tool/delete-pages" className="font-semibold text-[#2596be]">Delete Pages</Link> or{' '}
          <Link href="/tool/extract-pages" className="font-semibold text-[#2596be]">Extract Pages</Link>.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {!file && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white py-20 text-center"
          >
            <p className="text-lg font-bold text-slate-800">{busy ? 'Reading PDF…' : 'Click to choose a PDF'}</p>
            <p className="mt-1 text-sm text-slate-500">Thumbnails appear so you can drag, rotate and delete pages.</p>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const next = e.target.files?.[0];
            if (next) void loadFile(next);
          }}
        />

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {pages.length > 0 && (
          <>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {pages.map((page, position) => (
                <div
                  key={page.key}
                  draggable
                  onDragStart={() => setDragKey(page.key)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragKey) move(dragKey, page.key);
                    setDragKey(null);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                >
                  <img
                    src={page.thumb}
                    alt={`Page ${page.index + 1}`}
                    className="w-full h-36 object-contain bg-slate-50"
                    style={{ transform: `rotate(${page.rotation}deg)` }}
                  />
                  <p className="mt-2 text-xs font-bold text-slate-700">Page {page.index + 1} · #{position + 1}</p>
                  <div className="mt-2 flex gap-1">
                    <button
                      type="button"
                      className="flex-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold"
                      onClick={() =>
                        setPages((prev) =>
                          prev.map((item) =>
                            item.key === page.key ? { ...item, rotation: (item.rotation + 90) % 360 } : item,
                          ),
                        )
                      }
                    >
                      Rotate
                    </button>
                    <button
                      type="button"
                      className="rounded-md bg-red-50 px-2 py-1 text-[11px] font-bold text-red-600"
                      onClick={() => setPages((prev) => prev.filter((item) => item.key !== page.key))}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy || !pages.length}
                onClick={() => void download()}
                className="rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                style={{ background: '#2596be' }}
              >
                {busy ? 'Working…' : 'Download organized PDF'}
              </button>
              {downloadUrl && (
                <a href={downloadUrl} download="organized.pdf" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">
                  Save organized.pdf
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
