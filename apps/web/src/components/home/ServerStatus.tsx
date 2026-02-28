'use client';
import { useState, useEffect } from 'react';

interface ServerData {
  online: boolean;
  players?: { online: number; max: number };
  version?: string;
  motd?: string;
}

export function ServerStatus() {
  const [status, setStatus] = useState<ServerData | null>(null);
  const [loading, setLoading] = useState(true);

  const serverIp = process.env.NEXT_PUBLIC_SERVER_IP || 'play.example.com';
  const serverPort = process.env.NEXT_PUBLIC_SERVER_PORT || '25565';

  useEffect(() => {
    fetch(`https://api.mcsrvstat.us/2/${serverIp}:${serverPort}`)
      .then(r => r.json())
      .then(data => setStatus({
        online: data.online || false,
        players: data.players,
        version: data.version,
        motd: data.motd?.clean?.join(' '),
      }))
      .catch(() => setStatus({ online: false }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mc-panel p-6">
      <h2 className="font-minecraft text-sm text-mc-green mb-4">📡 Статус сервера</h2>
      {loading ? (
        <div className="text-gray-400">Проверяем...</div>
      ) : (
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${status?.online ? 'bg-mc-green animate-pulse' : 'bg-red-500'}`} />
            <span className={status?.online ? 'text-mc-green' : 'text-red-400'}>
              {status?.online ? 'Онлайн' : 'Оффлайн'}
            </span>
          </div>
          {status?.players && (
            <div className="text-gray-300">
              👥 <span className="text-white font-semibold">{status.players.online}</span>
              <span className="text-gray-500">/{status.players.max}</span> игроков
            </div>
          )}
          {status?.version && (
            <div className="text-gray-400">🎮 {status.version}</div>
          )}
          {status?.motd && (
            <div className="text-gray-400 italic">&quot;{status.motd}&quot;</div>
          )}
        </div>
      )}
    </div>
  );
}
