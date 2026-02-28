export function SocialLinks() {
  const links = [
    { name: 'Discord', url: process.env.NEXT_PUBLIC_DISCORD_URL || '#', icon: '💬', color: 'hover:border-indigo-500' },
    { name: 'VKontakte', url: process.env.NEXT_PUBLIC_VK_URL || '#', icon: '📘', color: 'hover:border-blue-500' },
    { name: 'Telegram', url: process.env.NEXT_PUBLIC_TELEGRAM_URL || '#', icon: '✈️', color: 'hover:border-sky-500' },
  ];

  return (
    <div>
      <h2 className="font-minecraft text-sm text-mc-green mb-4">🌐 Мы в соцсетях</h2>
      <div className="flex flex-wrap gap-4">
        {links.map(link => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`mc-panel px-6 py-4 flex items-center gap-3 transition-colors ${link.color}`}
          >
            <span className="text-2xl">{link.icon}</span>
            <span className="text-white">{link.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
