import { useEffect, useState } from 'react';
import { Check, Clock3, Phone, Trash2 } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type ContactLead } from '@/lib/supabase';

export default function AdminLeads() {
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function loadLeads() {
    setLoading(true);
    setError('');
    try {
      const { data, error: loadError } = await supabase
        .from('contact_leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (loadError) throw loadError;
      setLeads(data ?? []);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được yêu cầu tư vấn.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLeads();
  }, []);

  async function toggleStatus(lead: ContactLead) {
    setSavingId(lead.id);
    setError('');
    const status = lead.status === 'new' ? 'contacted' : 'new';
    try {
      const { error: updateError } = await supabase
        .from('contact_leads')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', lead.id);
      if (updateError) throw updateError;
      setLeads((current) => current.map((item) => item.id === lead.id ? { ...item, status } : item));
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Không cập nhật được trạng thái liên hệ.'));
    } finally {
      setSavingId(null);
    }
  }

  async function deleteLead(lead: ContactLead) {
    if (!window.confirm(`Xóa yêu cầu liên hệ của ${lead.customer_name}?`)) return;
    setSavingId(lead.id);
    setError('');
    try {
      const { error: deleteError } = await supabase.from('contact_leads').delete().eq('id', lead.id);
      if (deleteError) throw deleteError;
      setLeads((current) => current.filter((item) => item.id !== lead.id));
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Không xóa được yêu cầu liên hệ.'));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Chăm sóc khách hàng</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Yêu cầu tư vấn</h1>
      <p className="mt-2 text-sm text-stone-600">Thông tin khách để lại qua khung chat trên website.</p>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải yêu cầu...</p>
      ) : leads.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          Chưa có yêu cầu tư vấn nào.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {leads.map((lead) => (
            <article key={lead.id} className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-stone-900">{lead.customer_name}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      lead.status === 'new' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {lead.status === 'new' ? 'Chưa liên hệ' : 'Đã liên hệ'}
                    </span>
                  </div>
                  <a href={`tel:${lead.phone}`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-green-700 hover:underline">
                    <Phone size={15} /> {lead.phone}
                  </a>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">{lead.message}</p>
                  <p className="mt-3 text-xs text-stone-400">
                    Gửi lúc {new Date(lead.created_at).toLocaleString('vi-VN')}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus(lead)}
                    disabled={savingId === lead.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
                  >
                    {lead.status === 'new' ? <Check size={15} /> : <Clock3 size={15} />}
                    {lead.status === 'new' ? 'Đã liên hệ' : 'Chưa liên hệ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteLead(lead)}
                    disabled={savingId === lead.id}
                    className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    aria-label={`Xóa yêu cầu của ${lead.customer_name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
