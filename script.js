let selectedTone = 'professional';
let currentSubject = '';
let currentBody = '';
let isLoading = false;

// ── Required fields for validation ──────────
const REQUIRED_FIELDS = [
    { id: 'yourName',    label: 'Your name' },
    { id: 'yourRole',    label: 'Role' },
    { id: 'yourSkills',  label: 'Skills' },
    { id: 'companyName', label: 'Company name' },
    { id: 'whyCompany',  label: 'Why this company' }
];

// ── Event Listeners ─────────────────────────

// Tone selector
document.querySelectorAll('.tone-pill').forEach(pill => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.tone-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        selectedTone = pill.dataset.tone;
    });
});

// Clear field error on input
REQUIRED_FIELDS.forEach(({ id }) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
        el.closest('.form-group').classList.remove('error');
    });
});

// Generate button
document.getElementById('generateBtn').addEventListener('click', generateEmail);

// Variation buttons
document.querySelectorAll('.variation-btn').forEach(btn => {
    btn.addEventListener('click', () => generateVariation(btn.dataset.variation));
});

// Copy button
document.getElementById('copyBtn').addEventListener('click', copyEmail);

// Mailto button
document.getElementById('mailtoBtn').addEventListener('click', openMailApp);


// ── Core Functions ──────────────────────────

async function generateEmail() {
    if (isLoading) return;

    // Validate all required fields
    let hasErrors = false;
    REQUIRED_FIELDS.forEach(({ id }) => {
        const el = document.getElementById(id);
        const group = el.closest('.form-group');
        if (!el.value.trim()) {
            group.classList.add('error');
            hasErrors = true;
        } else {
            group.classList.remove('error');
        }
    });

    if (hasErrors) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    // Collect form data
    const data = {
        name: document.getElementById('yourName').value.trim(),
        role: document.getElementById('yourRole').value.trim(),
        skills: document.getElementById('yourSkills').value.trim(),
        companyName: document.getElementById('companyName').value.trim(),
        hiringManager: document.getElementById('hiringManager').value.trim() || 'Hiring Manager',
        whyCompany: document.getElementById('whyCompany').value.trim(),
        tone: selectedTone
    };

    const prompt = buildEmailPrompt(data);
    await sendRequest(prompt);
}

async function generateVariation(variationType) {
    if (isLoading) return;

    const prompt = buildVariationPrompt(currentSubject, currentBody, variationType);
    await sendRequest(prompt);
}

async function sendRequest(prompt) {
    setLoading(true);

    try {
        const emailData = await callAI(prompt);

        currentSubject = emailData.subject;
        currentBody = emailData.body;
        displayEmail(currentSubject, currentBody);

    } catch (error) {
        console.error('Error:', error);

        if (error.message.startsWith('CONFIG:')) {
            showToast(error.message.replace('CONFIG: ', ''), 'error');
        } else if (error.message === 'RATE_LIMIT') {
            showToast('Rate limit reached. Please wait a moment and try again.', 'error');
        } else if (error.message === 'AUTH_ERROR') {
            showToast('Invalid API key. Check your key', 'error');
        } else {
            showToast('Something went wrong. Please try again.', 'error');
        }
    } finally {
        setLoading(false);
    }
}


// ── UI Helpers ──────────────────────────────

function displayEmail(subject, body) {
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('emailOutput').classList.add('show');
    document.getElementById('emailSubject').textContent = subject;
    document.getElementById('variationButtons').classList.add('show');

    // Render the email body as formatted HTML
    const bodyEl = document.getElementById('emailBody');
    bodyEl.innerHTML = formatEmailBody(body);
}

function formatEmailBody(body) {
    // Split by newlines, wrap paragraphs, preserve structure
    const lines = body.split('\n');
    let html = '';
    let currentParagraph = [];

    for (const line of lines) {
        if (line.trim() === '') {
            if (currentParagraph.length) {
                html += `<p>${currentParagraph.join('<br>')}</p>`;
                currentParagraph = [];
            }
        } else {
            currentParagraph.push(escapeHTML(line));
        }
    }
    if (currentParagraph.length) {
        html += `<p>${currentParagraph.join('<br>')}</p>`;
    }

    return html || `<p>${escapeHTML(body)}</p>`;
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function setLoading(loading) {
    isLoading = loading;
    const btn = document.getElementById('generateBtn');
    btn.disabled = loading;
    btn.classList.toggle('loading', loading);
}

function copyEmail() {
    const text = `Subject: ${currentSubject}\n\n${currentBody}`;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Email copied to clipboard!', 'success');
    });
}

function openMailApp() {
    const subject = encodeURIComponent(currentSubject);
    const body = encodeURIComponent(currentBody);
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`, '_blank');
}


// ── Toast Notification ──────────────────────

let toastTimeout;

function showToast(message, type = 'error') {
    const toast = document.getElementById('toast');
    const icon = toast.querySelector('.toast-icon');
    const text = toast.querySelector('.toast-text');

    toast.className = `toast ${type} show`;
    text.textContent = message;

    // Set icon based on type
    if (type === 'success') {
        icon.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 9L7.5 12.5L14 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    } else {
        icon.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M9 6V10M9 12H9.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    }

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}
