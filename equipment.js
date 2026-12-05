// Serial format checks run locally. No equipment or compatibility is verified.
(function () {
  'use strict';

  const form = document.getElementById('lookup-form');
  const input = document.getElementById('serial-input');
  const result = document.getElementById('lookup-result');
  const feedback = document.getElementById('lookup-feedback');

  function clearResult() {
    result.hidden = true;
    feedback.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  // A displayed match must always correspond to the current input.
  input.addEventListener('input', clearResult);
  form.addEventListener('reset', function () {
    clearResult();
    input.focus();
  });
  document.getElementById('try-again').addEventListener('click', function () {
    form.reset();
  });

  document.querySelectorAll('[data-serial]').forEach(function (button) {
    button.addEventListener('click', function () {
      input.value = button.dataset.serial;
      form.requestSubmit();
    });
  });
  const messages = {
    Bosch: {
      heading: 'Bosch serial format',
      description: 'The serial matches the Bosch 4-3-6-10 or 4-3-6-7 format.',
    },
    RLC: {
      heading: 'RLC serial format',
      description: 'The serial matches the RLC 10-character format.',
    },
    Legacy: {
      heading: 'Known Legacy serial',
      description: 'The serial matches a known Legacy equipment identifier.',
    },
    Unknown: {
      heading: 'We could not identify this serial',
      description: 'Check the full serial on the nameplate, including dashes, or ask the assistant for help identifying the unit.',
    },
  };

  // Fictional fixtures illustrate the resources flow, not real catalog matches.
  const sampleEquipment = {
    Bosch: { model: 'PL-B240', type: 'Split-system heat pump', prefix: 'B240', status: 'Active', coverage: 'Parts · 10 years', registration: 'Registered · Jun 15, 2026' },
    RLC: { model: 'PL-R360', type: 'Packaged air conditioner', prefix: 'R360', status: 'Active', coverage: 'Parts · 5 years', registration: 'Registered · Aug 20, 2025' },
    Legacy: { model: 'PL-L180', type: 'Legacy air handler', prefix: 'L180', status: 'Expired', coverage: 'Parts · 5 years', registration: 'Registered · Mar 10, 2014' },
  };

  function showResources(label) {
    const resources = document.getElementById('equipment-resources');
    const equipment = sampleEquipment[label];
    resources.hidden = !equipment;
    resources.querySelectorAll('details').forEach(function (section) {
      section.open = section.id === 'manual-section';
    });
    if (!equipment) return;
    document.getElementById('equipment-type').textContent = equipment.type;
    document.getElementById('manual-reference').textContent = equipment.model + ' · Service guide · Rev. 1.0';
    document.getElementById('blower-part').textContent = 'PL-' + equipment.prefix + '-M01';
    document.getElementById('board-part').textContent = 'PL-' + equipment.prefix + '-C02';
    document.getElementById('warranty-status').textContent = equipment.status;
    document.getElementById('warranty-coverage').textContent = equipment.coverage;
    document.getElementById('warranty-registration').textContent = equipment.registration;
    document.getElementById('warranty-summary').textContent = equipment.status + ' · ' + equipment.coverage;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const match = window.SerialRules.classifySerial(input.value);
    if (!match.normalized) {
      result.hidden = true;
      feedback.textContent = 'Enter a serial number to continue.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    const message = messages[match.label];
    result.dataset.state = match.label;
    document.getElementById('result-badge').textContent = match.label;
    const equipment = sampleEquipment[match.label];
    document.getElementById('result-heading').textContent = equipment ? equipment.model : message.heading;
    document.getElementById('equipment-type').textContent = equipment ? equipment.type : '';
    document.getElementById('sample-label').hidden = !equipment;
    document.getElementById('unknown-description').hidden = !!equipment;
    document.getElementById('try-again').hidden = !!equipment;
    document.getElementById('format-details').open = false;
    document.getElementById('result-serial').textContent = match.normalized;
    document.getElementById('result-format').textContent = match.format;
    document.getElementById('result-description').textContent = message.description;
    showResources(match.label);
    const context = new URLSearchParams({ serial: match.normalized, family: match.label });
    if (equipment) {
      context.set('model', equipment.model);
      context.set('sample', '1');
    }
    const assistantLink = document.getElementById('assistant-link');
    assistantLink.href = 'assistant.html?' + context.toString();
    assistantLink.textContent = equipment ? 'Ask about this equipment' : 'Ask for identification help';
    result.hidden = false;
    feedback.textContent = equipment ? equipment.model + ' · ' + equipment.type : message.heading;
  });
})();
