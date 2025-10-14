// ===================================================
// SCRIPT.JS - Jogo da Memória da Gabby com CPU
// ===================================================

document.addEventListener('DOMContentLoaded', () => {
    // --- PERSONAGENS E CONFIGURAÇÕES ---
    const characters = [
        { name: 'Gabby', img: 'images/gabby.jpg' },
        { name: 'Pandy', img: 'images/pandy.jpg' },
        { name: 'Cakey', img: 'images/cakey.jpg' },
        { name: 'DJ Risonho', img: 'images/dj-risonho.jpg' },
        { name: 'Kitty Fada', img: 'images/kitty-fada.jpg' },
        { name: 'Sereiata', img: 'images/sereiata.jpg' },
        { name: 'Bebê Caixa', img: 'images/bebe-caixa.jpg' },
        { name: 'Gatuno', img: 'images/gatuno.jpg' },
        { name: 'Carlita', img: 'images/carlita.jpg' },
        { name: 'Pillow Cat', img: 'images/pillow-cat.jpg' },
        { name: 'Marty', img: 'images/marty.jpg' }
    ];
    const cardBackImg = 'images/gabby-verso.jpg';

    // --- ELEMENTOS DO DOM ---
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const endScreen = document.getElementById('end-screen');
    const modeButtons = document.querySelectorAll('.mode-button');
    const gameBoard = document.querySelector('.game-board');
    const scoreboard = document.getElementById('scoreboard');
    const endMessage = document.getElementById('end-message');
    const restartButton = document.getElementById('restart-button');

    // --- NOVOS BOTÕES ---
    const restartGameButton = document.getElementById('restart-game');
    const exitGameButton = document.getElementById('exit-game');

    // --- ESTADO DO JOGO ---
    let numPlayers = 0;          // número de jogadores
    let currentPlayer = 1;       // jogador atual
    let scores = [];             // placar
    let flippedCards = [];       // cartas viradas no momento
    let matchedPairs = 0;        // pares encontrados
    let boardLocked = false;     // impede clique durante animação
    let isComputer = false;      // indica se há CPU

    // --- SELEÇÃO DE MODO DE JOGO ---
    modeButtons.forEach(button => {
        button.addEventListener('click', () => {
            numPlayers = parseInt(button.dataset.players);
            isComputer = numPlayers === 1; // Ativa modo computador
            startGame();
        });
    });

    // --- INICIA O JOGO ---
    function startGame() {
        currentPlayer = 1; // jogador humano sempre começa
        matchedPairs = 0;
        flippedCards = [];
        boardLocked = false;

        // Inicializa placar corretamente para CPU
        if (isComputer) {
            scores = [0, 0]; // [humano, computador]
            numPlayers = 2;  // trata CPU como segundo jogador
        } else {
            scores = Array(numPlayers).fill(0);
        }

        createGameBoard();
        setupScoreboard();

        startScreen.classList.remove('active');
        endScreen.classList.remove('active');
        gameScreen.classList.add('active');
    }

    // --- CRIA E EMBARALHA O TABULEIRO ---
    function createGameBoard() {
        gameBoard.innerHTML = '';
        const cardPairs = [...characters, ...characters];

        // Embaralhar
        for (let i = cardPairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
        }

        // Criar cartas
        cardPairs.forEach(char => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.name = char.name;

            card.innerHTML = `
                <div class="card-face card-back" style="background-image: url('${cardBackImg}')"></div>
                <div class="card-face card-front" style="background-image: url('${char.img}')"></div>
            `;

            card.addEventListener('click', handleCardClick);
            gameBoard.appendChild(card);
        });
    }

    // --- CRIA/ATUALIZA O PLACAR ---
    function setupScoreboard() {
        scoreboard.innerHTML = '';

        if (numPlayers > 1 && !isComputer) {
            // Modo multiplayer
            for (let i = 1; i <= numPlayers; i++) {
                const playerScoreDiv = document.createElement('div');
                playerScoreDiv.classList.add('player-score');
                playerScoreDiv.id = `player-${i}-score`;
                playerScoreDiv.innerHTML = `Jogador ${i}: <span>${scores[i - 1]}</span>`;
                scoreboard.appendChild(playerScoreDiv);
            }
        } else {
            // Humano
            const humanDiv = document.createElement('div');
            humanDiv.classList.add('player-score');
            humanDiv.id = 'player-1-score';
            humanDiv.innerHTML = `Você: <span>${scores[0]}</span>`;
            scoreboard.appendChild(humanDiv);

            // Computador
            const cpuDiv = document.createElement('div');
            cpuDiv.classList.add('player-score');
            cpuDiv.id = 'player-2-score';
            cpuDiv.innerHTML = `Computador: <span>${scores[1]}</span>`;
            scoreboard.appendChild(cpuDiv);
        }

        updateActivePlayerHighlight();
    }

    // --- LÓGICA DO CLIQUE NA CARTA ---
    function handleCardClick(event) {
        const clickedCard = event.currentTarget;

        if (boardLocked || clickedCard.classList.contains('flipped') || clickedCard.classList.contains('matched')) {
            return;
        }

        // Bloqueia clique da CPU
        if (isComputer && currentPlayer === 2) return;

        flipCard(clickedCard);
        flippedCards.push(clickedCard);

        if (flippedCards.length === 2) {
            checkForMatch();
        }
    }

    function flipCard(card) {
        card.classList.add('flipped');
    }

    // --- VERIFICA SE AS DUAS CARTAS VIRADAS SÃO IGUAIS ---
    function checkForMatch() {
        boardLocked = true;
        const [card1, card2] = flippedCards;

        if (card1.dataset.name === card2.dataset.name) {
            scores[currentPlayer - 1]++;
            matchedPairs++;
            updateScoreboard();

            setTimeout(() => {
                // Remove cartas da tela com animação
                card1.classList.add('matched');
                card2.classList.add('matched');
                card1.style.visibility = 'hidden';
                card2.style.visibility = 'hidden';
                checkGameOver();
            }, 800);

            flippedCards = [];
            boardLocked = false;

            // CPU joga novamente se acertou
            if (isComputer && currentPlayer === 2) {
                setTimeout(computerPlay, 800);
            }

        } else {
            setTimeout(() => {
                unflipCards();
                nextTurn();
            }, 1000);
        }
    }

    function unflipCards() {
        flippedCards.forEach(card => card.classList.remove('flipped'));
        flippedCards = [];
        boardLocked = false;
    }

    // --- TROCA DE TURNO ---
    function nextTurn() {
        if (numPlayers > 1 && !isComputer) {
            currentPlayer = (currentPlayer % numPlayers) + 1;
            updateActivePlayerHighlight();
        } else if (isComputer) {
            currentPlayer = currentPlayer === 1 ? 2 : 1;
            updateActivePlayerHighlight();

            if (currentPlayer === 2) {
                setTimeout(computerPlay, 800); // CPU joga
            }
        }
    }

    function updateScoreboard() {
        if (numPlayers > 1 && !isComputer) {
            const scoreSpan = document.querySelector(`#player-${currentPlayer}-score span`);
            scoreSpan.textContent = scores[currentPlayer - 1];
        } else {
            document.querySelector('#player-1-score span').textContent = scores[0];
            document.querySelector('#player-2-score span').textContent = scores[1];
        }
    }

    function updateActivePlayerHighlight() {
        document.querySelectorAll('.player-score').forEach(el => el.classList.remove('active-player'));
        const activePlayerEl = document.getElementById(`player-${currentPlayer}-score`);
        if (activePlayerEl) activePlayerEl.classList.add('active-player');
    }

    // --- JOGADA DO COMPUTADOR ---
    function computerPlay() {
        const unflippedCards = Array.from(document.querySelectorAll('.card:not(.flipped):not(.matched)'));
        if (unflippedCards.length < 2) return;

        const card1 = unflippedCards[Math.floor(Math.random() * unflippedCards.length)];
        flipCard(card1);
        flippedCards.push(card1);

        const remainingCards = unflippedCards.filter(c => c !== card1);
        const card2 = remainingCards[Math.floor(Math.random() * remainingCards.length)];
        flipCard(card2);
        flippedCards.push(card2);

        checkForMatch();
    }

    // --- VERIFICA SE O JOGO ACABOU ---
    function checkGameOver() {
        if (matchedPairs === characters.length) {
            setTimeout(() => {
                let message = '';
                if (numPlayers > 1 && !isComputer) {
                    const maxScore = Math.max(...scores);
                    const winners = scores.map((score, index) => score === maxScore ? index + 1 : -1).filter(p => p !== -1);
                    if (winners.length > 1) {
                        message = `Empate entre os jogadores: ${winners.join(' e ')}!`;
                    } else {
                        message = `O Jogador ${winners[0]} venceu! 🎉`;
                    }
                } else {
                    // 1 jogador vs CPU
                    if (scores[0] > scores[1]) message = 'Parabéns, você venceu o computador! 🎉';
                    else if (scores[0] < scores[1]) message = 'O computador venceu! 😢';
                    else message = 'Empate com o computador!';
                }
                endMessage.innerHTML = message;
                gameScreen.classList.remove('active');
                endScreen.classList.add('active');
            }, 800);
        }
    }

    // --- BOTÕES ---
    restartButton.addEventListener('click', () => {
        endScreen.classList.remove('active');
        startScreen.classList.add('active');
    });

    restartGameButton.addEventListener('click', () => startGame());
    exitGameButton.addEventListener('click', () => {
        gameScreen.classList.remove('active');
        startScreen.classList.add('active');
    });
});
