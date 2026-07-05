import { useState, useRef } from 'react';
import { Camera, Bell, Shield, Moon, Globe, Mail, Lock, Smartphone, Save, User, Check } from 'lucide-react';
import { User as UserType } from '../../types';
import { userService } from '../../services/supabase/userService';
import Avatar from '../ui/Avatar';

interface AdminSettingsProps {
  currentUser: UserType | null;
  onUserUpdate: (user: UserType) => void;
}

export default function AdminSettings({ currentUser, onUserUpdate }: AdminSettingsProps) {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || ''
  });
  const [toggles, setToggles] = useState({
    emailNotifications: true,
    smsNotifications: false,
    darkMode: false,
    twoFactor: false,
    publicProfile: false
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    setUploading(true);
    try {
      const url = await userService.uploadAvatar(currentUser.id, file);
      onUserUpdate({ ...currentUser, avatarUrl: url });
      setMessage('Foto de perfil atualizada com sucesso.');
    } catch (err: any) {
      setMessage(err.message || 'Erro ao atualizar foto');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      const updated = await userService.updateUser(currentUser.id, {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone
      });
      if (updated) {
        onUserUpdate(updated);
        setMessage('Perfil atualizado com sucesso.');
      }
    } catch (err: any) {
      setMessage(err.message || 'Erro ao atualizar perfil');
    } finally {
      setSaving(false);
    }
  };

  const SettingRow = ({ icon: Icon, label, description, checked, onChange }: any) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-[#0A2E5D]">
          <Icon size={16} />
        </div>
        <div>
          <h4 className="text-xs font-bold text-[#0A2E5D]">{label}</h4>
          <p className="text-[10px] text-gray-400">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors relative ${checked ? 'bg-[#C89B3C]' : 'bg-gray-200'}`}
      >
        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h2 className="font-serif font-black text-[#0A2E5D] text-lg">Configurações</h2>
        <p className="text-xs text-gray-400 mt-1">Personalize o seu perfil e as preferências da conta.</p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <Check size={14} /> {message}
        </div>
      )}

      <div className="bg-white p-6 rounded-3xl border border-gray-100">
        <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-4">Foto de Perfil</h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar
              src={currentUser?.avatarUrl}
              name={`${currentUser?.firstName} ${currentUser?.lastName}`}
              size="2xl"
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 w-8 h-8 bg-[#0A2E5D] text-white rounded-full flex items-center justify-center hover:bg-[#C89B3C] hover:text-[#0A2E5D] transition-colors disabled:opacity-50"
            >
              <Camera size={14} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0A2E5D]">{currentUser?.firstName} {currentUser?.lastName}</p>
            <p className="text-xs text-gray-400">{currentUser?.email}</p>
            <p className="text-[10px] text-[#C89B3C] mt-1">{uploading ? 'A carregar...' : 'Toque no ícone para alterar a foto'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-gray-100">
        <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-4">Informações Pessoais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Primeiro Nome</label>
            <input
              type="text"
              value={form.firstName}
              onChange={e => setForm({ ...form, firstName: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Último Nome</label>
            <input
              type="text"
              value={form.lastName}
              onChange={e => setForm({ ...form, lastName: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">E-mail</label>
            <input
              type="email"
              value={form.email}
              disabled
              className="w-full p-2.5 bg-gray-100 border rounded-xl text-xs text-gray-400"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Telefone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
            />
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-[#0A2E5D] text-white rounded-xl text-xs font-bold uppercase flex items-center gap-2 hover:bg-[#C89B3C] hover:text-[#0A2E5D] transition-colors disabled:opacity-50"
        >
          <Save size={14} /> {saving ? 'A guardar...' : 'Guardar Alterações'}
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-gray-100 space-y-3">
        <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-2">Preferências</h3>
        <SettingRow
          icon={Bell}
          label="Notificações por E-mail"
          description="Receba atualizações sobre cursos e mensagens"
          checked={toggles.emailNotifications}
          onChange={(v: boolean) => setToggles({ ...toggles, emailNotifications: v })}
        />
        <SettingRow
          icon={Smartphone}
          label="Notificações SMS"
          description="Alertas importantes por mensagem de texto"
          checked={toggles.smsNotifications}
          onChange={(v: boolean) => setToggles({ ...toggles, smsNotifications: v })}
        />
        <SettingRow
          icon={Moon}
          label="Modo Escuro"
          description="Ativar tema escuro no painel"
          checked={toggles.darkMode}
          onChange={(v: boolean) => setToggles({ ...toggles, darkMode: v })}
        />
        <SettingRow
          icon={Shield}
          label="Autenticação de Dois Fatores"
          description="Segurança extra para acesso administrativo"
          checked={toggles.twoFactor}
          onChange={(v: boolean) => setToggles({ ...toggles, twoFactor: v })}
        />
        <SettingRow
          icon={Globe}
          label="Perfil Público"
          description="Tornar o perfil visível para outros membros"
          checked={toggles.publicProfile}
          onChange={(v: boolean) => setToggles({ ...toggles, publicProfile: v })}
        />
      </div>

      <div className="bg-white p-6 rounded-3xl border border-gray-100">
        <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-4">Segurança da Conta</h3>
        <div className="space-y-2">
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left">
            <div className="flex items-center gap-3">
              <Lock size={16} className="text-[#0A2E5D]" />
              <span className="text-xs font-bold text-[#0A2E5D]">Alterar Password</span>
            </div>
            <span className="text-[10px] text-gray-400">Em breve</span>
          </button>
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-left">
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-[#0A2E5D]" />
              <span className="text-xs font-bold text-[#0A2E5D]">Verificar E-mail</span>
            </div>
            <span className="text-[10px] text-emerald-600 font-bold">Verificado</span>
          </button>
        </div>
      </div>
    </div>
  );
}
