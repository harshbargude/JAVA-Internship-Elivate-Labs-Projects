import React, { useEffect, useState } from 'react';
import { fetchMyApplications, updateApplication } from '../api/jobsApi';
import { ApplicationsPageResponse, ApplicationItem } from '../types/application';

function MyApplicationsPage() {
  const [data, setData] = useState<ApplicationsPageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newCoverUrl, setNewCoverUrl] = useState<string>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchMyApplications();
        setData(res);
      } catch (e: any) {
        setError(e.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div>Loading applications...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Applications</h1>
      {(!data || data.content.length === 0) && <div>No applications yet.</div>}
      <ul className="space-y-3">
        {data?.content.map((app: ApplicationItem) => (
          <li key={app.id} className="border rounded p-4 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{app.job?.title ?? 'Job'}</div>
                <div className="text-sm text-gray-600">Status: {app.status}</div>
                <div className="text-sm text-gray-600">Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleString() : 'N/A'}</div>
                {app.coverLetterUrl && (
                  <a className="text-blue-600 text-sm" href={app.coverLetterUrl} target="_blank" rel="noreferrer">Cover Letter</a>
                )}
              </div>
              <div>
                <button
                  className="text-sm px-3 py-1 border rounded"
                  onClick={() => { setEditingId(app.id); setNewCoverUrl(app.coverLetterUrl || ''); }}
                >
                  Edit
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editingId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Update Cover Letter URL</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingId === null) return;
                setSaving(true);
                try {
                  await updateApplication(editingId, newCoverUrl);
                  // refresh list
                  const res = await fetchMyApplications();
                  setData(res);
                  setEditingId(null);
                } catch (e: any) {
                  alert(e.message || 'Failed to update');
                } finally {
                  setSaving(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">Cover Letter URL</label>
                <input
                  type="url"
                  value={newCoverUrl}
                  onChange={(e) => setNewCoverUrl(e.target.value)}
                  className="mt-1 w-full border rounded px-3 py-2"
                  placeholder="https://..."
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button type="button" className="px-4 py-2 rounded border" onClick={() => setEditingId(null)}>Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyApplicationsPage;


