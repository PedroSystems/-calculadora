/**
 * CALCULADORA MODERNA - JavaScript Completo
 * Recursos: Operações básicas, porcentagem, raiz, potência, memória, histórico
 */

class Calculator {
    constructor() {
        // Estado
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.memory = 0;
        this.hasMemory = false;
        this.history = [];
        this.lastResult = null;
        this.isError = false;

        // Elementos DOM
        this.display = document.getElementById('result');
        this.expression = document.getElementById('expression');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.historyList = document.getElementById('historyList');

        // Inicializar
        this.loadState();
        this.updateDisplay();
        this.renderHistory();
        this.setupEventListeners();
        this.setupKeyboardSupport();
        this.updateMemoryIndicator();

        console.log('🧮 Calculadora Moderna iniciada!');
    }

    // ============================================
    // MÉTODOS PRINCIPAIS
    // ============================================

    inputDigit(digit) {
        if (this.isError) {
            this.clearAll();
        }

        if (this.shouldResetDisplay) {
            this.currentInput = digit;
            this.shouldResetDisplay = false;
        } else {
            if (this.currentInput === '0' && digit !== '.') {
                this.currentInput = digit;
            } else if (digit === '.' && this.currentInput.includes('.')) {
                return;
            } else {
                // Limitar tamanho para evitar overflow
                if (this.currentInput.replace('-', '').replace('.', '').length >= 15) {
                    return;
                }
                this.currentInput += digit;
            }
        }

        this.updateDisplay();
        this.saveState();
    }

    inputOperator(operator) {
        if (this.isError) {
            this.clearAll();
        }

        const current = parseFloat(this.currentInput);

        if (this.operation && !this.shouldResetDisplay) {
            this.calculate();
        }

        this.previousInput = this.currentInput;
        this.operation = operator;
        this.shouldResetDisplay = true;
        this.updateExpression();
        this.saveState();
    }

    calculate() {
        if (!this.operation || this.shouldResetDisplay) return;

        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);

        if (isNaN(prev) || isNaN(current)) {
            this.setError('Erro');
            return;
        }

        let result;
        const op = this.operation;

