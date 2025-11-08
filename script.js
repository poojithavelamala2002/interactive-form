// script.js
// DOM refs
const form = document.getElementById('signupForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const submitBtn = document.getElementById('submitBtn');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');
const passwordError = document.getElementById('passwordError');
const confirmError = document.getElementById('confirmError');

const strengthBar = document.getElementById('strengthLevel');
const strengthText = document.getElementById('passwordStrengthText');

const successMessage = document.getElementById('successMessage');
const successText = document.getElementById('successText');
const addAnotherBtn = document.getElementById('addAnother');

// simple helpers
const setError = (elError, inputEl, msg) => {
  elError.textContent = msg;
  inputEl.setAttribute('aria-invalid', 'true');
};
const clearError = (elError, inputEl) => {
  elError.textContent = '';
  inputEl.removeAttribute('aria-invalid');
};
const sanitize = s => s.replace(/</g,'&lt;').replace(/>/g,'&gt;');

// validation rules
function validateName() {
  const v = nameInput.value.trim();
  if (!v) { setError(nameError, nameInput, 'Name is required.'); return false; }
  if (v.length < 3) { setError(nameError, nameInput, 'Name must be at least 3 characters.'); return false; }
  clearError(nameError, nameInput); return true;
}

function validateEmail() {
  const v = emailInput.value.trim();
  if (!v) { setError(emailError, emailInput, 'Email is required.'); return false; }
  // practical email regex
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(v)) { setError(emailError, emailInput, 'Enter a valid email address.'); return false; }
  clearError(emailError, emailInput); return true;
}

function validatePhone() {
  const v = phoneInput.value.trim();
  if (!v) { setError(phoneError, phoneInput, 'Phone is required.'); return false; }
  // allow only digits, 10 digits typical for India — adjust if needed
  const digits = v.replace(/\D/g,'');
  if (digits.length !== 10) { setError(phoneError, phoneInput, 'Phone must be 10 digits.'); return false; }
  clearError(phoneError, phoneInput); return true;
}

/** Password strength scoring (0-4) */
function passwordScore(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function updatePasswordStrength() {
  const pw = passwordInput.value;
  const score = passwordScore(pw);
  const percent = (score / 4) * 100;
  strengthBar.style.width = percent + '%';
  let text = 'Weak';
  if (score >= 4) text = 'Very strong';
  else if (score === 3) text = 'Strong';
  else if (score === 2) text = 'Medium';
  else text = 'Weak';
  strengthText.textContent = 'Strength: ' + text;
}

function validatePassword() {
  const pw = passwordInput.value;
  if (!pw) { setError(passwordError, passwordInput, 'Password is required.'); updatePasswordStrength(); return false; }
  if (pw.length < 6) { setError(passwordError, passwordInput, 'Password must be at least 6 characters.'); updatePasswordStrength(); return false; }
  // optional: require number and letter
  if (!(/[0-9]/.test(pw) && /[A-Za-z]/.test(pw))) {
    setError(passwordError, passwordInput, 'Include both letters and numbers for stronger password.');
    updatePasswordStrength(); return false;
  }
  clearError(passwordError, passwordInput);
  updatePasswordStrength();
  return true;
}

function validateConfirm() {
  const a = passwordInput.value;
  const b = confirmInput.value;
  if (!b) { setError(confirmError, confirmInput, 'Please confirm your password.'); return false; }
  if (a !== b) { setError(confirmError, confirmInput, 'Passwords do not match.'); return false; }
  clearError(confirmError, confirmInput); return true;
}

// debounce helper
function debounce(fn, ms = 300) {
  let t;
  return function(...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), ms);
  };
}

// attach events
nameInput.addEventListener('input', debounce(validateName, 200));
nameInput.addEventListener('blur', validateName);

emailInput.addEventListener('input', debounce(validateEmail, 300));
emailInput.addEventListener('blur', validateEmail);

phoneInput.addEventListener('input', debounce(validatePhone, 300));
phoneInput.addEventListener('blur', validatePhone);

passwordInput.addEventListener('input', () => {
  updatePasswordStrength();
  debounce(validatePassword, 200)();
});
passwordInput.addEventListener('blur', validatePassword);

confirmInput.addEventListener('input', debounce(validateConfirm, 200));
confirmInput.addEventListener('blur', validateConfirm);

// show hint on focus (light UX improvement)
const hints = document.querySelectorAll('.hint');
[ nameInput, emailInput, phoneInput, passwordInput, confirmInput ].forEach(inp => {
  inp.addEventListener('focus', () => {
    const help = document.getElementById(inp.id + 'Help');
    if (help) help.style.opacity = '1';
  });
  inp.addEventListener('blur', () => {
    const help = document.getElementById(inp.id + 'Help');
    if (help) help.style.opacity = '0.9';
  });
});

// on submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const okName = validateName();
  const okEmail = validateEmail();
  const okPhone = validatePhone();
  const okPassword = validatePassword();
  const okConfirm = validateConfirm();

  if (okName && okEmail && okPhone && okPassword && okConfirm) {
    // all valid — show success and "submit" (here we just display)
    form.hidden = true;
    successMessage.hidden = false;

    const prettyName = sanitize(nameInput.value.trim());
    const prettyEmail = sanitize(emailInput.value.trim());
    const prettyPhone = sanitize(phoneInput.value.trim());

    successText.innerHTML = `Account created for <strong>${prettyName}</strong> with email <strong>${prettyEmail}</strong> and phone <strong>${prettyPhone}</strong>. (This is a demo — no data was sent.)`;
  } else {
    // optionally focus on first invalid field
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  }
});

// add another
addAnotherBtn.addEventListener('click', () => {
  form.reset();
  form.hidden = false;
  successMessage.hidden = true;
  // clear errors/strength
  [nameError, emailError, phoneError, passwordError, confirmError].forEach(e=> e.textContent = '');
  strengthBar.style.width = '0%';
  strengthText.textContent = 'Strength: —';
  nameInput.focus();
});

