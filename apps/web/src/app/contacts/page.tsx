export default function ContactsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="font-minecraft text-2xl text-mc-green mb-8">📞 Контакты</h1>
      <div className="mc-panel p-6 space-y-4">
        <div>
          <div className="text-mc-green font-semibold mb-1">Email</div>
          <div className="text-gray-400">admin@example.com</div>
        </div>
        <div>
          <div className="text-mc-green font-semibold mb-1">Discord</div>
          <a href={process.env.NEXT_PUBLIC_DISCORD_URL} className="text-blue-400 hover:underline">Наш Discord сервер</a>
        </div>
        <div>
          <div className="text-mc-green font-semibold mb-1">VK</div>
          <a href={process.env.NEXT_PUBLIC_VK_URL} className="text-blue-400 hover:underline">Наша группа VKontakte</a>
        </div>
        <div>
          <div className="text-mc-green font-semibold mb-1">Telegram</div>
          <a href={process.env.NEXT_PUBLIC_TELEGRAM_URL} className="text-blue-400 hover:underline">Наш Telegram канал</a>
        </div>
      </div>
    </div>
  );
}
