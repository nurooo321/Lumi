
import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'

export function AuthPage() {
  const { signIn, signUp, resetPassword } = useAuth()

  const [isRegister, setIsRegister] = useState(false)
  const [forgotPassword, setForgotPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)

    try {
      if (forgotPassword) {
        await resetPassword(email)
        setMessage(
          'Şifre sıfırlama bağlantısını e-posta adresine gönderdik.',
        )
      } else if (isRegister) {
        await signUp(email, password)
        setMessage(
          'Kayıt başarılı! E-posta adresini doğrulayıp giriş yapabilirsin.',
        )
      } else {
        await signIn(email, password)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu.')
    } finally {
      setBusy(false)
    }
  }

  function switchMode() {
    setIsRegister(!isRegister)
    setForgotPassword(false)
    setError('')
    setMessage('')
    setPassword('')
  }

  return (
    <main className="min-h-screen bg-[#FBF7F2] flex items-center justify-center p-5">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm border border-[#F0E6E2]">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🐱</div>

          <h1 className="text-3xl font-semibold text-[#735B62]">
            lumi
          </h1>

          <p className="mt-2 text-sm text-[#9B858B]">
            {forgotPassword
              ? 'E-posta adresine sıfırlama bağlantısı gönderelim.'
              : isRegister
                ? 'Kendi küçük dünyanı oluşturmaya başla.'
                : 'Yeniden hoş geldin!'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-[#735B62]">
            E-posta

            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#E9DDE0] bg-[#FFFCFA] px-4 py-3 outline-none focus:border-[#D5A9B8]"
              placeholder="ornek@mail.com"
            />
          </label>

          {!forgotPassword && (
            <label className="block text-sm text-[#735B62]">
              Şifre

              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E9DDE0] bg-[#FFFCFA] px-4 py-3 outline-none focus:border-[#D5A9B8]"
                placeholder="En az 6 karakter"
              />
            </label>
          )}

          {!isRegister && !forgotPassword && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setForgotPassword(true)
                  setError('')
                  setMessage('')
                }}
                className="text-sm text-[#A86F82] hover:underline"
              >
                Şifremi Unuttum
              </button>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p className="text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#D9AEBB] px-4 py-3 font-medium text-white transition hover:bg-[#C995A6] disabled:opacity-60"
          >
            {busy
              ? 'Lütfen bekle...'
              : forgotPassword
                ? 'Sıfırlama bağlantısı gönder'
                : isRegister
                  ? 'Hesap oluştur'
                  : 'Giriş yap'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#8C777D]">
          {forgotPassword ? (
            <button
              type="button"
              onClick={() => {
                setForgotPassword(false)
                setError('')
                setMessage('')
              }}
              className="font-semibold text-[#A86F82] hover:underline"
            >
              Giriş ekranına dön
            </button>
          ) : (
            <>
              {isRegister
                ? 'Zaten hesabın var mı? '
                : 'Henüz hesabın yok mu? '}

              <button
                type="button"
                onClick={switchMode}
                className="font-semibold text-[#A86F82] hover:underline"
              >
                {isRegister ? 'Giriş yap' : 'Kayıt ol'}
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  )
}
