import { $, $$ } from './utils.js';

/* Configuração do EmailJS (mesmas credenciais e template do site anterior) */
const EMAILJS = {
  publicKey: 'NqI6jgjFSu5szTCxv',
  serviceId: 'service_yox8kwq',
  templateId: 'template_8mkznoo',
};
const HOME_PAGE = 'index.html';

const ICONS = {
  success: '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>',
  error: '<svg class="icon" aria-hidden="true"><use href="#i-alert"/></svg>',
};

/**
 * Formulário de orçamento: horários, data mínima, máscara de telefone,
 * validação e envio via EmailJS com modal de status (<dialog>).
 */
export function initBudgetForm() {
  const form = $('[data-budget-form]');
  if (!form) return;

  const dialog = $('[data-status]');
  const statusIcon = $('[data-status-icon]', dialog);
  const statusTitle = $('[data-status-title]', dialog);
  const statusMessage = $('[data-status-message]', dialog);
  const statusClose = $('[data-status-close]', dialog);
  const submit = $('[data-submit]', form);
  const submitLabel = $('[data-submit-label]', form);
  const dateInput = form.elements.event_date;
  let redirectOnClose = false;

  /* ---------- Horários (00:00 – 23:00) ---------- */
  $$('[data-hours]', form).forEach((select) => {
    const fragment = document.createDocumentFragment();
    for (let hour = 0; hour < 24; hour += 1) {
      const value = `${String(hour).padStart(2, '0')}:00`;
      fragment.append(new Option(value, value));
    }
    select.append(fragment);
  });

  /* ---------- Data mínima = hoje ---------- */
  const today = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  };
  dateInput.min = today();

  /* ---------- Máscara de telefone ---------- */
  const phone = $('[data-phone]', form);
  phone?.addEventListener('input', () => {
    const digits = phone.value.replace(/\D/g, '').slice(0, 11);
    let masked = digits;
    if (digits.length > 2) masked = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length > 7) masked = `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
    phone.value = masked;
  });

  /* ---------- Modal ---------- */
  const showStatus = (success, title, message) => {
    redirectOnClose = success;
    statusIcon.innerHTML = success ? ICONS.success : ICONS.error;
    statusIcon.classList.toggle('is-error', !success);
    statusTitle.textContent = title;
    statusMessage.textContent = message;
    $('.btn__label', statusClose).textContent = success ? 'OK' : 'Fechar';
    dialog.showModal();
    statusClose.focus();
  };

  statusClose.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (!event.target.closest('.status__card')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (redirectOnClose) window.location.href = HOME_PAGE;
  });

  const setLoading = (loading) => {
    submit.disabled = loading;
    submitLabel.textContent = loading ? 'Enviando…' : 'Enviar solicitação';
  };

  /* ---------- Envio ---------- */
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      form.querySelector(':invalid')?.focus();
      return;
    }

    const { start_time: start, end_time: end } = form.elements;
    if (end.value <= start.value) {
      showStatus(false, 'Confira os horários', 'O horário de término precisa ser posterior ao horário de início.');
      return;
    }

    const [year, month, day] = dateInput.value.split('-');
    const data = Object.fromEntries(new FormData(form));
    const templateParams = {
      event_type: data.event_type,
      name: data.name.trim(),
      phone: data.phone.trim(),
      event_date: `${day}/${month}/${year}`,
      start_time: data.start_time,
      end_time: data.end_time,
      address: data.address.trim(),
      neighborhood: data.neighborhood.trim(),
      city: data.city.trim(),
      guests: data.guests || 'Não informado',
      details: data.details.trim() || 'Nenhuma',
    };

    setLoading(true);
    try {
      const { emailjs } = window;
      if (!emailjs) throw new Error('A biblioteca do EmailJS não foi carregada.');
      emailjs.init({ publicKey: EMAILJS.publicKey });
      await emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, templateParams);
      form.reset();
      dateInput.min = today();
      showStatus(true, 'Solicitação enviada com sucesso!', 'Recebi suas informações e em breve entrarei em contato com você com seu orçamento.');
    } catch (error) {
      console.error('Erro ao enviar solicitação:', error);
      showStatus(false, 'Não foi possível enviar', 'Ocorreu um problema ao enviar sua solicitação. Confira sua conexão e tente novamente. Se o erro continuar, entre em contato pelo WhatsApp.');
    } finally {
      setLoading(false);
    }
  });
}
