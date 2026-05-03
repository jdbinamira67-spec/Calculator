/**
 * CALCULATEE - Client-Side Application
 * Manages appliance list with duty cycles, Basic/Advanced mode,
 * calls Flask API, and updates dashboard with range-based estimates.
 */

// ===== Preset Database =====
const PRESETS = {
    'ac_window_1hp':    { name: 'Air Conditioner (Window 1HP)', watts: 900,  dutyCycle: 0.50, pf: 0.85 },
    'ac_split_1_5hp':   { name: 'Air Conditioner (Split 1.5HP)', watts: 1350, dutyCycle: 0.50, pf: 0.85 },
    'ac_split_2hp':     { name: 'Air Conditioner (Split 2HP)', watts: 1800, dutyCycle: 0.50, pf: 0.85 },
    'fan_stand':        { name: 'Electric Fan (Stand)', watts: 75,   dutyCycle: 1.00, pf: 0.85 },
    'fan_ceiling':      { name: 'Electric Fan (Ceiling)', watts: 80,   dutyCycle: 1.00, pf: 0.85 },
    'air_cooler':       { name: 'Air Cooler', watts: 65,   dutyCycle: 0.80, pf: 0.90 },
    'ref_small':        { name: 'Refrigerator (Small)', watts: 100,  dutyCycle: 0.40, pf: 0.85 },
    'ref_large':        { name: 'Refrigerator (Large)', watts: 200,  dutyCycle: 0.40, pf: 0.85 },
    'rice_cooker':      { name: 'Rice Cooker', watts: 400,  dutyCycle: 0.50, pf: 1.00 },
    'microwave':        { name: 'Microwave Oven', watts: 1000, dutyCycle: 1.00, pf: 0.95 },
    'electric_stove':   { name: 'Electric Stove', watts: 1500, dutyCycle: 1.00, pf: 1.00 },
    'electric_kettle':  { name: 'Electric Kettle', watts: 1500, dutyCycle: 1.00, pf: 1.00 },
    'oven_toaster':     { name: 'Oven / Toaster', watts: 1200, dutyCycle: 1.00, pf: 1.00 },
    'coffee_maker':     { name: 'Coffee Maker', watts: 800,  dutyCycle: 1.00, pf: 1.00 },
    'blender':          { name: 'Blender', watts: 300,  dutyCycle: 1.00, pf: 0.90 },
    'dishwasher':       { name: 'Dishwasher', watts: 1800, dutyCycle: 0.70, pf: 0.90 },
    'chest_freezer':    { name: 'Chest Freezer', watts: 200,  dutyCycle: 0.40, pf: 0.85 },
    'washing_machine':  { name: 'Washing Machine', watts: 500,  dutyCycle: 0.70, pf: 0.85 },
    'clothes_dryer':    { name: 'Clothes Dryer', watts: 2500, dutyCycle: 1.00, pf: 1.00 },
    'flat_iron':        { name: 'Flat Iron', watts: 1000, dutyCycle: 0.50, pf: 1.00 },
    'tv_32':            { name: 'LED TV (32")', watts: 50,   dutyCycle: 1.00, pf: 0.90 },
    'tv_55':            { name: 'LED TV (55")', watts: 100,  dutyCycle: 1.00, pf: 0.90 },
    'sound_system':     { name: 'Sound System', watts: 150,  dutyCycle: 0.70, pf: 0.90 },
    'gaming_console':   { name: 'Gaming Console', watts: 200,  dutyCycle: 0.80, pf: 0.95 },
    'desktop':          { name: 'Desktop Computer', watts: 300,  dutyCycle: 0.50, pf: 0.95 },
    'laptop':           { name: 'Laptop', watts: 65,   dutyCycle: 0.70, pf: 1.00 },
    'monitor':          { name: 'Monitor', watts: 40,   dutyCycle: 1.00, pf: 0.95 },
    'wifi_router':      { name: 'WiFi Router', watts: 10,   dutyCycle: 1.00, pf: 0.95 },
    'led_bulb':         { name: 'LED Bulb', watts: 10,   dutyCycle: 1.00, pf: 0.95 },
    'fluorescent':      { name: 'Fluorescent Lamp', watts: 36,   dutyCycle: 1.00, pf: 0.90 },
    'incandescent':     { name: 'Incandescent Bulb', watts: 60,   dutyCycle: 1.00, pf: 1.00 },
    'hair_dryer':       { name: 'Hair Dryer', watts: 1200, dutyCycle: 1.00, pf: 1.00 },
    'water_heater':     { name: 'Water Heater', watts: 1500, dutyCycle: 0.30, pf: 1.00 },
    'water_pump':       { name: 'Water Pump', watts: 750,  dutyCycle: 0.40, pf: 0.85 },
    'phone_charger':    { name: 'Phone Charger', watts: 10,   dutyCycle: 1.00, pf: 0.95 },
};

// ===== State =====
var appliances = [];
var idCounter = 0;
var currentPresetPf = null;

