'use client';

const SERVER_IP = process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com';

export default function HowToPlayPage() {
  const copyIP = () => {
    navigator.clipboard.writeText(SERVER_IP);
    alert('IP скопирован!');
  };

  const steps = [
    { icon: '1', title: 'Скачай Minecraft', desc: 'Купи и установи Minecraft Java Edition на сайте minecraft.net' },
    { icon: '2', title: 'Запусти игру', desc: 'Открой лаунчер Minecraft и запусти версию 1.20+' },
    { icon: '3', title: 'Добавь сервер', desc: 'Нажми "Multiplayer" → "Add Server" и введи наш IP' },
    { icon: '4', title: 'Играй!', desc: 'Нажми "Join Server" и начни своё приключение!' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="font-minecraft text-2xl text-mc-green mb-8 text-center">🎮 Как начать играть</h1>

      <div className="mc-panel p-6 mb-8 text-center">
        <div className="text-gray-400 mb-2">IP сервера:</div>
        <div className="font-minecraft text-xl text-mc-green mb-4">{SERVER_IP}</div>
        <button onClick={copyIP} className="minecraft-btn">
          📋 Скопировать IP
        </button>
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div key={i} className="mc-panel p-4 flex gap-4 items-start">
            <div className="font-minecraft text-2xl text-mc-green w-12 shrink-0 text-center">{step.icon}</div>
            <div>
              <h3 className="font-semibold text-white mb-1">{step.title}</h3>
              <p className="text-gray-400">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mc-panel p-6 mt-8">
        <h2 className="font-minecraft text-sm text-mc-green mb-4">💡 Полезные команды</h2>
        <div className="space-y-2 font-mono text-sm">
          {[
            ['/help', 'Список всех команд'],
            ['/spawn', 'Телепорт на спавн'],
            ['/home', 'Телепорт домой'],
            ['/link <код>', 'Привязать аккаунт сайта'],
            ['/balance', 'Узнать баланс'],
          ].map(([cmd, desc]) => (
            <div key={cmd} className="flex gap-4">
              <code className="text-mc-green w-32 shrink-0">{cmd}</code>
              <span className="text-gray-400">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
