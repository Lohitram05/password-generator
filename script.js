const lengthSlider = document.getElementById('length-slider');
const lengthVal = document.getElementById('length-val');
const upperCheck = document.getElementById('uppercase');
const lowerCheck = document.getElementById('lowercase');
const numCheck = document.getElementById('numbers');
const symCheck = document.getElementById('symbols');
const checkboxes = [upperCheck, lowerCheck, numCheck, symCheck];
const strengthText = document.getElementById('strength-text');
const bars = [
  document.getElementById('bar-1'),
  document.getElementById('bar-2'),
  document.getElementById('bar-3'),
  document.getElementById('bar-4'),
  document.getElementById('bar-5')
];
const generateBtn = document.getElementById('generate-btn');
const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const copyMsg = document.getElementById('copy-msg');

const pools = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
};

function getSecureRandomIndex(max) {
  const randomBuffer = new Uint32Array(1);
  const maxValid = Math.floor(4294967296 / max) * max;
  let randomVal;
  do {
    window.crypto.getRandomValues(randomBuffer);
    randomVal = randomBuffer[0];
  } while (randomVal >= maxValid);
  return randomVal % max;
}

function getSecureRandomChar(pool) {
  return pool[getSecureRandomIndex(pool.length)];
}

function updateSliderColor() {
  const val = lengthSlider.value;
  const min = lengthSlider.min;
  const max = lengthSlider.max;
  const percentage = ((val - min) / (max - min)) * 100;
  lengthSlider.style.background = `linear-gradient(to right, var(--primary) 0%, var(--primary) ${percentage}%, rgba(255, 255, 255, 0.1) ${percentage}%, rgba(255, 255, 255, 0.1) 100%)`;
}

function updateStrength() {
  const length = parseInt(lengthSlider.value);
  let types = 0;
  if (upperCheck.checked) types++;
  if (lowerCheck.checked) types++;
  if (numCheck.checked) types++;
  if (symCheck.checked) types++;

  let strength = 0;
  if (length < 8 || types === 0) {
    strength = 0;
  } else if (length < 12) {
    if (types === 1) strength = 0;
    else if (types === 2) strength = 1;
    else if (types === 3) strength = 2;
    else strength = 3;
  } else if (length < 16) {
    if (types === 1) strength = 1;
    else if (types === 2) strength = 2;
    else if (types === 3) strength = 3;
    else strength = 4;
  } else {
    if (types === 1) strength = 2;
    else if (types === 2) strength = 3;
    else strength = 4;
  }

  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];

  strengthText.textContent = labels[strength];

  bars.forEach((bar, index) => {
    if (index <= strength) {
      bar.style.background = colors[strength];
      bar.style.boxShadow = `0 0 8px ${colors[strength]}`;
    } else {
      bar.style.background = 'rgba(255, 255, 255, 0.1)';
      bar.style.boxShadow = 'none';
    }
  });
}

function generatePassword() {
  const length = parseInt(lengthSlider.value);
  let activePools = [];
  if (upperCheck.checked) activePools.push(pools.upper);
  if (lowerCheck.checked) activePools.push(pools.lower);
  if (numCheck.checked) activePools.push(pools.numbers);
  if (symCheck.checked) activePools.push(pools.symbols);

  if (activePools.length === 0) return;

  let passwordArr = [];

  // Ensure at least one character from each active pool
  activePools.forEach(pool => {
    passwordArr.push(getSecureRandomChar(pool));
  });

  // Fill the rest
  const combinedPool = activePools.join('');
  for (let i = passwordArr.length; i < length; i++) {
    passwordArr.push(getSecureRandomChar(combinedPool));
  }

  // Shuffle the array to avoid predictable patterns
  for (let i = passwordArr.length - 1; i > 0; i--) {
    const j = getSecureRandomIndex(i + 1);
    [passwordArr[i], passwordArr[j]] = [passwordArr[j], passwordArr[i]];
  }

  const generated = passwordArr.join('');
  passwordDisplay.textContent = generated;
  passwordDisplay.classList.remove('password-placeholder');

  copyMsg.classList.remove('show');
}

function handleCheckboxChange(changedCb) {
  const checkedCount = checkboxes.filter(c => c.checked).length;
  if (checkedCount === 0 && changedCb) {
    changedCb.checked = true; // Prevent unchecking the last selected option
    return;
  }

  // Disable the last checked checkbox so user knows they can't uncheck it
  const newCheckedCount = checkboxes.filter(c => c.checked).length;
  checkboxes.forEach(cb => {
    if (newCheckedCount === 1 && cb.checked) {
      cb.disabled = true;
    } else {
      cb.disabled = false;
    }
  });

  updateStrength();
  generatePassword();
}

function init() {
  updateSliderColor();
  updateStrength();
  generatePassword();

  lengthSlider.addEventListener('input', () => {
    lengthVal.textContent = lengthSlider.value;
    updateSliderColor();
    updateStrength();
    generatePassword();
  });

  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => handleCheckboxChange(cb));
  });

  // Initial disable check
  handleCheckboxChange(null);

  generateBtn.addEventListener('click', generatePassword);

  copyBtn.addEventListener('click', async () => {
    const password = passwordDisplay.textContent;
    if (password && !passwordDisplay.classList.contains('password-placeholder')) {
      try {
        await navigator.clipboard.writeText(password);
        copyMsg.classList.add('show');
        setTimeout(() => copyMsg.classList.remove('show'), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  });
}

// Initialize the app
init();

