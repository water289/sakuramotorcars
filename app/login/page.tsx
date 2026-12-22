import { LoginForm } from './LoginForm';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next: nextParam } = await searchParams;
  const next = nextParam || '/account';

  return (
    <div className="bg-[#080808] min-h-screen flex items-center justify-center px-6">
      <div className="max-w-xl w-full bg-[#111218] border border-white/5 p-8 lg:p-12 rounded-[2px]">
        <div className="mb-8">
          <span className="font-[Noto_Serif_JP,serif] text-3xl text-[#F0EEE9]">桜</span>
          <h1 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] italic tracking-tight">Sign In</h1>
          <p className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mt-2">Sakura Motor Cars</p>
        </div>

        <LoginForm next={next} />
        <p className="mt-8 text-center">
          <span className="text-[#8A8FA0] text-sm">Don&rsquo;t have an account?</span>{' '}
          <a href="/register" className="text-[#E8789A] text-sm hover:underline">Create one</a>
        </p>
      </div>
    </div>
  );
}
