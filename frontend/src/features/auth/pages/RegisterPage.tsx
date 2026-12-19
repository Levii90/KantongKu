import { Eye, EyeOff } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { useToast } from '../../../shared/components/Toast';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage() {
  const { user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isAuthFlowRef = useRef(false);

  if (user && !isAuthFlowRef.current) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    isAuthFlowRef.current = true;

    try {
      await register({ name, email, password });
      showToast('Akun berhasil dibuat!');
      navigate('/welcome', { replace: true });
    } catch (err) {
      isAuthFlowRef.current = false;
      setError(getApiErrorMessage(err, 'Registrasi gagal. Periksa kembali data Anda.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Mulai kelola KantongKu"
      subtitle="Buat akun gratis dalam hitungan detik."
      quoteText="Mulai bab baru keuangan pribadi yang lebih terencana, terukur, dan tenang."
      quoteAuthor="KantongKu Studio"
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Nama Lengkap
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hafid Hidayat"
            className="w-full rounded-xl border border-white/45 bg-white/65 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-500 backdrop-blur-md transition-colors duration-150 focus:border-[#1E3A8A] focus:bg-white/85 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.12] dark:bg-[#0B0F19]/55 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-[#3B82F6] dark:focus:bg-[#0B0F19]/75 dark:focus:ring-[#3B82F6]/20"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-white/45 bg-white/65 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-500 backdrop-blur-md transition-colors duration-150 focus:border-[#1E3A8A] focus:bg-white/85 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.12] dark:bg-[#0B0F19]/55 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-[#3B82F6] dark:focus:bg-[#0B0F19]/75 dark:focus:ring-[#3B82F6]/20"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Password (min. 8 karakter)
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/45 bg-white/65 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder-slate-500 backdrop-blur-md transition-colors duration-150 focus:border-[#1E3A8A] focus:bg-white/85 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.12] dark:bg-[#0B0F19]/55 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-[#3B82F6] dark:focus:bg-[#0B0F19]/75 dark:focus:ring-[#3B82F6]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" isLoading={isSubmitting} className="mt-2 w-full">
          Buat Akun Gratis
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Sudah punya akun?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#1E3A8A] transition-colors hover:underline dark:text-[#3B82F6]"
        >
          Masuk di sini
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
