/* ===== Age Calculator ===== */

const form = document.getElementById('ageForm');
const dayInput = document.getElementById('day');
const monthInput = document.getElementById('month');
const yearInput = document.getElementById('year');
const resetBtn = document.getElementById('resetBtn');

const yearsOut = document.getElementById('years');
const monthsOut = document.getElementById('months');
const daysOut = document.getElementById('days');

const statsBox = document.getElementById('stats');
const totalMonthsOut = document.getElementById('totalMonths');
const totalWeeksOut = document.getElementById('totalWeeks');
const totalDaysOut = document.getElementById('totalDays');
const totalHoursOut = document.getElementById('totalHours');
const birthdayOut = document.getElementById('birthday');

const inputs = [dayInput, monthInput, yearInput];

// Footer year
document.getElementById('yearNow').textContent = new Date().getFullYear();

/* ---- Input behaviour: digits only, auto-advance, clear errors ---- */
inputs.forEach((el, i) => {
  el.addEventListener('input', () => {
    el.value = el.value.replace(/\D/g, '');
    clearError(el);
    el.closest('.field').classList.remove('valid');

    // auto-advance to next field once this one is full
    if (el.value.length === el.maxLength && i < inputs.length - 1) {
      inputs[i + 1].focus();
    }
  });

  // Backspace on empty field jumps to previous field
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && el.value === '' && i > 0) {
      inputs[i - 1].focus();
    }
  });
});

/* ---- Error helpers ---- */
function setError(el, message) {
  const field = el.closest('.field');
  field.classList.add('invalid');
  field.classList.remove('valid');
  field.querySelector('.error').textContent = message;
}

function clearError(el) {
  const field = el.closest('.field');
  field.classList.remove('invalid');
  field.querySelector('.error').textContent = '';
}

function clearAllErrors() {
  inputs.forEach(clearError);
}

function markValid() {
  inputs.forEach((el) => el.closest('.field').classList.add('valid'));
}

// Days in a given month (month 1-12), leap-year aware
function daysInMonth(month, year) {
  return new Date(year, month, 0).getDate();
}

/* ---- Validation ---- */
function validate() {
  clearAllErrors();
  let valid = true;

  const dRaw = dayInput.value.trim();
  const mRaw = monthInput.value.trim();
  const yRaw = yearInput.value.trim();

  // 1) Empty fields
  if (dRaw === '') { setError(dayInput, 'This field is required'); valid = false; }
  if (mRaw === '') { setError(monthInput, 'This field is required'); valid = false; }
  if (yRaw === '') { setError(yearInput, 'This field is required'); valid = false; }
  if (!valid) return null;

  const day = Number(dRaw);
  const month = Number(mRaw);
  const year = Number(yRaw);

  // 2) Month & year ranges
  if (month < 1 || month > 12) {
    setError(monthInput, 'Must be between 1 and 12');
    valid = false;
  }

  const currentYear = new Date().getFullYear();
  if (year < 1900) {
    setError(yearInput, 'Year must be 1900 or later');
    valid = false;
  } else if (year > currentYear) {
    setError(yearInput, 'Year cannot be in the future');
    valid = false;
  }

  // 3) Day range
  if (day < 1 || day > 31) {
    setError(dayInput, 'Must be between 1 and 31');
    valid = false;
  }

  if (!valid) return null;

  // 4) Does the date actually exist? (e.g. Apr 31 or Feb 29 in a non-leap year)
  const maxDay = daysInMonth(month, year);
  if (day > maxDay) {
    setError(dayInput, `That month has only ${maxDay} days`);
    return null;
  }

  // 5) Date must not be in the future
  const birth = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (birth > today) {
    setError(dayInput, 'Date is in the future');
    return null;
  }

  markValid();
  return { day, month, year, birth, today };
}

/* ---- Age difference: years / months / days ---- */
function calculateAge({ day, month, year }) {
  const now = new Date();
  const cYear = now.getFullYear();
  const cMonth = now.getMonth() + 1; // 1-12
  const cDay = now.getDate();

  let years = cYear - year;
  let months = cMonth - month;
  let days = cDay - day;

  if (days < 0) {
    months -= 1;
    const prevMonth = cMonth - 1 === 0 ? 12 : cMonth - 1;
    const prevMonthYear = cMonth - 1 === 0 ? cYear - 1 : cYear;
    days += daysInMonth(prevMonth, prevMonthYear);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

/* ---- Next birthday ---- */
function nextBirthday({ day, month }) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const year = now.getFullYear();

  let next = new Date(year, month - 1, day);
  // handle Feb 29 birthdays falling on non-leap years -> use Mar 1
  if (next.getMonth() !== month - 1) next = new Date(year, month, 1);
  if (next < now) {
    next = new Date(year + 1, month - 1, day);
    if (next.getMonth() !== month - 1) next = new Date(year + 1, month, 1);
  }

  const diffDays = Math.round((next - now) / 86400000);
  const weekday = next.toLocaleDateString('en-US', { weekday: 'long' });
  return { diffDays, weekday };
}

/* ---- Count-up animation ---- */
const prefersReducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCount(el, target, duration = 700) {
  const final = target.toLocaleString('en-US');
  // Set the final value up front so it's always correct,
  // even if requestAnimationFrame is throttled (e.g. background tab).
  el.textContent = final;
  if (prefersReducedMotion) return;

  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = Math.floor(target * eased).toLocaleString('en-US');
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = final;
  }
  requestAnimationFrame(frame);
}

/* ---- Render ---- */
function render(data) {
  const { years, months, days } = calculateAge(data);

  animateCount(yearsOut, years);
  animateCount(monthsOut, months);
  animateCount(daysOut, days);

  // totals
  const totalDays = Math.floor((data.today - data.birth) / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;

  statsBox.hidden = false;
  statsBox.classList.add('reveal');
  animateCount(totalMonthsOut, totalMonths);
  animateCount(totalWeeksOut, totalWeeks);
  animateCount(totalDaysOut, totalDays);
  animateCount(totalHoursOut, totalHours);

  // next birthday
  const { diffDays, weekday } = nextBirthday(data);
  birthdayOut.hidden = false;
  birthdayOut.classList.add('reveal');
  if (diffDays === 0) {
    birthdayOut.innerHTML = '🎂 <strong>Happy birthday!</strong> Today is the day. 🎉';
  } else {
    birthdayOut.innerHTML =
      `🎂 Your next birthday is in <strong>${diffDays}</strong> ${diffDays === 1 ? 'day' : 'days'} — on a <strong>${weekday}</strong>.`;
  }
}

function resetResult() {
  yearsOut.textContent = '--';
  monthsOut.textContent = '--';
  daysOut.textContent = '--';
  totalMonthsOut.textContent = '0';
  totalWeeksOut.textContent = '0';
  totalDaysOut.textContent = '0';
  totalHoursOut.textContent = '0';
  birthdayOut.textContent = '';
  statsBox.hidden = true;
  birthdayOut.hidden = true;
}

/* ---- Events ---- */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = validate();
  if (!data) {
    resetResult();
    return;
  }
  render(data);
});

resetBtn.addEventListener('click', () => {
  form.reset();
  clearAllErrors();
  inputs.forEach((el) => el.closest('.field').classList.remove('valid'));
  resetResult();
  dayInput.focus();
});
