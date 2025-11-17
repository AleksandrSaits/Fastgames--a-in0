document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const gameBoard = document.getElementById('game-board');
    const balanceElement = document.getElementById('balance');
    const betElement = document.getElementById('bet');
    const multiplierElement = document.getElementById('multiplier');
    const winAmountElement = document.getElementById('win-amount');
    const startBtn = document.getElementById('start-btn');
    const cashoutBtn = document.getElementById('cashout-btn');
    const messageElement = document.getElementById('message');

    // Константы игры
    const CARDS_COUNT = 25;
    const MINES_COUNT = 5;
    const BET_AMOUNT = 50;
    const MULTIPLIER_INCREMENT = 0.5;
    const EMERALD_THRESHOLD = 3;

    // Состояние игры
    let balance = 1000;
    let currentBet = 0;
    let multiplier = 1.0;
    let winAmount = 0;
    let gameActive = false;
    let cards = [];
    let mines = [];
    let revealedCards = 0;

    // Инициализация игры
    function initGame() {
        gameBoard.innerHTML = '';
        cards = [];
        mines = [];
        revealedCards = 0;
        multiplier = 1.0;
        winAmount = 0;
        
        updateUI();
        
        // Создаем карточки
        for (let i = 0; i < CARDS_COUNT; i++) {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = i;
            card.addEventListener('click', () => revealCard(i));
            gameBoard.appendChild(card);
            cards.push(card);
        }
        
        messageElement.textContent = 'Открывайте карточки, чтобы найти алмазы!';
        messageElement.className = 'message';
    }

    // Начать игру
    function startGame() {
        if (gameActive) return;
        if (balance < BET_AMOUNT) {
            messageElement.textContent = 'Недостаточно средств для ставки!';
            messageElement.className = 'message lose';
            return;
        }
        
        // Снимаем ставку
        balance -= BET_AMOUNT;
        currentBet = BET_AMOUNT;
        gameActive = true;
        revealedCards = 0;
        multiplier = 1.0;
        winAmount = 0;
        
        // Генерируем мины
        mines = [];
        while (mines.length < MINES_COUNT) {
            const randomIndex = Math.floor(Math.random() * CARDS_COUNT);
            if (!mines.includes(randomIndex)) {
                mines.push(randomIndex);
            }
        }
        
        // Сбрасываем карточки
        cards.forEach(card => {
            card.className = 'card';
            card.textContent = '';
        });
        
        updateUI();
        messageElement.textContent = 'Игра началась! Открывайте карточки.';
        messageElement.className = 'message';
    }

    // Открыть карточку
    function revealCard(index) {
        if (!gameActive || cards[index].classList.contains('revealed')) return;
        
        cards[index].classList.add('revealed');
        revealedCards++;
        
        // Проверяем, является ли карточка миной
        if (mines.includes(index)) {
            // Игрок нашел мину - проигрыш
            cards[index].innerHTML = '💣';
            cards[index].classList.add('mine');
            endGame(false);
            return;
        }
        
        // Карточка не мина - увеличиваем множитель
        multiplier += MULTIPLIER_INCREMENT;
        winAmount = Math.round(currentBet * multiplier);
        
        // Определяем, показывать алмаз или изумруд
        if (multiplier >= EMERALD_THRESHOLD) {
            cards[index].innerHTML = '💚';
            cards[index].classList.add('emerald');
        } else {
            cards[index].innerHTML = '💎';
            cards[index].classList.add('diamond');
        }
        
        updateUI();
        
        // Проверяем, открыты ли все безопасные карточки
        if (revealedCards === CARDS_COUNT - MINES_COUNT) {
            endGame(true);
        }
    }

    // Забрать выигрыш
    function cashOut() {
        if (!gameActive || winAmount === 0) return;
        
        balance += winAmount;
        endGame(true, true);
    }

    // Завершить игру
    function endGame(win, cashout = false) {
        gameActive = false;
        
        if (win) {
            if (cashout) {
                messageElement.textContent = `Поздравляем! Вы забрали ${winAmount} ₽!`;
            } else {
                balance += winAmount;
                messageElement.textContent = `Поздравляем! Вы нашли все алмазы и выиграли ${winAmount} ₽!`;
            }
            messageElement.className = 'message win';
        } else {
            messageElement.textContent = 'К сожалению, вы нашли мину и проиграли ставку.';
            messageElement.className = 'message lose';
            
            // Показываем все мины
            mines.forEach(mineIndex => {
                cards[mineIndex].innerHTML = '💣';
                cards[mineIndex].classList.add('mine');
            });
        }
        
        updateUI();
    }

    // Обновить интерфейс
    function updateUI() {
        balanceElement.textContent = `${balance} ₽`;
        betElement.textContent = `${currentBet} ₽`;
        multiplierElement.textContent = `×${multiplier.toFixed(1)}`;
        winAmountElement.textContent = `${winAmount} ₽`;
        
        // Обновляем цвет множителя при достижении порога изумрудов
        if (multiplier >= EMERALD_THRESHOLD) {
            multiplierElement.style.color = '#50fa7b';
        } else {
            multiplierElement.style.color = '#ffd700';
        }
    }

    // Обработчики событий
    startBtn.addEventListener('click', startGame);
    cashoutBtn.addEventListener('click', cashOut);

    // Инициализируем игру при загрузке
    initGame();
});