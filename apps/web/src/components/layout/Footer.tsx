'use client';
import Link from 'next/link';

export function Footer() {
  const serverIp = process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com';

  return (
    <footer className="bg-mc-panel border-t-2 border-mc-border mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="font-minecraft text-mc-green mb-3">⛏️ MyCraft</div>
            <p className="text-gray-400 text-sm">Лучший Minecraft сервер с дружным сообществом.</p>
            <div className="mt-3 font-minecraft text-xs text-mc-green cursor-pointer" onClick={() => navigator.clipboard?.writeText(serverIp)}>
              IP: {serverIp}
            </div>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Навигация</div>
            <div className="space-y-2">
              {[['/', 'Главная'], ['/news', 'Новости'], ['/shop', 'Магазин'], ['/top', 'Топ']].map(([href, label]) => (
                <Link key={href} href={href} className="block text-gray-400 hover:text-white text-sm transition-colors">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Информация</div>
            <div className="space-y-2">
              {[['/rules', 'Правила'], ['/contacts', 'Контакты'], ['/privacy', 'Конфиденциальность'], ['/offer', 'Оферта']].map(([href, label]) => (
                <Link key={href} href={href} className="block text-gray-400 hover:text-white text-sm transition-colors">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Мы в соцсетях</div>
            <div className="space-y-2">
              {[
                [process.env.NEXT_PUBLIC_DISCORD_URL || '#', 'Discord'],
                [process.env.NEXT_PUBLIC_VK_URL || '#', 'VKontakte'],
                [process.env.NEXT_PUBLIC_TELEGRAM_URL || '#', 'Telegram'],
              ].map(([href, label]) => (
                <a key={label} href={href} className="block text-gray-400 hover:text-white text-sm transition-colors" target="_blank" rel="noopener noreferrer">{label}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-mc-border pt-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} MyCraft. Не является официальным продуктом Mojang.
        </div>
      </div>
    </footer>
  );
}