        try {
            switch (op) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '×':
                    result = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        this.setError('Divisão por zero');
                        return;
                    }
                    result = prev / current;
                    break;
                default:
                    return;
            }

            // Arredondar para evitar erros de ponto flutuante
            result = Math.round(result * 1000000000000) / 1000000000000;

            const expression = `${this.formatNumber(prev)} ${this.getOperatorSymbol(op)} ${this.formatNumber(current)} =`;
            this.addHistory(expression, result);

            this.currentInput = String(result);
            this.lastResult = result;
            this.operation = null;
            this.previousInput = '';
            this.shouldResetDisplay = true;
            this.isError = false;

            this.updateDisplay();
            this.updateExpression();
            this.renderHistory();
            this.saveState();

        } catch (e) {
            this.setError('Erro');
        }
    }

    calculatePercent() {
        if (this.isError) return;

        const current = parseFloat(this.currentInput);
        if (isNaN(current)) return;

        const result = current / 100;
        this.currentInput = String(result);
        this.updateDisplay();
        this.saveState();
    }

    calculateSqrt() {
        if (this.isError) return;

        const current = parseFloat(this.currentInput);
        if (isNaN(current)) return;

        if (current < 0) {
            this.setError('Raiz de negativo');
            return;
        }

        const result = Math.sqrt(current);
        const expression = `√(${this.formatNumber(current)}) =`;
        this.addHistory(expression, result);

        this.currentInput = String(Math.round(result * 1000000000000) / 1000000000000);
        this.shouldResetDisplay = true;
        this.isError = false;

        this.updateDisplay();
        this.renderHistory();
        this.saveState();
    }

    calculatePower() {
        if (this.isError) return;

        // Usar o número atual como base e pedir o expoente
        const base = parseFloat(this.currentInput);
        if (isNaN(base)) return;

        // Usar prompt para o expoente (alternativa: usar input duplo)
        const exponent = prompt('Digite o expoente:', '2');
        if (exponent === null) return;

        const exp = parseFloat(exponent);
        if (isNaN(exp)) {
            this.setError('Expoente inválido');
            return;
        }

        const result = Math.pow(base, exp);
        const expression = `${this.formatNumber(base)}^${this.formatNumber(exp)} =`;
        this.addHistory(expression, result);

        this.currentInput = String(Math.round(result * 1000000000000) / 1000000000000);
        this.shouldResetDisplay = true;
        this.isError = false;

        this.updateDisplay();
        this.renderHistory();
        this.saveState();
    }

    // ============================================
    // MEMÓRIA
    // ============================================

    memoryAdd() {
        const current = parseFloat(this.currentInput);
        if (isNaN(current)) return;

        this.memory += current;
        this.hasMemory = true;
        this.updateMemoryIndicator();
        this.saveState();
        this.showFeedback('Adicionado à memória');
    }

    memorySub() {
        const current = parseFloat(this.currentInput);
        if (isNaN(current)) return;

        this.memory -= current;
        this.hasMemory = true;
        this.updateMemoryIndicator();
        this.saveState();
        this.showFeedback('Subtraído da memória');
    }

    memoryRecall() {
        if (!this.hasMemory) {
            this.showFeedback('Memória vazia');
            return;
        }

        this.currentInput = String(this.memory);
        this.shouldResetDisplay = true;
        this.isError = false;
        this.updateDisplay();
        this.saveState();
        this.showFeedback('Memória recuperada');
    }

    // ============================================
    // FUNÇÕES DE DISPLAY
    // ============================================

    updateDisplay() {
        if (this.isError) {
            this.display.textContent = 'Erro';
            this.display.className = 'result error';
            return;
        }

        this.display.className = 'result';
        const num = parseFloat(this.currentInput);
        if (!isNaN(num) && this.currentInput.includes('.')) {
            // Mostrar com formatação, mas preservar decimais
            this.display.textContent = this.formatNumber(num);
        } else {
            this.display.textContent = this.currentInput;
        }
    }

    updateExpression() {
        if (this.operation && this.previousInput) {
            const prev = parseFloat(this.previousInput);
            this.expression.textContent = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operation)}`;
        } else if (this.lastResult !== null && this.operation) {
            this.expression.textContent = `${this.formatNumber(this.lastResult)} ${this.getOperatorSymbol(this.operation)}`;
        } else {
            this.expression.textContent = '';
        }
    }

    formatNumber(num) {
        if (isNaN(num)) return '0';
        // Limitar número de casas decimais
        if (Number.isInteger(num)) {
            return String(num);
        }
        return String(Math.round(num * 1000000000000) / 1000000000000);
    }

    getOperatorSymbol(op) {
        const symbols = {
            '+': '+',
            '-': '−',
            '×': '×',
            '÷': '÷'
        };
        return symbols[op] || op;
    }

    // ============================================
    // HISTÓRICO
    // ============================================

    addHistory(expression, result) {
        this.history.unshift({
            expression: expression,
            result: result,
            timestamp: new Date().toISOString()
        });

        // Manter apenas 100 itens
        if (this.history.length > 100) {
            this.history.pop();
        }

        // Salvar no localStorage
        this.saveState();
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = `
                <div class="history-empty">
                    <i class="fas fa-history"></i>
                    <p>Nenhum cálculo realizado</p>
                </div>
            `;
            return;
        }

        this.historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item" data-index="${index}">
                <div>
                    <div class="history-expr">${this.escapeHtml(item.expression)}</div>
                    <div class="history-result">= ${this.formatNumber(item.result)}</div>
                </div>
                <button class="history-copy" onclick="calculator.copyHistoryResult(${index})" title="Copiar resultado">
                    <i class="fas fa-copy"></i>
                </button>
            </div>
        `).join('');

        // Adicionar evento para clicar no item e usar o resultado
        this.historyList.querySelectorAll('.history-item').forEach(el => {
            el.addEventListener('click', function(e) {
                if (e.target.closest('.history-copy')) return;
                const index = parseInt(this.dataset.index);
                calculator.useHistoryResult(index);
            });
        });
    }

    useHistoryResult(index) {
        if (this.history[index]) {
            this.currentInput = String(this.history[index].result);
            this.shouldResetDisplay = true;
            this.isError = false;
            this.updateDisplay();
            this.saveState();
        }
    }

    copyHistoryResult(index) {
        if (this.history[index]) {
            const result = this.formatNumber(this.history[index].result);
            navigator.clipboard.writeText(result).then(() => {
                this.showFeedback('✅ Resultado copiado!');
            }).catch(() => {
                // Fallback
                const textarea = document.createElement('textarea');
                textarea.value = result;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                this.showFeedback('✅ Resultado copiado!');
            });
        }
    }

    clearHistory() {
        this.history = [];
        this.renderHistory();
        this.saveState();
        this.showFeedback('Histórico limpo');
    }

    // ============================================
    // UTILITÁRIOS
    // ============================================

    clearAll() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.isError = false;
        this.lastResult = null;
        this.updateDisplay();
        this.updateExpression();
        this.saveState();
    }

    backspace() {
        if (this.isError) {
            this.clearAll();
            return;
        }

        if (this.shouldResetDisplay) {
            this.clearAll();
            return;
        }

        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }

        this.updateDisplay();
        this.saveState();
    }

    setError(message) {
        this.isError = true;
        this.display.textContent = message || 'Erro';
        this.display.className = 'result error';
        this.expression.textContent = '';
        this.saveState();
    }

    updateMemoryIndicator() {
        if (this.hasMemory) {
            this.memoryIndicator.classList.add('active');
        } else {
            this.memoryIndicator.classList.remove('active');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showFeedback(message) {
        // Remover feedback anterior
        const old = document.querySelector('.copy-feedback');
        if (old) old.remove();

        const feedback = document.createElement('div');
        feedback.className = 'copy-feedback';
        feedback.textContent = message;
        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.style.opacity = '0';
            feedback.style.transform = 'translateX(-50%) translateY(-20px)';
            setTimeout(() => feedback.remove(), 300);
        }, 1500);
    }

    // ============================================
    // PERSISTÊNCIA (LocalStorage)
    // ============================================

    saveState() {
        try {
            const state = {
                currentInput: this.currentInput,
                previousInput: this.previousInput,
                operation: this.operation,
                memory: this.memory,
                hasMemory: this.hasMemory,
                history: this.history,
                lastResult: this.lastResult
            };
            localStorage.setItem('calculatorState', JSON.stringify(state));
        } catch (e) {
            console.warn('Erro ao salvar estado:', e);
        }
    }

    loadState() {
        try {
            const saved = localStorage.getItem('calculatorState');
            if (saved) {
                const state = JSON.parse(saved);
                this.currentInput = state.currentInput || '0';
                this.previousInput = state.previousInput || '';
                this.operation = state.operation || null;
                this.memory = state.memory || 0;
                this.hasMemory = state.hasMemory || false;
                this.history = state.history || [];
                this.lastResult = state.lastResult || null;
                return true;
            }
        } catch (e) {
            console.warn('Erro ao carregar estado:', e);
        }
        return false;
    }

    // ============================================
    // EVENTOS
    // ============================================

    setupEventListeners() {
        // Botões numéricos
        document.querySelectorAll('.btn-number').forEach(btn => {
            btn.addEventListener('click', () => {
                this.inputDigit(btn.dataset.value);
            });
        });

        // Operadores
        document.querySelectorAll('.btn-operator').forEach(btn => {
            btn.addEventListener('click', () => {
                this.inputOperator(btn.dataset.value);
            });
        });

        // Igual
        document.querySelector('.btn-equals').addEventListener('click', () => {
            if (this.operation) {
                this.calculate();
            } else if (this.currentInput) {
                // Repetir último cálculo se houver resultado anterior
                if (this.lastResult !== null) {
                    this.currentInput = String(this.lastResult);
                    this.updateDisplay();
                }
            }
        });

        // Funções
        document.querySelector('[data-value="clear"]').addEventListener('click', () => {
            this.clearAll();
        });

        document.querySelector('[data-value="backspace"]').addEventListener('click', () => {
            this.backspace();
        });

        document.querySelector('[data-value="percent"]').addEventListener('click', () => {
            this.calculatePercent();
        });

        document.querySelector('[data-value="sqrt"]').addEventListener('click', () => {
            this.calculateSqrt();
        });

        document.querySelector('[data-value="pow"]').addEventListener('click', () => {
            this.calculatePower();
        });

        // Memória
        document.querySelector('[data-value="memory-add"]').addEventListener('click', () => {
            this.memoryAdd();
        });

        document.querySelector('[data-value="memory-sub"]').addEventListener('click', () => {
            this.memorySub();
        });

        document.querySelector('[data-value="memory-recall"]').addEventListener('click', () => {
            this.memoryRecall();
        });

        // Histórico
        document.getElementById('clearHistory').addEventListener('click', () => {
            this.clearHistory();
        });

        document.getElementById('clearHistoryBtn').addEventListener('click', () => {
            this.clearHistory();
        });

        // Tema
        document.getElementById('toggleTheme').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Tecla Enter no display
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (this.operation) {
                    this.calculate();
                }
            }
        });
    }

    // ============================================
    // SUPORTE AO TECLADO
    // ============================================

    setupKeyboardSupport() {
        document.addEventListener('keydown', (e) => {
            const key = e.key;

            // Números e ponto
            if (/^[0-9.]$/.test(key)) {
                e.preventDefault();
                this.inputDigit(key);
                return;
            }

            // Operadores
            if (['+', '-'].includes(key)) {
                e.preventDefault();
                this.inputOperator(key);
                return;
            }

            if (key === '*') {
                e.preventDefault();
                this.inputOperator('×');
                return;
            }

            if (key === '/') {
                e.preventDefault();
                this.inputOperator('÷');
                return;
            }

            // Enter = calcular
            if (key === 'Enter' || key === '=') {
                e.preventDefault();
                if (this.operation) {
                    this.calculate();
                }
                return;
            }

            // Backspace
            if (key === 'Backspace') {
                e.preventDefault();
                this.backspace();
                return;
            }

            // Escape = limpar
            if (key === 'Escape') {
                e.preventDefault();
                this.clearAll();
                return;
            }

            // Percentual
            if (key === '%') {
                e.preventDefault();
                this.calculatePercent();
                return;
            }

            // Memória (m, M)
            if (key === 'm' || key === 'M') {
                e.preventDefault();
                this.memoryRecall();
                return;
            }
        });
    }

    // ============================================
    // TEMA
    // ============================================

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);

        const icon = document.querySelector('#toggleTheme i');
        if (newTheme === 'light') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }

        localStorage.setItem('calculatorTheme', newTheme);
        this.showFeedback(`Tema ${newTheme === 'light' ? 'claro' : 'escuro'}`);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('calculatorTheme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);

        const icon = document.querySelector('#toggleTheme i');
        if (savedTheme === 'light') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    }
}

// ============================================
// INICIALIZAÇÃO
// ============================================
let calculator;

document.addEventListener('DOMContentLoaded', () => {
    calculator = new Calculator();
    calculator.loadTheme();

    // Adicionar suporte para copiar resultado principal
    document.querySelector('.result').addEventListener('dblclick', function() {
        const text = this.textContent;
        if (text && text !== '0' && !this.classList.contains('error')) {
            navigator.clipboard.writeText(text).then(() => {
                calculator.showFeedback('✅ Resultado copiado!');
            }).catch(() => {
                // Fallback
                const range = document.createRange();
                range.selectNode(this);
                window.getSelection().removeAllRanges();
                window.getSelection().addRange(range);
                document.execCommand('copy');
                window.getSelection().removeAllRanges();
                calculator.showFeedback('✅ Resultado copiado!');
            });
        }
    });

    console.log('✅ Calculadora pronta para uso!');
});