import LoginForm from "@/forms/login-form";
import Image from "next/image";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="relative hidden overflow-hidden bg-black lg:block lg:h-screen lg:w-3/5">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/1.mp4"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center text-white">
          <h1 className="text-4xl font-bold">Cruz Control Tours</h1>
          <p className="mt-2 text-white/80">Panel de administración</p>
        </div>
      </div>
      <div className="flex w-full flex-1 flex-col items-center justify-center px-6 py-12 lg:flex-auto">
        <Image
          alt="Cruz Control Tours"
          src="/logocruztours.png"
          width={120}
          height={120}
          style={{ width: 'auto', height: 'auto' }}
          className="mb-8"
          priority
        />
        <LoginForm />
      </div>
    </div>
  );
}
