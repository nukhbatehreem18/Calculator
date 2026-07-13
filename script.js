// ── script.js ──
(function() {
  'use strict';

  const display = document.getElementById('display');
  let currentInput = '0';
  let previousInput = '';
  let operator = null;
  let shouldResetDisplay = false;

  // update display
  function updateDisplay() {
    display.value = currentInput;
  }

  // handle number / dot / double-zero
  function inputNumber(value) {
    if (shouldResetDisplay) {
      currentInput = '0';
      shouldResetDisplay = false;
    }

    if (value === '.' && currentInput.includes('.')) return;

    if (value === '00') {
      if (currentInput === '0') return;
      currentInput += '00';
    } else {
      if (currentInput === '0' && value !== '.') {
        currentInput = value;
      } else {
        currentInput += value;
      }
    }
    updateDisplay();
  }

  // operator
  function handleOperator(op) {
    if (operator && !shouldResetDisplay) {
      calculate();
    }
    previousInput = currentInput;
    operator = op;
    shouldResetDisplay = true;
  }

  // calculate
  function calculate() {
    if (operator === null || previousInput === '') return;
    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(curr)) return;

    let result;
    switch (operator) {
      case '+': result = prev + curr; break;
      case '-': result = prev - curr; break;
      case '*': result = prev * curr; break;
      case '/': 
        if (curr === 0) {
          currentInput = 'Error';
          updateDisplay();
          resetState();
          return;
        }
        result = prev / curr; 
        break;
      default: return;
    }

    // avoid floating point noise
    result = parseFloat(result.toPrecision(12));
    currentInput = String(result);
    operator = null;
    previousInput = '';
    shouldResetDisplay = true;
    updateDisplay();
  }

  // reset state (after error or AC)
  function resetState() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetDisplay = false;
    updateDisplay();
  }

  // delete last character
  function deleteLast() {
    if (currentInput.length <= 1) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
  }

  // percent: divide by 100
  function percent() {
    const num = parseFloat(currentInput);
    if (isNaN(num)) return;
    const result = num / 100;
    currentInput = String(parseFloat(result.toPrecision(12)));
    updateDisplay();
  }

  // ── event listeners ──
  document.getElementById('calcApp').addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    const action = btn.dataset.action;
    const value = btn.textContent.trim();

    // avoid double-trigger on operator class
    if (btn.classList.contains('operator') && action === 'operator') {
      handleOperator(value);
      return;
    }

    switch (action) {
      case 'number':
        inputNumber(value);
        break;
      case 'equals':
        calculate();
        break;
      case 'clear':
        resetState();
        break;
      case 'delete':
        deleteLast();
        break;
      case 'percent':
        percent();
        break;
      default:
        // fallback if any button lacks data-action
        if (value === 'AC') resetState();
        else if (value === 'DEL') deleteLast();
        else if (value === '%') percent();
        else if (value === '=') calculate();
        else if (['+', '-', '*', '/'].includes(value)) handleOperator(value);
        else if (!isNaN(value) || value === '.' || value === '00') inputNumber(value);
        break;
    }
  });

  // keyboard support (optional)
  document.addEventListener('keydown', function(e) {
    const key = e.key;
    if (key >= '0' && key <= '9') {
      e.preventDefault();
      inputNumber(key);
    } else if (key === '.') {
      e.preventDefault();
      inputNumber('.');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
    } else if (key === 'Backspace') {
      e.preventDefault();
      deleteLast();
    } else if (key === 'Escape') {
      e.preventDefault();
      resetState();
    } else if (key === '%') {
      e.preventDefault();
      percent();
    } else if (['+', '-', '*', '/'].includes(key)) {
      e.preventDefault();
      handleOperator(key);
    }
  });

  // init
  updateDisplay();
})();