import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import FormField, { inputClass } from '../../components/FormField';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    companyName: 'MelaDrive Car Rental',
    tagline: 'Your Journey, Our Drive.',
    supportEmail: 'hello@meladrive.et',
    supportPhone: '+251-11-662-0190',
    lateFeeMultiplier: '1.50',
    weeklyDiscountPercent: '10',
    currency: 'ETB',
    defaultPickupLocation: 'Bole International Airport',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    adminService
      .getSettings()
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          setForm((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load system settings')))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await adminService.updateSettings(form);
      setForm((prev) => ({ ...prev, ...updated }));
      setSuccess('MelaDrive settings saved to MySQL.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save settings'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading system configuration…" />;
  const update = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">Configuration</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white">System Settings</h1>
        <p className="text-sm text-[#A6A6A6]">Manage MelaDrive brand defaults, contact desk details, ETB currency, and fee policies.</p>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Company Name" required>
            <input type="text" required value={form.companyName} onChange={update('companyName')} className={inputClass(false)} />
          </FormField>
          <FormField label="Tagline" required>
            <input type="text" required value={form.tagline} onChange={update('tagline')} className={inputClass(false)} />
          </FormField>
          <FormField label="Support Email" required>
            <input type="email" required value={form.supportEmail} onChange={update('supportEmail')} className={inputClass(false)} />
          </FormField>
          <FormField label="Dispatch Phone" required>
            <input type="text" required value={form.supportPhone} onChange={update('supportPhone')} className={inputClass(false)} />
          </FormField>
          <FormField label="Default Pickup Location" required>
            <input type="text" required value={form.defaultPickupLocation} onChange={update('defaultPickupLocation')} className={inputClass(false)} />
          </FormField>
          <FormField label="Primary Currency" required>
            <select value={form.currency} onChange={update('currency')} className={inputClass(false)}>
              <option value="ETB">ETB (Ethiopian Birr)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </FormField>
          <FormField label="Late Fee Multiplier" required>
            <input type="number" step="0.1" min="1" required value={form.lateFeeMultiplier} onChange={update('lateFeeMultiplier')} className={inputClass(false)} />
          </FormField>
          <FormField label="Weekly Discount (%)" required>
            <input type="number" min="0" max="50" required value={form.weeklyDiscountPercent} onChange={update('weeklyDiscountPercent')} className={inputClass(false)} />
          </FormField>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
