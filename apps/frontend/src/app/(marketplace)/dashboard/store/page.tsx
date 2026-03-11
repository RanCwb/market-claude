'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Upload, Loader2, Trash2, ExternalLink, Palette, Image as ImageIcon, Info, MapPin } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { getImageUrl, cn } from '@/lib/utils';

const PRESET_COLORS = [
  '#2563EB', '#7C3AED', '#DB2777', '#DC2626',
  '#EA580C', '#16A34A', '#0891B2', '#475569',
];

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={cn(
              'w-8 h-8 rounded-lg border-2 transition-transform hover:scale-110',
              value === c ? 'border-gray-800 scale-110' : 'border-transparent'
            )}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || '#2563EB'}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#2563EB"
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32 font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <div className="w-10 h-10 rounded-lg border border-gray-200" style={{ backgroundColor: value || '#e5e7eb' }} />
      </div>
    </div>
  );
}

function ImageUploadArea({
  label, value, onUpload, onClear, aspect, hint,
}: {
  label: string; value: string; onUpload: (f: File) => void;
  onClear: () => void; aspect: string; hint: string;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/upload/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onUpload(data.url);
    } catch {
      toast.error('Erro ao fazer upload');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {value ? (
        <div className={cn('relative rounded-xl overflow-hidden bg-gray-100 group', aspect)}>
          <Image src={getImageUrl(value)} alt={label} fill sizes="(max-width: 768px) 100vw, 672px" className="object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <label className="cursor-pointer bg-white/90 hover:bg-white text-gray-800 rounded-lg px-3 py-1.5 text-sm font-medium flex items-center gap-1.5">
              <Upload className="h-4 w-4" /> Trocar
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </label>
            <button type="button" onClick={onClear} className="bg-white/90 hover:bg-white text-red-600 rounded-lg px-3 py-1.5 text-sm font-medium flex items-center gap-1.5">
              <Trash2 className="h-4 w-4" /> Remover
            </button>
          </div>
          {uploading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-white animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <label className={cn('flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors', aspect)}>
          {uploading ? (
            <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
          ) : (
            <>
              <Upload className="h-8 w-8 text-gray-300 mb-2" />
              <span className="text-sm text-gray-500 font-medium">Clique para fazer upload</span>
              <span className="text-xs text-gray-400 mt-1">{hint}</span>
            </>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </label>
      )}
    </div>
  );
}

export default function StoreSettingsPage() {
  const queryClient = useQueryClient();

  const { data: store, isLoading } = useQuery({
    queryKey: ['my-store'],
    queryFn: () => api.get('/stores/dashboard/my').then((r) => r.data),
  });

  const [form, setForm] = useState({
    name: '', description: '', email: '', phone: '', website: '',
    city: '', state: '', street: '', zipCode: '',
    logo: '', banner: '', primaryColor: '', accentColor: '',
  });

  useEffect(() => {
    if (store) {
      setForm({
        name: store.name ?? '',
        description: store.description ?? '',
        email: store.email ?? '',
        phone: store.phone ?? '',
        website: store.website ?? '',
        city: store.city ?? '',
        state: store.state ?? '',
        street: store.street ?? '',
        zipCode: store.zipCode ?? '',
        logo: store.logo ?? '',
        banner: store.banner ?? '',
        primaryColor: store.primaryColor ?? '#2563EB',
        accentColor: store.accentColor ?? '#7C3AED',
      });
    }
  }, [store]);

  const { mutate: updateStore, isPending } = useMutation({
    mutationFn: (data: any) => api.patch('/stores', data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-store'] });
      toast.success('Loja atualizada com sucesso!');
    },
    onError: () => toast.error('Erro ao atualizar loja'),
  });

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore(form);
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
      </div>
    );
  }

  if (!store) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Você ainda não tem uma loja</h2>
        <p className="text-gray-500 mb-6">Crie sua loja para começar a vender</p>
        <Button onClick={() => toast('Criar loja - em breve')}>Criar Minha Loja</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Minha Loja</h1>
        <Link href={`/store/${store.slug}`} target="_blank" className="flex items-center gap-1.5 text-primary-600 text-sm hover:underline">
          <ExternalLink className="h-4 w-4" /> Ver página pública
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Images */}
        <section className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <ImageIcon className="h-5 w-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">Imagens da Loja</h2>
          </div>

          <div className="space-y-5">
            {/* Banner */}
            <ImageUploadArea
              label="Banner (capa da loja)"
              value={form.banner}
              onUpload={(url) => set('banner', url)}
              onClear={() => set('banner', '')}
              aspect="h-40 w-full"
              hint="Recomendado: 1200×300px, JPG ou PNG"
            />

            {/* Logo */}
            <div className="flex gap-5 items-start">
              <div className="flex-shrink-0 w-32">
                <ImageUploadArea
                  label="Logo"
                  value={form.logo}
                  onUpload={(url) => set('logo', url)}
                  onClear={() => set('logo', '')}
                  aspect="h-32"
                  hint="200×200px"
                />
              </div>
              <div className="flex-1 mt-6">
                <p className="text-sm text-gray-500 leading-relaxed">
                  O logo aparece no cabeçalho da sua loja e nos cards do marketplace. Use uma imagem quadrada com fundo transparente ou branco para melhor resultado.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Colors */}
        <section className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Palette className="h-5 w-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">Cores da Loja</h2>
          </div>

          {/* Preview */}
          <div className="mb-6 rounded-xl overflow-hidden border border-gray-100">
            <div className="h-12 flex items-center px-4 gap-3" style={{ backgroundColor: form.primaryColor || '#2563EB' }}>
              <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-xs">{store.name.charAt(0)}</span>
              </div>
              <span className="text-white font-semibold text-sm">{store.name}</span>
            </div>
            <div className="bg-gray-50 p-4 flex gap-3">
              <div className="rounded-lg px-4 py-2 text-white text-sm font-medium" style={{ backgroundColor: form.primaryColor || '#2563EB' }}>
                Botão Principal
              </div>
              <div className="rounded-lg px-4 py-2 text-white text-sm font-medium" style={{ backgroundColor: form.accentColor || '#7C3AED' }}>
                Destaque
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <ColorPicker label="Cor Principal" value={form.primaryColor} onChange={(v) => set('primaryColor', v)} />
            <ColorPicker label="Cor de Destaque" value={form.accentColor} onChange={(v) => set('accentColor', v)} />
          </div>
        </section>

        {/* Info */}
        <section className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Info className="h-5 w-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">Informações</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome da loja *</label>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={3}
                placeholder="Conte um pouco sobre sua loja..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email de contato</label>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input value={form.phone} onChange={(e) => set('phone', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="(11) 99999-9999" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input value={form.website} onChange={(e) => set('website', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="https://meusite.com.br" />
              </div>
            </div>
          </div>
        </section>

        {/* Address */}
        <section className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <MapPin className="h-5 w-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">Endereço</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Rua / Avenida</label>
              <input value={form.street} onChange={(e) => set('street', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
              <input value={form.city} onChange={(e) => set('city', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <input value={form.state} onChange={(e) => set('state', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="SP" maxLength={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
              <input value={form.zipCode} onChange={(e) => set('zipCode', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" placeholder="00000-000" />
            </div>
          </div>
        </section>

        <div className="flex justify-end pb-6">
          <Button type="submit" size="lg" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Salvar Alterações
          </Button>
        </div>
      </form>
    </div>
  );
}
