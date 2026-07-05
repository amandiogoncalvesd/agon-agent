import { useState } from 'react';
import { motion } from 'motion/react';
import { Award, Download, ExternalLink, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { User, PageId } from '../../types';
import { useCertificates } from '../../hooks/useCertificates';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';
import { certificateService } from '../../services/supabase/certificateService';

interface StudentCertificatesTabProps {
  currentUser: User | null;
  setCurrentPage: (page: PageId) => void;
  setVerificationCode: (code: string) => void;
}

export default function StudentCertificatesTab({
  currentUser,
  setCurrentPage,
  setVerificationCode
}: StudentCertificatesTabProps) {
  const { certificates, loading } = useCertificates(currentUser?.id);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = async (cert: any) => {
    setDownloadingId(cert.id);
    setTimeout(() => {
      setDownloadingId(null);
      alert(`Certificado ${cert.verification_code} preparado para download.`);
    }, 1200);
  };

  const handleVerify = (code: string) => {
    setVerificationCode(code);
    setCurrentPage('verify-certificate');
  };

  if (loading) {
    return <Loading message="A carregar certificados..." className="min-h-[300px]" />;
  }

  if (certificates.length === 0) {
    return (
      <EmptyState
        icon={Award}
        title="Nenhum certificado emitido"
        description="Complete um curso para obter o seu certificado digital verificável."
        action={
          <button
            onClick={() => setCurrentPage('courses')}
            className="px-4 py-2 bg-[#0A2E5D] text-white rounded-lg text-xs font-bold uppercase"
          >
            Explorar Cursos
          </button>
        }
        className="min-h-[300px]"
      />
    );
  }

  return (
    <div className="space-y-6 text-left">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 space-y-4">
        <div>
          <span className="text-[9px] font-mono tracking-widest text-[#C89B3C] uppercase block mb-1">Vault Académico</span>
          <h3 className="text-base sm:text-lg font-serif font-black text-[#0A2E5D] m-0">Meus Certificados Digitais</h3>
          <p className="text-xs text-gray-400 mt-1">Documentos oficiais outorgados pela MultiPlus Academy com código de verificação único.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {certificates.map((cert) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 sm:p-5 bg-gradient-to-br from-[#FAF9F6] to-white border-2 border-[#C89B3C]/30 rounded-2xl flex flex-col sm:flex-row gap-4 items-start"
            >
              <div className="p-3 bg-[#0A2E5D] text-[#C89B3C] rounded-xl shrink-0">
                <Award size={28} />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <h4 className="font-serif font-black text-sm text-[#0A2E5D] m-0">{cert.courseName}</h4>
                  <span className="text-[10px] font-mono text-[#C89B3C] block">{cert.verification_code}</span>
                </div>
                <div className="space-y-1 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    <span>Outorgado: {cert.completionDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={12} className="text-[#0A2E5D]" />
                    <span>Nota Final: {cert.final_grade}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleDownload(cert)}
                    disabled={downloadingId === cert.id}
                    className="px-3 py-1.5 bg-[#0A2E5D] text-white rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Download size={12} />
                    {downloadingId === cert.id ? 'A gerar...' : 'Descarregar'}
                  </button>
                  <button
                    onClick={() => handleVerify(cert.verification_code)}
                    className="px-3 py-1.5 border border-[#0A2E5D] text-[#0A2E5D] rounded-lg text-[10px] font-bold uppercase flex items-center gap-1.5"
                  >
                    <ExternalLink size={12} /> Verificar
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