// ===== DOM Elements =====
var els = {
    presetSelect: document.getElementById('preset-select'),
    name: document.getElementById('appliance-name'),
    watts: document.getElementById('appliance-watts'),
    hours: document.getElementById('appliance-hours'),
    dutyCycle: document.getElementById('duty-cycle'),
    dutyCycleValue: document.getElementById('duty-cycle-value'),
    btnAdd: document.getElementById('btn-add'),
    list: document.getElementById('appliance-list'),
    deviceCount: document.getElementById('device-count'),
    btnToggle: document.getElementById('btn-toggle-list'),
    circuitRating: document.getElementById('circuit-rating'),
    globalPf: document.getElementById('global-pf'),
    utilityRate: document.getElementById('utility-rate'),
    meterFill: document.getElementById('meter-fill'),
    meterPercent: document.getElementById('meter-percent'),
    meterMax: document.getElementById('meter-max'),
    loadMeter: document.getElementById('load-meter'),
    statusCard: document.getElementById('status-card'),
    statusIcon: document.getElementById('status-icon'),
    statusTitle: document.getElementById('status-title'),
    statusMessage: document.getElementById('status-message'),
    powerValue: document.getElementById('stat-power-value'),
    powerSub: document.getElementById('stat-power-sub'),
    currentValue: document.getElementById('stat-current-value'),
    currentSub: document.getElementById('stat-current-sub'),
    kwhValue: document.getElementById('stat-kwh-value'),
    kwhSub: document.getElementById('stat-kwh-sub'),
    billValue: document.getElementById('stat-bill-value'),
    billSub: document.getElementById('stat-bill-sub'),
};

// ===== Status Icons =====
var statusIcons = {
    idle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    SAFE: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    WARNING: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    OVERLOADED: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
};


// ===== Duty Cycle Slider =====
function updateDutyCycleLabel() {
    var val = parseFloat(els.dutyCycle.value);
    els.dutyCycleValue.textContent = Math.round(val * 100) + '%';
}

// ===== Preset Selection =====
function handlePresetSelect() {
    var key = els.presetSelect.value;
    if (!key || !PRESETS[key]) return;
    var p = PRESETS[key];
    els.name.value = p.name;
    els.watts.value = p.watts;
    els.dutyCycle.value = p.dutyCycle;
    updateDutyCycleLabel();
    currentPresetPf = p.pf;
    els.hours.focus();
}

// ===== Add Appliance =====
function addAppliance() {
    var name = els.name.value.trim();
    var watts = parseFloat(els.watts.value);
    var hours = parseFloat(els.hours.value);
    var dutyCycle = parseFloat(els.dutyCycle.value) || 1.0;
    var pf = currentPresetPf;

    if (!name) { shakeInput(els.name); return; }
    if (isNaN(watts) || watts <= 0) { shakeInput(els.watts); return; }
    if (isNaN(hours) || hours < 0 || hours > 24) { shakeInput(els.hours); return; }

    appliances.push({
        id: ++idCounter,
        name: name,
        watts: watts,
        hours: hours,
        dutyCycle: Math.max(0, Math.min(1, dutyCycle)),
        pf: pf,
    });

    els.presetSelect.value = '';
    els.name.value = '';
    els.watts.value = '';
    els.hours.value = '';
    els.dutyCycle.value = 1.0;
    updateDutyCycleLabel();
    currentPresetPf = null;
    els.name.focus();

    renderList();
    calculate();
}

function shakeInput(input) {
    input.style.animation = 'shake .4s var(--ease-out)';
    input.style.borderColor = 'rgba(255,64,129,0.5)';
    setTimeout(function() {
        input.style.animation = '';
        input.style.borderColor = '';
    }, 500);
    input.focus();
}

// ===== Remove Appliance =====
function removeAppliance(id) {
    var card = document.querySelector('[data-id="' + id + '"]');
    if (card) {
        card.classList.add('removing');
        setTimeout(function() {
            appliances = appliances.filter(function(a) { return a.id !== id; });
            renderList();
            calculate();
        }, 300);
    }
}

// ===== Render Appliance List =====
function renderList() {
    var cards = appliances.map(function(a, i) {
        var avgW = Math.round(a.watts * a.dutyCycle);
        var dcPct = Math.round(a.dutyCycle * 100);
        return '<div class="appliance-card" data-id="' + a.id + '" style="animation-delay:' + (i * 0.05) + 's">' +
            '<div style="display:flex; align-items:center; flex:1; min-width:0;">' +
                '<div class="appliance-icon">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/></svg>' +
                '</div>' +
                '<div class="appliance-info">' +
                    '<div class="appliance-name">' + escapeHtml(a.name) + '</div>' +
                    '<div class="appliance-meta">' +
                        '<span>Avg: ' + avgW + 'W</span>' +
                        '<span>&bull;</span>' +
                        '<span>' + a.hours + 'hrs/day</span>' +
                        '<span class="dc-tag">DC: ' + dcPct + '%</span>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<button class="btn-remove" onclick="removeAppliance(' + a.id + ')" title="Remove" type="button">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
            '</button>' +
        '</div>';
    }).join('');

    els.list.innerHTML = cards || '<div class="empty-state"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="32" height="36" rx="4"/><line x1="16" y1="18" x2="32" y2="18"/><line x1="16" y1="24" x2="28" y2="24"/><line x1="16" y1="30" x2="24" y2="30"/></svg><p>No appliances added yet</p><span>Add your first appliance above</span></div>';

    els.deviceCount.textContent = appliances.length;
}

