// ===== AGROBOY SKINCARE - JOGO INTERATIVO (Drag & Drop + Educativo) =====

document.addEventListener('DOMContentLoaded', () => {
    // Elementos do jogo
    const dragItems = document.querySelectorAll('.drag-item');
    const dropSlots = document.querySelectorAll('.drop-slot');
    const scoreSpan = document.getElementById('scoreValue');
    const messageBox = document.getElementById('gameMessage');
    const resetBtn = document.getElementById('resetGameBtn');
    
    let currentScore = 0;
    let slotsOccupation = [null, null, null, null]; // guarda o id do item em cada slot
    let correctOrderMap = {
        'clean': 1,
        'protect': 2,
        'hydrate': 3,
        'sustain': 4
    };
    
    // Atualiza pontuação e mensagem
    function updateScoreUI() {
        scoreSpan.textContent = currentScore;
        if(currentScore === 4) {
            messageBox.innerHTML = '🌟 PARABÉNS, AGROBOY! 🌟 Você completou a rotina sustentável! Fortaleça o agro cuidando de você e do planeta. 🌍💚';
            messageBox.style.background = '#C8E6B5';
            messageBox.style.fontWeight = 'bold';
        } else {
            messageBox.innerHTML = `🧴 Continue arrastando os itens na ordem: 1️⃣ Limpeza → 2️⃣ Proteção → 3️⃣ Hidratação → 4️⃣ Sustentabilidade. Pontos: ${currentScore}/4`;
            messageBox.style.background = '#FFF6DF';
        }
    }
    
    // Verifica se a ordem está correta após cada preenchimento
    function checkOrder() {
        let expectedIds = ['clean', 'protect', 'hydrate', 'sustain'];
        let isFull = slotsOccupation.every(slot => slot !== null);
        if(!isFull) return;
        
        let allCorrect = true;
        for(let i=0; i<slotsOccupation.length; i++) {
            let expectedId = expectedIds[i];
            if(slotsOccupation[i] !== expectedId) {
                allCorrect = false;
                break;
            }
        }
        
        if(allCorrect && currentScore !== 4) {
            currentScore = 4;
            updateScoreUI();
            messageBox.innerHTML = '🎉 PERFEITO! Você dominou a rotina skincare do Agroboy sustentável! Solo fértil e pele saudável! 🎉';
        } else if (!allCorrect && currentScore ===4) {
            // se eventualmente resetar, não mexer.
        } else {
            // recalcula pontuação baseada na ordem parcial correta
            let newScore = 0;
            for(let i=0; i<slotsOccupation.length; i++) {
                let itemId = slotsOccupation[i];
                if(itemId && correctOrderMap[itemId] === (i+1)) {
                    newScore++;
                }
            }
            if(newScore !== currentScore) {
                currentScore = newScore;
                updateScoreUI();
                if(currentScore < 4) {
                    messageBox.innerHTML = `🧴 Continue arrastando os itens na ordem: 1️⃣ Limpeza → 2️⃣ Proteção → 3️⃣ Hidratação → 4️⃣ Sustentabilidade. Pontos: ${currentScore}/4`;
                }
            }
        }
    }
    
    // Cria visualmente o elemento dentro do slot
    function renderSlotContent(slot, itemElement, itemId) {
        // Limpa o slot e cria uma representação do item
        slot.innerHTML = '';
        const cloneDiv = document.createElement('div');
        cloneDiv.className = 'item-inside-slot';
        const icon = itemElement.querySelector('i').cloneNode(true);
        const span = itemElement.querySelector('span').cloneNode(true);
        cloneDiv.appendChild(icon);
        cloneDiv.appendChild(span);
        slot.appendChild(cloneDiv);
        slot.classList.add('filled');
        // guarda referência
        slot.setAttribute('data-content-id', itemId);
    }
    
    // Remove item do slot e libera
    function clearSlot(slot, slotIndex) {
        if(slotsOccupation[slotIndex] !== null) {
            const oldItemId = slotsOccupation[slotIndex];
            slotsOccupation[slotIndex] = null;
            slot.innerHTML = '';
            slot.classList.remove('filled');
            slot.removeAttribute('data-content-id');
            // reabilitar o drag item original correspondente
            const originalDrag = document.querySelector(`.drag-item[data-id="${oldItemId}"]`);
            if(originalDrag && originalDrag.style.display === 'none') {
                originalDrag.style.display = 'flex';
            }
            checkOrder();
        }
    }
    
    // Preenche slot com um item específico
    function fillSlot(slot, slotIndex, dragItem, itemId) {
        // se já tem algo, limpa primeiro
        if(slotsOccupation[slotIndex] !== null) {
            clearSlot(slot, slotIndex);
        }
        // esconde o item original da área de drag
        dragItem.style.display = 'none';
        // renderiza dentro do slot
        renderSlotContent(slot, dragItem, itemId);
        slotsOccupation[slotIndex] = itemId;
        checkOrder();
    }
    
    // Configurar dragstart nos itens arrastáveis
    dragItems.forEach(item => {
        item.setAttribute('draggable', 'true');
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({
                id: item.getAttribute('data-id'),
                html: item.outerHTML,
                index: Array.from(dragItems).indexOf(item)
            }));
            e.dataTransfer.effectAllowed = 'move';
        });
        item.addEventListener('dragend', (e) => {
            // nenhuma ação extra
        });
    });
    
    // Configurar drop zones
    dropSlots.forEach((slot, idx) => {
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            slot.classList.add('drag-over');
        });
        slot.addEventListener('dragleave', () => {
            slot.classList.remove('drag-over');
        });
        
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            const rawData = e.dataTransfer.getData('text/plain');
            if(!rawData) return;
            const dragInfo = JSON.parse(rawData);
            const draggedId = dragInfo.id;
            // encontrar o elemento drag real
            const originalDragElement = document.querySelector(`.drag-item[data-id="${draggedId}"]`);
            if(!originalDragElement) return;
            
            // se o slot já está preenchido, permite trocar? melhor: aviso mas permitimos substituir
            // regra educativa: podemos substituir para ensinar a ordem
            // simplesmente aplicamos preenchimento
            fillSlot(slot, idx, originalDragElement, draggedId);
        });
        
        // Clique para remover? recurso extra: clicar duas vezes remove (opção pedagógica)
        slot.addEventListener('dblclick', () => {
            if(slotsOccupation[idx] !== null) {
                clearSlot(slot, idx);
            }
        });
    });
    
    // Função de reset total do jogo
    function resetGame() {
        // limpar todos os slots
        dropSlots.forEach((slot, idx) => {
            if(slotsOccupation[idx] !== null) {
                clearSlot(slot, idx);
            }
        });
        // mostrar todos os drag-items novamente
        dragItems.forEach(item => {
            item.style.display = 'flex';
        });
        currentScore = 0;
        slotsOccupation = [null, null, null, null];
        updateScoreUI();
        messageBox.innerHTML = '🐄 Clique nos itens na ordem ideal: 1️⃣ Limpeza → 2️⃣ Proteção → 3️⃣ Hidratação → 4️⃣ Sustentabilidade';
        messageBox.style.background = '#FFF6DF';
        messageBox.style.fontWeight = 'normal';
    }
    
    resetBtn.addEventListener('click', resetGame);
    
    // Mobile Menu toggle simples (para responsividade)
    const mobileBtn = document.querySelector('.mobile-menu');
    const navMenu = document.querySelector('.nav-links');
    if(mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            if(navMenu.style.display === 'flex') {
                navMenu.style.display = 'none';
            } else {
                navMenu.style.display = 'flex';
                navMenu.style.flexDirection = 'column';
                navMenu.style.position = 'absolute';
                navMenu.style.top = '70px';
                navMenu.style.left = '0';
                navMenu.style.background = 'white';
                navMenu.style.width = '100%';
                navMenu.style.padding = '20px';
                navMenu.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
                navMenu.style.gap = '16px';
            }
        });
    }
    
    // Animação suave de navegação
    document.querySelectorAll('.nav-link').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if(targetId && targetId !== '#') {
                e.preventDefault();
                const element = document.querySelector(targetId);
                if(element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
                if(window.innerWidth <= 950 && navMenu.style.display === 'flex') {
                    navMenu.style.display = 'none';
                }
            }
        });
    });
    
    // Ativar link ativo no scroll
    window.addEventListener('scroll', () => {
        let sections = document.querySelectorAll('section');
        let scrollPos = window.scrollY + 120;
        sections.forEach(sec => {
            if(scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
                let id = sec.getAttribute('id');
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if(link.getAttribute('href') === '#'+id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
    
    // Inicializa score
    updateScoreUI();
});