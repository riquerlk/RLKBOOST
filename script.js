document.addEventListener('DOMContentLoaded', () => {
    
    // =================================================================================
    // MOCK DATA & CONFIG
    // =================================================================================

    const MOCK_DATA = {
        services: {
            elo_job: { name: 'Elo Job' },
            duo_job: { name: 'Duo Job' }, // Preço será calculado com base no Elo Job + um multiplicador
            replay_analysis: { name: 'Análise de Replay', basePrice: 80 }, // Preço fixo para este serviço
        },
        ranks: [
            'Ferro 1', 'Ferro 2', 'Ferro 3',
            'Bronze 1', 'Bronze 2', 'Bronze 3',
            'Prata 1', 'Prata 2', 'Prata 3',
            'Ouro 1', 'Ouro 2', 'Ouro 3',
            'Platina 1', 'Platina 2', 'Platina 3',
            'Diamante 1', 'Diamante 2', 'Diamante 3',
            'Ascendente 1', 'Ascendente 2', 'Ascendente 3',
            'Imortal 1', 'Imortal 2', 'Imortal 3',
            'Radiante'
        ],
        testimonials: [
            { name: 'João Pedro', rankBefore: 'Ouro 2', rankAfter: 'Platina 1', text: 'Serviço impecável! O booster foi super rápido e profissional. Subi de elo em dois dias, recomendo!' },
            { name: 'Aline', rankBefore: 'Prata 3', rankAfter: 'Ouro 3', text: 'Contratei o Duo Job e foi a melhor decisão. O jogador era muito bom e me deu várias dicas durante as partidas.' },
            { name: 'Rafa', rankBefore: 'Diamante 1', rankAfter: 'Ascendente 2', text: 'Estava preso no Dima há meses. O Elo Job da RLKBOOST resolveu meu problema em menos de uma semana. 10/10!' },
            { name: 'Jonas', rankBefore: 'Ferro 1', rankAfter: 'Bronze 3', text: 'Finalmente saí do Ferro! O serviço foi rápido e seguro. Com certeza voltarei a contratar.' }
        ]
    };

    // =================================================================================
    // STATE MANAGEMENT (localStorage)
    // =================================================================================

    const AppState = {
        _data: {},
        
        _get(key, defaultValue = []) {
            const stored = localStorage.getItem(key);
            if (stored) {
                try {
                    return JSON.parse(stored);
                } catch (e) {
                    return stored;
                }
            }
            return defaultValue;
        },

        _set(key, value) {
            localStorage.setItem(key, JSON.stringify(value));
        },

        getTestimonials: () => AppState._get('rlkboost_testimonials', MOCK_DATA.testimonials),
        saveTestimonial: (testimonial) => {
            const testimonials = AppState.getTestimonials();
            testimonials.push(testimonial);
            AppState._set('rlkboost_testimonials', testimonials);
        },

        getLastQuote: () => AppState._get('rlkboost_last_quote'),
        saveLastQuote: (quote) => AppState._set('rlkboost_last_quote', quote),
    };

    // =================================================================================
    // UI INITIALIZATION
    // =================================================================================

    const UI = {
        init() {
            this.populateSelects();
            this.renderTestimonials();
            this.setupEventListeners();
            this.checkLastQuote();
        },

        populateSelects() {
            const serviceSelect = document.getElementById('service-type');
            const currentRankSelect = document.getElementById('current-rank');
            const targetRankSelect = document.getElementById('target-rank');

            for (const [key, service] of Object.entries(MOCK_DATA.services)) {
                serviceSelect.innerHTML += `<option value="${key}">${service.name}</option>`;
            }

            MOCK_DATA.ranks.forEach(rank => {
                currentRankSelect.innerHTML += `<option value="${rank}">${rank}</option>`;
                targetRankSelect.innerHTML += `<option value="${rank}">${rank}</option>`;
            });
        },

        renderTestimonials() {
            const testimonials = AppState.getTestimonials();
            const carouselInner = document.getElementById('carousel-inner');
            carouselInner.innerHTML = testimonials.map(t => `
                <div class="testimonial-card">
                    <blockquote>“${t.text}”</blockquote>
                    <footer>${t.name} — Subiu de ${t.rankBefore} para ${t.rankAfter}</footer>
                </div>
            `).join('');
        },

        setupEventListeners() {
            // Simulator
            document.getElementById('simulator-form').addEventListener('input', Simulator.calculatePrice);
            
            // Service card buttons
            document.querySelectorAll('.services-section .cta-button').forEach(button => {
                button.addEventListener('click', (e) => {
                    const serviceKey = e.target.dataset.service;
                    document.getElementById('service-type').value = serviceKey;
                    Simulator.calculatePrice();
                    document.getElementById('simulator').scrollIntoView({ behavior: 'smooth' });
                });
            });

            // Testimonial form
            document.getElementById('testimonial-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const newTestimonial = {
                    name: document.getElementById('testimonial-name').value,
                    rankBefore: document.getElementById('testimonial-rank-before').value,
                    rankAfter: document.getElementById('testimonial-rank-after').value,
                    text: document.getElementById('testimonial-text').value,
                };
                AppState.saveTestimonial(newTestimonial);
                this.renderTestimonials();
                e.target.reset();
            });

            // FAQ
            document.querySelectorAll('.faq-question').forEach(button => {
                button.addEventListener('click', () => {
                    const answer = button.nextElementSibling;
                    button.classList.toggle('active');
                    if (button.classList.contains('active')) {
                        answer.style.maxHeight = answer.scrollHeight + 'px';
                    } else {
                        answer.style.maxHeight = '0';
                    }
                });
            });

            // Recover Quote
            document.getElementById('recover-quote-btn').addEventListener('click', this.recoverQuote);
        },

        checkLastQuote() {
            const lastQuote = AppState.getLastQuote();
            if (lastQuote) {
                document.getElementById('recover-quote-btn').style.display = 'inline-block';
            }
        },

        recoverQuote() {
            const lastQuote = AppState.getLastQuote();
            if (!lastQuote) return;

            const form = document.getElementById('simulator-form');
            form.elements['service-type'].value = lastQuote.service;
            form.elements['current-rank'].value = lastQuote.currentRank;
            form.elements['target-rank'].value = lastQuote.targetRank;
            form.elements['quantity'].value = lastQuote.quantity;
            form.elements['priority'].value = lastQuote.priority;
            form.elements['mode'].value = lastQuote.mode;

            Simulator.calculatePrice();
            document.getElementById('simulator').scrollIntoView({ behavior: 'smooth' });
        },

        toggleModal(id, show) {
            const modal = document.getElementById(id);
            if (show) {
                modal.classList.add('is-open');
                modal.setAttribute('aria-hidden', 'false');
            } else {
                modal.classList.remove('is-open');
                modal.setAttribute('aria-hidden', 'true');
            }
        },

        closeAllModals() {
            document.querySelectorAll('.modal').forEach(modal => UI.toggleModal(modal.id, false));
        },

        toggleSpinner(show) {
            document.getElementById('loading-spinner').style.display = show ? 'flex' : 'none';
        }
    };

    // =================================================================================
    // SIMULATOR LOGIC
    // =================================================================================

    const Simulator = {
        currentCalculation: null,

        getFormValues() {
            const form = document.getElementById('simulator-form');
            const formData = new FormData(form);

            return {
                service: formData.get('service-type'),
                currentRank: formData.get('current-rank'),
                targetRank: formData.get('target-rank'),
                quantity: parseInt(formData.get('quantity')) || 1,
                priority: formData.get('priority'),
                mode: formData.get('mode'),
            };
        },

        /**
         * Calcula o preço final com base nos inputs do formulário.
         * A lógica segue as regras de negócio definidas.
         * 
         * Fórmula: ((subtotal * rankMultiplier * volumeDiscount) + addonsTotal) * agentMultiplier * priorityMultiplier
         */
        calculatePrice() {
            const inputs = Simulator.getFormValues();
            
            // 1. Preço Base
            const serviceInfo = MOCK_DATA.services[inputs.service];
            if (!serviceInfo) return;
            let subtotal = serviceInfo.basePrice ? serviceInfo.basePrice * inputs.quantity : 0;

            // 2. Desconto por Volume
            let volumeDiscount = 1; // Mantido para serviços como Análise de Replay
            if (inputs.quantity >= 6) {
                volumeDiscount = 0.90; // -10%
            } else if (inputs.quantity >= 3) {
                volumeDiscount = 0.95; // -5%
            }
            
            // 3. Multiplicador de Rank
            const currentRankIndex = MOCK_DATA.ranks.indexOf(inputs.currentRank);
            const targetRankIndex = MOCK_DATA.ranks.indexOf(inputs.targetRank);
            const rankDifference = targetRankIndex - currentRankIndex;
            
            // Validação para garantir que o objetivo é maior que o rank atual
            if ((inputs.service === 'elo_job' || inputs.service === 'duo_job') && rankDifference <= 0) {
                document.getElementById('estimated-price').textContent = 'R$ 0,00';
                document.getElementById('recommendation').textContent = "Erro: O rank de objetivo deve ser maior que o rank atual.";
                document.getElementById('hire-btn-whatsapp').style.display = 'none';
                return; // Interrompe o cálculo
            }

            // Lógica de preço por divisão para Elo Job e Duo Job
            if (inputs.service === 'elo_job' || inputs.service === 'duo_job') {
                const rankTierPrices = {
                    'Ferro': 2,
                    'Bronze': 4,
                    'Prata': 8,
                    'Ouro': 16,
                    'Platina': 22,
                    'Diamante': 30,
                    'Ascendente': 40,
                    'Imortal': 60,
                };

                if (inputs.targetRank === 'Radiante') {
                    subtotal = 500; // Preço fixo para alcançar Radiante
                } else {
                    subtotal = 0; // Reseta o subtotal para calcular com base nas divisões
                    if (rankDifference > 0) {
                    for (let i = currentRankIndex; i < targetRankIndex; i++) {
                        const currentDivisionRank = MOCK_DATA.ranks[i];
                        const rankTier = currentDivisionRank.split(' ')[0]; // Extrai o tier (ex: 'Ferro')
                        subtotal += rankTierPrices[rankTier] || 0;
                    }
                    }
                }

                // Adiciona um multiplicador para o serviço de Duo Job
                if (inputs.service === 'duo_job') {
                    subtotal *= 3; // Duo Job é 200% mais caro que Elo Job
                }
            }

            // 4. Multiplicador de Prioridade
            const priorityMultiplier = inputs.priority === 'fast' ? 1.25 : 1;

            // Cálculo Final
            // A prioridade multiplica o valor total
            let finalPrice = (subtotal * volumeDiscount);
            finalPrice *= priorityMultiplier;

            // Salvar última simulação
            AppState.saveLastQuote(inputs);
            UI.checkLastQuote();

            Simulator.currentCalculation = {
                inputs,
                price: finalPrice,
                breakdown: {
                    base: serviceInfo.basePrice,
                    quantity: inputs.quantity,
                    subtotal: subtotal, // Agora é o valor total das divisões
                    rankMultiplier: 1, // Não mais necessário da forma antiga
                    volumeDiscount,
                    priorityMultiplier,
                }
            };

            Simulator.updateOutput(finalPrice, rankDifference, inputs);
        },

        updateOutput(price, rankDifference, inputs) {
            document.getElementById('estimated-price').textContent = `R$ ${price.toFixed(2).replace('.', ',')}`;
            
            // Tempo estimado
            let timeEstimate = `1 Sessão`;
            if (inputs.service === 'elo_job' || inputs.service === 'duo_job') {
                timeEstimate = `${rankDifference > 0 ? rankDifference : 1} Divisão(ões)`;
            } else if (inputs.service === 'replay_analysis') {
                timeEstimate = `${inputs.quantity} Análise(s)`;
            }
            if (inputs.mode === 'duo') {
                timeEstimate += ' (+10% tempo p/ coord.)';
            }
            document.getElementById('estimated-time').textContent = timeEstimate;

            // Recomendação
            let recommendation = "Ótima escolha! Este plano é perfeito para você.";
            if (rankDifference >= 3) {
                recommendation = "Para grandes saltos de rank, a prioridade 'Rápido' garante foco total no seu pedido.";
            } else if (inputs.service === 'duo_job') {
                recommendation = "Dica: Adicione 'Voz com coach' para aprender enquanto joga com nosso booster.";
            }
            document.getElementById('recommendation').textContent = recommendation;

            // Atualiza o botão do WhatsApp
            const hireBtn = document.getElementById('hire-btn-whatsapp');
            if (price > 0) {
                const serviceName = MOCK_DATA.services[inputs.service].name;
                
                const message = `Olá! Tenho interesse em contratar o serviço da RLKBOOST.\n\n*Resumo do Pedido:*\n*Serviço:* ${serviceName}\n*De:* ${inputs.currentRank}\n*Para:* ${inputs.targetRank}\n*Prioridade:* ${inputs.priority === 'fast' ? 'Rápida' : 'Normal'}\n\n*Preço Estimado:* R$ ${price.toFixed(2).replace('.', ',')}`;
                
                hireBtn.href = `https://wa.me/5541996414608?text=${encodeURIComponent(message)}`;
                hireBtn.style.display = 'inline-block';
            } else {
                hireBtn.style.display = 'none';
            }
        }
    };

    // =================================================================================
    // CHECKOUT LOGIC
    // =================================================================================
    // O checkout agora é feito via WhatsApp, então o objeto Checkout foi removido.
    // A lógica de salvar pedidos e simular webhook foi mantida para o painel do coach,
    // mas não é mais acionada pelo fluxo do cliente.

    // =================================================================================
    // CAROUSEL LOGIC
    // =================================================================================

    // =================================================================================
    // APP START
    // =================================================================================

    UI.init();
    Simulator.calculatePrice(); // Initial calculation
});