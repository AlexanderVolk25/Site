'use client';

const SERVER_IP = process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com';

export function HeroSection() {
  const copyIP = () => {
    navigator.clipboard.writeText(SERVER_IP);
  };

  return (
    <div className="relative py-20 md:py-32 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a2a0f 50%, #0f0f1a 100%)' }}>
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 31px, #5aac44 31px, #5aac44 32px), repeating-linear-gradient(90deg, transparent, transparent 31px, #5aac44 31px, #5aac44 32px)',
      }} />
      <div className="relative container mx-auto px-4">
        <h1 className="font-minecraft text-2xl md:text-4xl text-white mb-4 leading-relaxed">
          Добро пожаловать на <span className="text-mc-green">MyCraft</span>!
        </h1>
        <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
          Лучший Minecraft сервер. Стройте, исследуйте и сражайтесь вместе!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <div className="mc-panel px-6 py-3 font-minecraft text-mc-green text-sm">
            {SERVER_IP}
          </div>
          <button onClick={copyIP} className="minecraft-btn">
            📋 Скопировать IP
          </button>
        </div>
      </div>
    </div>
  );
}
