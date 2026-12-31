(() => {
  const endpoint = document.querySelector('meta[name="request-api"]')?.content;
  const dialog = document.querySelector('#quick-request');
  const quick = dialog.querySelector('form');
  const form = document.querySelector('#request-form');
  const controls = form.elements;
  const choices = document.querySelector('#service-choices');
  const serviceError = document.querySelector('#service-error');
  const services = ['Консультация', 'День садовника', 'Обрезка деревьев и кустарников',
    'Обрезка хвойных и ниваки', 'Комплексный уход', 'Обновление сада',
    'Посадки и подбор растений', 'Обработки и лечение растений',
    'Расчистка участка', 'Автополив и благоустройство', 'Почасовая оплата', 'Другая задача'];
  for (const service of services) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    Object.assign(input, {type: 'checkbox', name: 'service', value: service});
    label.append(input, service);
    choices.append(label);
  }

  const selected = () => [...choices.querySelectorAll(':checked')].map(input => input.value);
  function toggle(id, show) {
    const group = document.getElementById(id);
    group.hidden = !show;
    group.querySelectorAll('input,select').forEach(input => {input.disabled = !show;});
  }
  function update() {
    const values = selected();
    toggle('tree-fields', values.some(value => /Почасовая оплата|Обрезка|Расчистка|День садовника|Комплексный/.test(value)));
    toggle('date-field', controls.timing.value === 'Есть конкретная дата');
    toggle('telegram-field', controls.contact.value === 'Telegram');
    if (values.length) serviceError.hidden = true;
  }
  controls.date.required = true;
  controls.date.min = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow'}).format(new Date());
  controls.mediaLink.pattern = 'https?://.+';
  update();
  form.addEventListener('change', update);
  document.querySelectorAll('[data-callback]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      event.preventDefault();
      if (dialog.dataset.sending) { dialog.showModal(); return; }
      let source = link.dataset.callback;
      if (source === 'season') {
        const tab = document.querySelector('[data-season][aria-selected="true"]');
        if (tab) source += '-' + tab.dataset.season;
      }
      quick.dataset.source = source;
      quick.dispatchEvent(new CustomEvent('sourcechange'));
      dialog.showModal();
      window.kiselloMetrics?.reach('request_open');
    });
  });
  document.getElementById('quick-request-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  const files = [];
  const fileList = document.getElementById('file-list');
  const fileError = document.getElementById('file-error');
  const picker = document.getElementById('attachments');
  function renderFiles() {
    fileList.querySelectorAll('img').forEach(img => URL.revokeObjectURL(img.src));
    fileList.replaceChildren();
    for (const file of files) {
      const row = document.createElement('div');
      row.className = 'file-row';
      if (/\.(jpe?g|png|gif|bmp)$/i.test(file.name)) {
        const image = new Image();
        image.src = URL.createObjectURL(file);
        image.alt = '';
        row.append(image);
      }
      const text = document.createElement('span');
      text.textContent = file.name + ' · ' + (file.size / 1048576).toFixed(1) + ' МБ';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label','Удалить ' + file.name);
      remove.onclick = () => {
        files.splice(files.indexOf(file),1);
        fileError.hidden = true;
        renderFiles();
        picker.dispatchEvent(new Event('input',{bubbles:true}));
      };
      row.append(text,remove);
      fileList.append(row);
    }
  }
  picker.addEventListener('change', () => {
    const errors = [];
    for (const file of picker.files) {
      if (files.length >= 8) {errors.push('Можно прикрепить до 8 файлов.'); break;}
      if (!file.size || !/\.(jpe?g|png|gif|bmp|tiff|heic|mov|mp4|webm|mkv)$/i.test(file.name)) {
        errors.push(file.name + ' не прикреплён. Укажите ссылку на файл.');
      } else if (file.size > 30 * 1048576) {
        errors.push(file.name + ' больше 30 МБ.');
      } else if (!files.some(f => f.name === file.name && f.size === file.size)) {
        files.push(file);
      }
    }
    picker.value = '';
    fileError.hidden = !errors.length;
    fileError.textContent = errors.join(' ');
    renderFiles();
  });

  const unavailable = 'Сейчас отправка недоступна. Позвоните нам или напишите в MAX.';
  async function available() {
    if (!endpoint || !endpoint.startsWith('https://')) return false;
    try {
      const response = await fetch(endpoint,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
      return response.ok && (await response.json()).ready === true;
    } catch {return false;}
  }
  const ready = available();
  for (const current of [quick,form]) {
    const status = current.querySelector('.send-status');
    const button = current.querySelector('[type=submit]');
    const phone = current.elements.phone;
    const name = current.elements.namedItem('name');
    let requestId, lastSource, enabled = false, busy = false;
    current.addEventListener('sourcechange', () => {
      if (busy) return;
      if (current.dataset.source !== lastSource) requestId = null;
      if (enabled) {
        status.textContent = '';
        delete status.dataset.state;
      }
    });
    ready.then(ok => {
      enabled = ok;
      button.disabled = !ok;
      status.textContent = ok ? '' : unavailable;
    });
    current.addEventListener('input', () => {
      requestId = null;
      if (enabled && !busy) status.textContent = '';
      phone.setCustomValidity('');
      name.setCustomValidity('');
    });
    current.addEventListener('submit',async event => {
      event.preventDefault();
      if (!enabled || busy) return;
      if (current === form && !selected().length) {
        serviceError.hidden = false;
        choices.querySelector('input').focus();
        return;
      }
      const digits = phone.value.replace(/\D/g,'').length;
      if (!/^\+?[0-9 ()-]+$/.test(phone.value.trim()) || digits < 10 || digits > 15)
        phone.setCustomValidity('Укажите телефон от 10 до 15 цифр.');
      if (!name.value.trim()) name.setCustomValidity('Введите имя.');
      if (!current.reportValidity()) return;
      busy = true;
      if (current === quick) dialog.dataset.sending = 'true';
      requestId ||= crypto.randomUUID();
      const body = new FormData(current);
      body.set('id',requestId);
      body.set('kind',current === quick ? 'callback' : 'estimate');
      if (current === quick) {
        lastSource = current.dataset.source;
        body.set('source',current.dataset.source);
      }
      const services = body.getAll('service');
      body.delete('service');
      services.forEach(value => body.append('service[]',value));
      body.set('fileCount',String(current === form ? files.length : 0));
      if (current === form) files.forEach(file => body.append('media[]',file));
      const active = [...current.elements].filter(input => !input.disabled);
      active.forEach(input => {input.disabled = true;});
      status.dataset.state = 'sending';
      status.textContent = 'Отправляем заявку…';
      let delivered = false;
      try {
        const response = await fetch(endpoint, {method:'POST',body,redirect:'error',signal:AbortSignal.timeout(300000)});
        const result = await response.json();
        delivered = response.ok && result.sent === true && result.id === requestId;
        if (!delivered) {
          status.dataset.state = 'error';
          status.textContent = response.status === 429 ? 'Слишком много попыток. Попробуйте позже.' :
            response.status === 413 ? 'Файлы слишком большие. Пришлите их по ссылке.' :
            response.status === 422 ? 'Проверьте поля и формат вложений.' :
            'Доставка не подтверждена. Повторите попытку или позвоните нам.';
        }
      } catch {
        status.dataset.state = 'error';
        status.textContent = 'Не удалось подтвердить доставку. Проверьте соединение и повторите попытку.';
      } finally {
        active.forEach(input => {input.disabled = false;});
        busy = false;
        if (current === quick) delete dialog.dataset.sending;
      }
      if (!delivered) return;
      current.reset();
      if (current === form) {
        files.length = 0;
        fileError.hidden = true;
        renderFiles();
        update();
      }
      requestId = null;
      status.dataset.state = 'sent';
      status.textContent = 'Заявка отправлена. Спасибо! Мы свяжемся с вами.';
      status.scrollIntoView({block:'nearest'});
      window.kiselloMetrics?.reach(current === quick ? 'callback_sent' : 'estimate_sent');
    });
  }
})();
