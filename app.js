// Инициализация Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand(); // Раскрываем на весь экран
tg.ready();

async function init() {
    // 1. Запрашиваем геолокацию у пользователя
    if (!navigator.geolocation) {
        document.getElementById('status').textContent = "Геолокация не поддерживается вашим устройством.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const userLat = position.coords.latitude;
            const userLon = position.coords.longitude;
            
            document.getElementById('status').textContent = 
                `Ваши координаты: ${userLat.toFixed(4)}, ${userLon.toFixed(4)}. Проверяем...`;

            // 2. Отправляем координаты на ваш бэкенд для проверки
            try {
                const response = await fetch('https://geo-alpha-nine.vercel.app/check-location', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ lat: userLat, lon: userLon })
                });

                const result = await response.json();

                // 3. Показываем результат
                if (result.insideRadius) {
                    document.getElementById('status').style.display = 'none';
                    document.getElementById('chat-link').style.display = 'block';
                    document.getElementById('link').href = result.chatLink || 'https://t.me/ваш_чат';
                    
                    // Можно отправить данные в бот, если нужно
                    tg.sendData(JSON.stringify({ 
                        approved: true,
                        coords: { lat: userLat, lon: userLon }
                    }));
                } else {
                    document.getElementById('status').style.display = 'none';
                    document.getElementById('denied').style.display = 'block';
                    
                    tg.sendData(JSON.stringify({ 
                        approved: false,
                        coords: { lat: userLat, lon: userLon }
                    }));
                }
            } catch (error) {
                document.getElementById('status').textContent = "Ошибка при проверке. Попробуйте позже.";
                console.error(error);
            }
        },
        (error) => {
            let message = "Не удалось получить ваше местоположение. ";
            switch(error.code) {
                case 1: message += "Разрешите доступ к геолокации в настройках."; break;
                case 2: message += "Информация о местоположении недоступна."; break;
                case 3: message += "Время ожидания истекло."; break;
            }
            document.getElementById('status').textContent = message;
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

// Запускаем при загрузке
init();
