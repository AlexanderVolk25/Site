export default function RulesPage() {
  const rules = [
    { title: '1. Уважение', desc: 'Относитесь к другим игрокам с уважением. Оскорбления, угрозы и дискриминация запрещены.' },
    { title: '2. Запрет читов', desc: 'Использование читов, модов, дающих нечестное преимущество, запрещено.' },
    { title: '3. Запрет гриферства', desc: 'Намеренное уничтожение чужих построек запрещено.' },
    { title: '4. Реклама', desc: 'Реклама других серверов запрещена.' },
    { title: '5. Баги', desc: 'Использование багов игры запрещено. Сообщайте об ошибках администрации.' },
    { title: '6. Аккаунт', desc: 'Вы несёте ответственность за действия на своём аккаунте.' },
    { title: '7. Чат', desc: 'Флуд, спам, мат — запрещены.' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="font-minecraft text-2xl text-mc-green mb-8">📜 Правила сервера</h1>
      <div className="space-y-4">
        {rules.map(rule => (
          <div key={rule.title} className="mc-panel p-4">
            <h3 className="font-semibold text-mc-green mb-1">{rule.title}</h3>
            <p className="text-gray-400">{rule.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
