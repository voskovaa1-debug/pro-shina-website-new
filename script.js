document.addEventListener('DOMContentLoaded', () => {
    // 6.2 Навигационная функция: Плавный скролл и меню для мобильных
    const navLinks = document.querySelectorAll('.nav-link');
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - (document.querySelector('.header').offsetHeight), // Учитываем высоту хедера
                    behavior: 'smooth'
                });
            }
            // Закрыть меню на мобильных после клика
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
            }
        });
    });

    // Переключение меню на мобильных
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });


        // 7.1 Модуль «Прайс-лист»: Загрузка данных из облака JSONBin
    const pricesTableBody = document.querySelector('#prices-table tbody');
    const priceDateSpan = document.getElementById('price-date');

    fetch('https://api.jsonbin.io/v3/b/6a3e7bebf5f4af5e29344eb9')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Ошибка сети: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Данные в JSONBin лежат внутри свойства .record
            const priceData = data.record; 
            
            pricesTableBody.innerHTML = ''; 
            priceData.prices.forEach(item => {
                const row = `
                    <tr>
                        <td>${item.radius}</td>
                        <td>${item.снятиеУстановка}</td>
                        <td>${item.балансировка}</td>
                        <td>${item.комплекс}</td>
                    </tr>
                `;
                pricesTableBody.innerHTML += row;
            });
            priceDateSpan.textContent = priceData.last_updated;
        })
        .catch(error => {
            console.error('Ошибка загрузки прайса:', error);
            pricesTableBody.innerHTML = '<tr><td colspan="4" style="color:red; text-align:center;">Ошибка загрузки прайс-листа.</td></tr>';
        });



    // 7.2 Модуль «Запись на сервис»: Валидация формы
    const bookingForm = document.getElementById('booking-form');
    const clientNameInput = document.getElementById('client-name');
    const clientPhoneInput = document.getElementById('client-phone');
    const formMessage = document.getElementById('form-message');

    // Маска для телефона (Пункт 7.2 + 9.1 Устойчивость)
    clientPhoneInput.addEventListener('input', (e) => {
        let input = e.target.value.replace(/\D/g, ''); // Удаляем все, кроме цифр
        let formattedInput = '';
        if (input.length > 0) {
            formattedInput = '+7 (';
            if (input.length > 1) {
                formattedInput += input.substring(1, 4);
            }
            if (input.length >= 5) {
                formattedInput += ') ' + input.substring(4, 7);
            }
            if (input.length >= 8) {
                formattedInput += '-' + input.substring(7, 9);
            }
            if (input.length >= 10) {
                formattedInput += '-' + input.substring(9, 11);
            }
        }
        e.target.value = formattedInput;
    });

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Предотвращаем стандартную отправку формы

        formMessage.style.color = 'red'; // Сброс цвета сообщения
        formMessage.textContent = ''; // Очистка предыдущего сообщения

        // Клиентская валидация (Пункт 9.1 Устойчивость + 10.1 Защита данных)
        const nameValue = clientNameInput.value.trim();
        const phoneValue = clientPhoneInput.value.trim();
        const commentValue = document.getElementById('client-comment').value.trim();

        // Проверка на XSS (базовая, для учебных целей)
        const sanitizeInput = (str) => {
            const div = document.createElement('div');
            div.appendChild(document.createTextNode(str));
            return div.innerHTML;
        };

        const sanitizedName = sanitizeInput(nameValue);
        const sanitizedComment = sanitizeInput(commentValue);

        if (!clientNameInput.checkValidity()) {
            formMessage.textContent = clientNameInput.title || 'Пожалуйста, введите корректное имя.';
            return;
        }

        if (!clientPhoneInput.checkValidity()) {
            formMessage.textContent = clientPhoneInput.title || 'Пожалуйста, введите корректный номер телефона.';
            return;
        }
        
        // В реальном проекте здесь будет отправка данных на сервер (AJAX fetch/XMLHttpRequest)
        console.log('Заявка отправлена:', {
            name: sanitizedName,
            phone: phoneValue,
            comment: sanitizedComment
        });

        formMessage.style.color = 'green';
        formMessage.textContent = 'Ваша заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.';
        bookingForm.reset(); // Очищаем форму
    });


    // 6.4 Геолокационная функция: Инициализация Яндекс.Карт
    function initMap() {
        // Координаты: ул. Техническая, 23, Казань
        const proShinaCoords = [55.751558, 49.155799]; 

        const map = new ymaps.Map('map', {
            center: proShinaCoords,
            zoom: 16,
            controls: ['zoomControl']
        });

        const placemark = new ymaps.Placemark(proShinaCoords, {
            hintContent: 'Шиномонтаж PRO-Шина',
            balloonContent: 'г. Казань, ул. Техническая, д. 23'
        }, {
            preset: 'islands#redDotIcon' // Стандартная иконка Яндекса
        });

        map.geoObjects.add(placemark);
    }
    
    // Вызываем инициализацию карты
    if (typeof ymaps !== 'undefined') {
        ymaps.ready(initMap);
    }


});