// ===== Calculate via Flask API =====
function calculate() {
    var circuitRating = parseFloat(els.circuitRating.value) || 20;
    var globalPf = parseFloat(els.globalPf.value) || 0.9;
    var utilityRate = parseFloat(els.utilityRate.value) || 11.8542;

    if (appliances.length === 0) {
        updateDashboard(null);
        return;
    }

    var payload = {
        appliances: appliances.map(function(a) {
            return {
                name: a.name,
                watts: a.watts,
                hours: a.hours,
                duty_cycle: a.dutyCycle,
                power_factor: a.pf
            };
        }),
        circuit_rating: circuitRating,
        global_power_factor: globalPf,
        utility_rate: utilityRate
    };

    fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(function(response) { return response.json(); })
    .then(function(data) {
        if (data.error) {
            console.error('API Error:', data.error);
            return;
        }
        updateDashboard(data);
    })
    .catch(function(err) {
        console.error('Request failed:', err);
    });
}

// ===== Update Dashboard =====
function updateDashboard(data) {
    if (!data) {
        els.meterFill.style.width = '0%';
        els.meterPercent.textContent = '0%';
        els.loadMeter.removeAttribute('data-status');
        els.statusCard.dataset.status = 'idle';
        els.statusIcon.innerHTML = statusIcons.idle;
        els.statusTitle.textContent = 'Waiting';
        els.statusMessage.textContent = 'Add appliances to begin analysis';
        els.powerValue.textContent = '0';
        els.powerSub.textContent = 'Breaker Sizing (125%): 0 W';
        els.currentValue.textContent = '0';
        els.currentSub.textContent = 'of ' + els.circuitRating.value + 'A circuit';
        els.kwhValue.textContent = '0';
        els.kwhSub.textContent = 'per month';
        els.billValue.textContent = '0.00';
        els.billSub.textContent = 'estimated range';
        return;
    }

    var status = data.status;
    var pct = Math.min(data.load_percentage, 120);

    // Meter
    els.meterFill.style.width = Math.min(pct, 100) + '%';
    els.meterPercent.textContent = pct.toFixed(1) + '%';
    els.meterMax.textContent = data.circuit_rating + 'A';
    els.loadMeter.setAttribute('data-status', status);

    // Status card
    els.statusCard.dataset.status = status;
    els.statusIcon.innerHTML = statusIcons[status] || statusIcons.idle;
    if (status === 'SAFE') els.statusTitle.textContent = 'Safe Load';
    else if (status === 'WARNING') els.statusTitle.textContent = 'Caution';
    else els.statusTitle.textContent = 'Overloaded';
    els.statusMessage.textContent = data.status_message;

    // Estimated Average Load
    els.powerValue.textContent = formatNumber(data.total_avg_power);
    els.powerSub.textContent = 'Breaker Sizing (125%): ' + formatNumber(data.adjusted_power) + ' W';

    // Current
    els.currentValue.textContent = data.current.toFixed(2);
    els.currentSub.textContent = 'of ' + data.circuit_rating + 'A circuit';

    // Monthly kWh (range)
    els.kwhValue.textContent = formatNumber(data.monthly_kwh);
    els.kwhSub.textContent = formatNumber(data.monthly_kwh_low) + ' - ' + formatNumber(data.monthly_kwh_high) + ' kWh';

    // Monthly Bill (range)
    els.billValue.textContent = formatNumber(data.monthly_bill);
    els.billSub.textContent = 'PHP ' + formatNumber(data.monthly_bill_low) + ' - ' + formatNumber(data.monthly_bill_high);
}

// ===== Utilities =====
function formatNumber(n) {
    if (n === undefined || n === null) return '0';
    if (n >= 10000) return n.toLocaleString('en-PH', { maximumFractionDigits: 0 });
    if (n >= 100) return n.toLocaleString('en-PH', { maximumFractionDigits: 1 });
    return n.toLocaleString('en-PH', { maximumFractionDigits: 2 });
}

function escapeHtml(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}

// ===== Event Listeners =====
els.btnAdd.addEventListener('click', addAppliance);
els.presetSelect.addEventListener('change', handlePresetSelect);
els.dutyCycle.addEventListener('input', updateDutyCycleLabel);

document.querySelectorAll('#appliance-name, #appliance-watts, #appliance-hours').forEach(function(input) {
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') addAppliance();
    });
});

els.btnToggle.addEventListener('click', function() {
    els.list.classList.toggle('collapsed');
    els.btnToggle.classList.toggle('collapsed');
});

els.circuitRating.addEventListener('change', calculate);
els.globalPf.addEventListener('change', calculate);
els.utilityRate.addEventListener('change', calculate);

// Initial render
updateDutyCycleLabel();
renderList();
