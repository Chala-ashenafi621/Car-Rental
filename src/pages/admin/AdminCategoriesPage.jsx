import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { vehicleService } from '../../services/vehicleService';
import { extractErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setCategories(await vehicleService.listCategories());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load categories'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await vehicleService.updateCategory(editing.id, {
          name: name.trim(),
          description: description.trim(),
        });
        setSuccess(`Category "${name.trim()}" updated.`);
      } else {
        await vehicleService.createCategory({
          name: name.trim(),
          description: description.trim(),
        });
        setSuccess(`Category "${name.trim()}" created.`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save category'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await vehicleService.deleteCategory(cat.id);
      setSuccess(`Category "${cat.name}" deleted.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Cannot delete category'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading categories…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Classification
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Vehicle Categories</h1>
          <p className="text-sm text-zinc-400">
            Organize fleet classes (Exotic Supercar, Luxury Sedan, Flagship SUV, Electric…)
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Description</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-white/[0.02]">
                <td className="px-5 py-3.5 font-semibold text-white">{c.name}</td>
                <td className="px-5 py-3.5 text-zinc-400">{c.description || '—'}</td>
                <td className="px-5 py-3.5 text-right space-x-1">
                  <button
                    onClick={() => openEdit(c)}
                    className="rounded-lg p-2 text-zinc-400 hover:text-sky-400 hover:bg-white/5"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    className="rounded-lg p-2 text-zinc-400 hover:text-rose-400 hover:bg-white/5"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Category' : 'Create Category'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Category Name" required>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Exotic Supercar"
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Description">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="High-output coupes and convertible supercars…"
              className={inputClass(false)}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
