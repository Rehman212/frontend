'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Card,
  FieldLabel,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  TextInput,
} from '../components/AdminUi';
import {
  createRedirect,
  deleteRedirect,
  fetchRedirects,
  updateRedirect,
  type SeoRedirect,
} from '../lib/redirects-api';

export default function RedirectsPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<SeoRedirect[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [fromPath, setFromPath] = useState('');
  const [toPath, setToPath] = useState('');
  const [statusCode, setStatusCode] = useState<301 | 302>(301);
  const [note, setNote] = useState('');

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      setRows(await fetchRedirects(token));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load redirects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCreate = async () => {
    if (!token) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await createRedirect(token, { fromPath, toPath, statusCode, note, enabled: true });
      setFromPath('');
      setToPath('');
      setNote('');
      setStatusCode(301);
      setMessage('Redirect saved. Old URL now 301/302s to the new one.');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (row: SeoRedirect) => {
    if (!token) return;
    try {
      await updateRedirect(token, row.id, { enabled: !row.enabled });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const remove = async (row: SeoRedirect) => {
    if (!token) return;
    if (!confirm(`Delete redirect ${row.fromPath} → ${row.toPath}?`)) return;
    try {
      await deleteRedirect(token, row.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  return (
    <div>
      <PageHeader
        title="Redirects"
        description="Rank Math-style 301/302 control. Point any old path at a tool, blog post, or other URL. Merged cannibalization URLs are seeded here."
      />

      {(error || message) && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm border ${
            error
              ? 'bg-red-50 text-red-700 border-red-100'
              : 'bg-emerald-50 text-emerald-800 border-emerald-100'
          }`}
        >
          {error || message}
        </div>
      )}

      <Card>
        <p className="text-sm font-semibold text-gray-900 mb-3">Add redirect</p>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <FieldLabel>From path</FieldLabel>
            <TextInput
              value={fromPath}
              onChange={setFromPath}
              placeholder="/old-url or https://godoclab.com/old-url"
            />
          </div>
          <div>
            <FieldLabel>To URL</FieldLabel>
            <TextInput
              value={toPath}
              onChange={setToPath}
              placeholder="/tool/split-pdf or https://godoclab.com/blog/..."
            />
          </div>
          <div>
            <FieldLabel>Type</FieldLabel>
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(Number(e.target.value) === 302 ? 302 : 301)}
              className="w-full px-3.5 py-2.5 rounded-lg text-sm text-gray-900 bg-white border border-gray-200 outline-none focus:ring-2"
            >
              <option value={301}>301 permanent</option>
              <option value={302}>302 temporary</option>
            </select>
          </div>
          <div>
            <FieldLabel>Note (optional)</FieldLabel>
            <TextInput value={note} onChange={setNote} placeholder="Why this redirect exists" />
          </div>
        </div>
        <div className="mt-4">
          <PrimaryButton onClick={() => void handleCreate()} disabled={saving || !token || !fromPath || !toPath}>
            {saving ? 'Saving…' : 'Add redirect'}
          </PrimaryButton>
        </div>
      </Card>

      <div className="mt-5">
        <Card>
          {loading ? (
            <p className="text-sm text-gray-500 py-8 text-center">Loading redirects…</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No redirects yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-gray-400 border-b border-gray-100">
                    <th className="py-2 pr-3">From</th>
                    <th className="py-2 pr-3">To</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-gray-50 align-top">
                      <td className="py-3 pr-3 font-medium text-gray-900 break-all">{row.fromPath}</td>
                      <td className="py-3 pr-3 text-gray-600 break-all">{row.toPath}</td>
                      <td className="py-3 pr-3">{row.statusCode}</td>
                      <td className="py-3 pr-3">
                        <span className={row.enabled ? 'text-emerald-700' : 'text-gray-400'}>
                          {row.enabled ? 'On' : 'Off'}
                        </span>
                        {row.note ? (
                          <p className="text-[11px] text-gray-400 mt-1">{row.note}</p>
                        ) : null}
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <div className="flex flex-wrap gap-2">
                          <SecondaryButton onClick={() => void toggle(row)}>
                            {row.enabled ? 'Disable' : 'Enable'}
                          </SecondaryButton>
                          <button
                            type="button"
                            className="text-xs font-semibold text-red-500"
                            onClick={() => void remove(row)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
