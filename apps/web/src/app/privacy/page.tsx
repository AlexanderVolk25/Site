export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="font-minecraft text-xl text-mc-green mb-8">🔒 Политика конфиденциальности</h1>
      <div className="mc-panel p-6 prose prose-invert max-w-none">
        <p className="text-gray-400">Мы уважаем вашу конфиденциальность и обязуемся защищать ваши персональные данные.</p>
        <h2 className="text-white mt-6 mb-2">Какие данные мы собираем</h2>
        <ul className="text-gray-400 space-y-1">
          <li>Email адрес для регистрации и уведомлений</li>
          <li>Имя пользователя (никнейм)</li>
          <li>Данные Minecraft аккаунта при привязке</li>
          <li>История покупок</li>
        </ul>
        <h2 className="text-white mt-6 mb-2">Как мы используем данные</h2>
        <p className="text-gray-400">Данные используются исключительно для предоставления услуг сервера, выдачи привилегий и поддержки пользователей.</p>
        <h2 className="text-white mt-6 mb-2">Удаление данных</h2>
        <p className="text-gray-400">Вы можете запросить удаление своих данных, обратившись к администрации через раздел Контакты.</p>
      </div>
    </div>
  );
}
