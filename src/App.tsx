import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId, User } from './types';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePanel from './components/HomePanel';
import AboutPanel from './components/AboutPanel';
import CoursesPanel from './components/CoursesPanel';
import InstructorsPanel from './components/InstructorsPanel';
import BlogPanel from './components/BlogPanel';
import ContactPanel from './components/ContactPanel';
import LoginPanel from './components/LoginPanel';
import StudentPortal from './components/StudentPortal';
import InstructorPortal from './components/InstructorPortal';
import AdminPortal from './components/AdminPortal';
import VerifyCertificatePanel from './components/VerifyCertificatePanel';
import { X, GraduationCap, CheckCircle2, Phone, Award, Scale } from 'lucide-react';
import { useAuth } from './components/auth/AuthProvider';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useCourses } from './hooks/useCourses';

export default function App() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  const [verificationCode, setVerificationCode] = useState<string>('');
  const [showSplash, setShowSplash] = useState(true);
  
  // Sign up modal states
  const { courses: availableCourses } = useCourses();
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [signUpCourse, setSignUpCourse] = useState('');
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpModality, setSignUpModality] = useState('Híbrido');
  const [signUpSuccess, setSignUpSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Splash Screen timeout trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Session is managed by Supabase Auth via AuthProvider

  // Scroll to top when page changes list
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentPage]);

  const handleSignUpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSignUpSuccess(true);
      // Inscrição de interesse processada - futuramente persistir em tabela de leads
    }, 1000);
  };

  const closeSignUpModal = () => {
    setIsSignUpOpen(false);
    // Reset form states
    setTimeout(() => {
      setSignUpSuccess(false);
      setSignUpName('');
      setSignUpEmail('');
      setSignUpPhone('');
    }, 300);
  };

  // Render Page selector
  const renderActivePage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePanel setCurrentPage={setCurrentPage} onOpenSignUp={() => setIsSignUpOpen(true)} />;
      case 'about':
        return <AboutPanel setCurrentPage={setCurrentPage} />;
      case 'courses':
        return <CoursesPanel setCurrentPage={setCurrentPage} onOpenSignUp={() => setIsSignUpOpen(true)} />;
      case 'instructors':
        return <InstructorsPanel setCurrentPage={setCurrentPage} />;
      case 'blog':
        return <BlogPanel setCurrentPage={setCurrentPage} />;
      case 'contact':
        return <ContactPanel setCurrentPage={setCurrentPage} />;
      case 'login':
        return <LoginPanel setCurrentPage={setCurrentPage} currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      case 'student-dashboard':
        return (
          <ProtectedRoute allowedRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN']} setCurrentPage={setCurrentPage}>
            <StudentPortal 
              setCurrentPage={setCurrentPage} 
              currentUser={currentUser} 
              setCurrentUser={setCurrentUser} 
              setVerificationCode={setVerificationCode}
            />
          </ProtectedRoute>
        );
      case 'instructor-dashboard':
        return (
          <ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN']} setCurrentPage={setCurrentPage}>
            <InstructorPortal setCurrentPage={setCurrentPage} currentUser={currentUser} setCurrentUser={setCurrentUser} />
          </ProtectedRoute>
        );
      case 'admin-dashboard':
        return (
          <ProtectedRoute allowedRoles={['ADMIN']} setCurrentPage={setCurrentPage}>
            <AdminPortal setCurrentPage={setCurrentPage} currentUser={currentUser} setCurrentUser={setCurrentUser} />
          </ProtectedRoute>
        );
      case 'verify-certificate':
        return (
          <VerifyCertificatePanel 
            setCurrentPage={setCurrentPage} 
            verificationCode={verificationCode} 
            setVerificationCode={setVerificationCode}
          />
        );
      default:
        return <HomePanel setCurrentPage={setCurrentPage} onOpenSignUp={() => setIsSignUpOpen(true)} />;
    }
  };

  return (
    <div id="multiplus-portal-root" className="min-h-screen bg-[#F8F8F6] text-[#1C1C1C] flex flex-col font-sans select-none antialiased">
      
      {/* Premium Luxury Splash Screen on First Visit */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="fixed inset-0 z-[9999] bg-[#0A2E5D] flex flex-col items-center justify-center text-white"
          >
            {/* Soft luxury ambient highlights */}
            <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#C89B3C]/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-sky-950/20 rounded-full blur-[150px] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-md px-6">
              <motion.div
                initial={{ scale: 0.7, opacity: 0, rotate: -5 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Visual shimmer background */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#C89B3C]/20 via-[#C89B3C]/10 to-[#C89B3C]/20 rounded-full blur-2xl animate-pulse" />
                <motion.img
                  src="https://res.cloudinary.com/deeki0eou/image/upload/v1782520964/multiplus-academy-logotipo-dourado-sem-fundo_ojals8.png"
                  alt="MultiPlus Academy"
                  className="h-28 w-auto object-contain relative z-10 drop-shadow-[0_0_30px_rgba(200,155,60,0.3)]"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.div>

              <div className="space-y-2">
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="text-lg font-serif font-black tracking-wider text-[#C89B3C] uppercase"
                >
                  MultiPlus Academy
                </motion.h2>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '40px' }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                  className="h-0.5 bg-[#C89B3C] mx-auto rounded"
                />
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="text-[10px] font-mono tracking-widest uppercase text-white/40"
                >
                  Excelência Académica • Angola 2026
                </motion.p>
              </div>

              {/* Shimmer loading indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="w-32 h-1 bg-white/10 rounded-full overflow-hidden relative"
              >
                <motion.div 
                  initial={{ left: '-100%' }}
                  animate={{ left: '100%' }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                  className="absolute top-0 bottom-0 bg-[#C89B3C] w-1/2 rounded-full"
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Header Navigation with auth */}
      {!['student-dashboard', 'instructor-dashboard', 'admin-dashboard'].includes(currentPage) && (
        <Navbar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          onOpenSignUp={() => {
            setSignUpCourse(availableCourses[0]?.id || '');
            setIsSignUpOpen(true);
          }} 
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
        />
      )}

      {/* 2. Main Visual Body */}
      <main className="flex-grow flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, filter: 'blur(2px)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex-grow flex flex-col"
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Global Footer */}
      {!['student-dashboard', 'instructor-dashboard', 'admin-dashboard'].includes(currentPage) && (
        <Footer setCurrentPage={setCurrentPage} />
      )}

      {/* 4. WORKSHOP / REGISTRATION DYNAMIC MODAL */}
      <AnimatePresence>
        {isSignUpOpen && (
          <div className="fixed inset-0 z-55 overflow-y-auto flex items-center justify-center p-4">
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSignUpModal}
              className="absolute inset-0 bg-[#0A2E5D]/85 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ scale: 0.96, opacity: 0, y: 16, filter: 'blur(4px)' }}
              transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.45 }}
              className="relative w-full max-w-xl bg-white/95 backdrop-blur-xl rounded-[2rem] overflow-hidden shadow-[0_32px_80px_-24px_rgba(10,46,93,0.35)] border border-[#C89B3C]/25 text-left"
            >
              
              <div className="bg-gradient-to-br from-[#0A2E5D] via-[#0E3A73] to-[#0A2E5D] text-white p-7 sm:p-9 relative">
                <button
                  onClick={closeSignUpModal}
                  className="absolute right-5 top-5 p-2.5 rounded-full bg-white/8 border border-white/15 text-white/70 hover:text-white hover:bg-white/20 hover:scale-105 hover:rotate-90 transition-all duration-300"
                  aria-label="Voltar"
                >
                  <X size={16} strokeWidth={2.5} />
                </button>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-[#C89B3C]/20 to-[#C89B3C]/5 rounded-2xl text-[#C89B3C] border border-[#C89B3C]/30 shadow-inner">
                    <GraduationCap size={22} />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-[0.2em] text-[#C89B3C] uppercase block font-bold">Admissão Académica</span>
                    <h3 className="text-xl sm:text-2xl font-serif font-black text-white m-0 tracking-tight">Formulário de Candidatura</h3>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C89B3C]/40 to-transparent" />
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                
                <AnimatePresence mode="wait">
                  {signUpSuccess ? (
                    
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
                      className="text-center py-10 space-y-6"
                    >
                      <div className="relative mx-auto w-20 h-20">
                        <div className="absolute inset-0 bg-[#C89B3C]/20 rounded-full animate-ping" />
                        <div className="relative w-20 h-20 bg-gradient-to-br from-[#C89B3C] to-[#E5C158] text-white rounded-full flex items-center justify-center shadow-lg shadow-[#C89B3C]/30">
                          <CheckCircle2 size={36} strokeWidth={2} />
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <h4 className="text-2xl font-serif font-black text-[#0A2E5D]">Candidatura Pré-Registada!</h4>
                        <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
                          Estimado(a) formando(a), registámos com sucesso o seu pedido de interesse letivo para o curso <strong className="text-[#0A2E5D]">{availableCourses.find(c => c.id === signUpCourse)?.title || 'selecionado'}</strong>.
                        </p>
                      </div>

                      <div className="p-5 bg-[#FAF9F6] rounded-2xl border border-[#C89B3C]/15 inline-block text-left text-xs text-gray-600 space-y-3 max-w-sm shadow-sm">
                        <p className="font-bold text-[#0A2E5D] flex items-center gap-2 border-b border-[#C89B3C]/10 pb-2.5">
                          <Award size={16} className="text-[#C89B3C]" />
                          Próximos Passos Pedagógicos:
                        </p>
                        <p className="flex gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#0A2E5D] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">1</span>
                          A nossa secretaria letiva entrará em contacto para agendamento de entrevista de nivelamento linguístico oral.
                        </p>
                        <p className="flex gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#0A2E5D] text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">2</span>
                          Envio da guia de confirmação de vaga e ementa do workshop programático.
                        </p>
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={closeSignUpModal}
                          className="w-full sm:w-auto px-10 py-3.5 bg-gradient-to-r from-[#0A2E5D] to-[#123C73] text-white hover:shadow-lg hover:shadow-[#0A2E5D]/25 hover:-translate-y-0.5 text-xs font-mono uppercase tracking-wider font-bold rounded-xl transition-all duration-300"
                        >
                          Concluir e Fechar
                        </button>
                      </div>
                    </motion.div>

                  ) : (
                    
                    <form onSubmit={handleSignUpSubmit} className="space-y-5 text-left">
                      
                      <div className="group">
                        <label htmlFor="modal-name-input" className="block text-[10px] font-mono font-bold uppercase text-gray-400 tracking-wider mb-2 group-focus-within:text-[#C89B3C] transition-colors">
                          Nome Completo *
                        </label>
                        <input
                          id="modal-name-input"
                          type="text"
                          required
                          value={signUpName}
                          onChange={(e) => setSignUpName(e.target.value)}
                          placeholder="Ex: Dra. Teresa Domingos"
                          className="w-full rounded-xl py-3 px-4 text-sm bg-[#FAF9F6] border border-gray-200 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/10 outline-none transition-all placeholder:text-gray-400"
                          disabled={loading}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        <div className="group">
                          <label htmlFor="modal-email-input" className="block text-[10px] font-mono font-bold uppercase text-gray-400 tracking-wider mb-2 group-focus-within:text-[#C89B3C] transition-colors">
                            Correio Eletrónico *
                          </label>
                          <input
                            id="modal-email-input"
                            type="email"
                            required
                            value={signUpEmail}
                            onChange={(e) => setSignUpEmail(e.target.value)}
                            placeholder="exemplo@advogados.ao"
                            className="w-full rounded-xl py-3 px-4 text-sm bg-[#FAF9F6] border border-gray-200 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/10 outline-none transition-all placeholder:text-gray-400"
                            disabled={loading}
                          />
                        </div>

                        <div className="group">
                          <label htmlFor="modal-phone-input" className="block text-[10px] font-mono font-bold uppercase text-gray-400 tracking-wider mb-2 group-focus-within:text-[#C89B3C] transition-colors">
                            Contacto Telefónico *
                          </label>
                          <input
                            id="modal-phone-input"
                            type="tel"
                            required
                            value={signUpPhone}
                            onChange={(e) => setSignUpPhone(e.target.value)}
                            placeholder="+244 9xx xxx xxx"
                            className="w-full rounded-xl py-3 px-4 text-sm bg-[#FAF9F6] border border-gray-200 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/10 outline-none transition-all placeholder:text-gray-400"
                            disabled={loading}
                          />
                        </div>

                      </div>

                      <div className="group">
                        <label htmlFor="modal-course-select" className="block text-[10px] font-mono font-bold uppercase text-gray-400 tracking-wider mb-2 group-focus-within:text-[#C89B3C] transition-colors">
                          Formação Pretendida *
                        </label>
                        <div className="relative">
                          <select
                            id="modal-course-select"
                            value={signUpCourse}
                            onChange={(e) => setSignUpCourse(e.target.value)}
                            className="w-full appearance-none rounded-xl py-3 px-4 text-sm bg-[#FAF9F6] border border-gray-200 focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/10 outline-none transition-all text-[#1C1C1C]"
                            disabled={loading || availableCourses.length === 0}
                          >
                            {availableCourses.length === 0 ? (
                              <option value="">Nenhuma formação disponível</option>
                            ) : (
                              availableCourses.map((course) => (
                                <option key={course.id} value={course.id}>
                                  {course.title} ({course.duration})
                                </option>
                              ))
                            )}
                          </select>
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#C89B3C]">
                            <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-mono font-bold uppercase text-gray-400 tracking-wider mb-3">
                          Modalidade de Estudo Selecionada
                        </span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          {['Híbrido (Huambo/Live)', 'Online Completo'].map((mod, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setSignUpModality(mod)}
                              className={`py-3.5 text-center rounded-xl border text-xs font-semibold tracking-wide transition-all duration-300 ${
                                signUpModality === mod
                                  ? 'bg-gradient-to-br from-[#0A2E5D] to-[#123C73] text-white border-[#0A2E5D] shadow-md shadow-[#0A2E5D]/15'
                                  : 'bg-white text-gray-500 border-gray-200 hover:border-[#C89B3C]/40 hover:bg-[#FAF9F6]'
                              }`}
                              disabled={loading}
                            >
                              {mod}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-[10px] text-gray-400 leading-normal pt-1 flex items-start gap-2">
                        <span className="text-[#C89B3C] mt-0.5">
                          <Phone size={12} />
                        </span>
                        Ao submeter, declara autorização para contacto telefónico da nossa diretoria técnica da MultiPlus Academy Huambo para confirmação dos critérios linguísticos.
                      </p>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-4 bg-gradient-to-r from-[#C89B3C] to-[#D4A747] text-white rounded-xl uppercase tracking-wider text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-[#C89B3C]/25 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                        >
                          {loading ? (
                            <>
                              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                              A Efetuar Reserva Curricular...
                            </>
                          ) : (
                            <>
                              <GraduationCap size={16} />
                              Finalizar Solicitação de Vaga
                            </>
                          )}
                        </button>
                      </div>

                    </form>
                  )}
                </AnimatePresence>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
