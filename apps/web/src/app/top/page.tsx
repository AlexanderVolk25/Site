'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function TopPage() {
  const [topBalance, setTopBalance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/top/balance')
      .then(r => setTopBalance(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="font-minecraft text-2xl text-mc-green mb-8">🏆 Топ игроков</h1>

      <div className="mc-panel overflow-hidden">
        <div className="p-4 border-b border-mc-border">
          <h2 className="font-minecraft text-sm text-mc-gold">💰 Топ по балансу</h2>
        </div>
        {loading ? (
          <div className="text-center text-gray-400 py-8">Загрузка...</div>
        ) : (
          <div className="divide-y divide-mc-border">
            {topBalance.map((player, idx) => (
              <div key={player.id} className="p-4 flex items-center gap-4">
                <div className={`font-minecraft text-xl w-8 text-center ${idx === 0 ? 'text-mc-gold' : idx === 1 ? 'text-gray-300' : idx === 2 ? 'text-amber-600' : 'text-gray-500'}`}>
                  {idx + 1}
                </div>
                <div className="w-8 h-8 bg-mc-dark rounded flex items-center justify-center">
                  <img
                    src={`https://crafatar.com/avatars/${player.minecraftUsername || 'Steve'}?size=32`}
                    alt={player.minecraftUsername}
                    className="w-8 h-8 rounded"
                    onError={e => (e.currentTarget.src = '/images/steve.png')}
                  />
                </div>
                <div className="flex-1">
                  <div className="text-white font-semibold">{player.minecraftUsername || player.username}</div>
                </div>
                <div className="font-minecraft text-mc-gold text-sm">{player.balance?.toFixed(2)} ₽</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
