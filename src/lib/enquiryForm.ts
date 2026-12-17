import {
  checkContactFields,
  type ContactField,
  type FieldErrors,
} from './contactFieldRules';

type CheckedField = ContactField | 'consent';

const checkedFields: CheckedField[] = [
  'name',
  'email',
  'phone',
  'message',
  'consent',
];

function readValues(form: HTMLFormElement) {
  const fields = new FormData(form);
  const text = (key: string) => String(fields.get(key) ?? '').trim();
  return {
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    message: text('message'),
    consent: fields.has('consent'),
    website: String(fields.get('website') ?? ''),
  };
}

function findErrors(form: HTMLFormElement) {
  const values = readValues(form);
  const errors: FieldErrors & { consent?: string } = checkContactFields(values);
  if (!values.consent) {
    errors.consent = 'Tick the box to agree before sending.';
  }
  return { values, errors };
}

function showFieldError(field: CheckedField, message: string | undefined) {
  const input = document.getElementById(`enquiry-${field}`);
  const error = document.getElementById(`enquiry-${field}-error`);
  if (!input || !error) return;
  error.textContent = message ?? '';
  error.hidden = !message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

// Fields are first checked on submit: checking on blur would insert messages
// that push the Send button away mid-click. After that, fields re-check as the
// visitor corrects them, and on leaving them.
function watchField(
  form: HTMLFormElement,
  field: CheckedField,
  submitted: () => boolean,
) {
  const input = document.getElementById(`enquiry-${field}`);
  if (!(
    input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement
  )) {
    return;
  }
  const recheck = () => showFieldError(field, findErrors(form).errors[field]);
  input.addEventListener('blur', () => {
    if (submitted() && input.type !== 'checkbox') recheck();
  });
  input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', () => {
    if (input.getAttribute('aria-invalid') === 'true') recheck();
  });
}

async function sendEnquiry(body: string) {
  const result = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
  if (!result.ok) throw new Error('Delivery failed');
}

function setUpEnquiryForm(form: HTMLFormElement) {
  const button = form.querySelector<HTMLButtonElement>('button');
  const status = form.querySelector<HTMLElement>('[role="status"]');
  if (!button || !status) return;
  button.disabled = false;
  let submitted = false;
  checkedFields.forEach((field) => watchField(form, field, () => submitted));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitted = true;
    const { values, errors } = findErrors(form);
    checkedFields.forEach((field) => showFieldError(field, errors[field]));
    const invalid = checkedFields.filter((field) => errors[field]);
    if (invalid.length > 0) {
      status.textContent =
        invalid.length === 1
          ? 'Please correct the highlighted field.'
          : `Please correct the ${invalid.length} highlighted fields.`;
      document.getElementById(`enquiry-${invalid[0]}`)?.focus();
      return;
    }
    if (form.dataset.enabled !== 'true') {
      status.textContent =
        'Online enquiries are not switched on yet. Please call or email instead.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      await sendEnquiry(JSON.stringify(values));
      form.reset();
      submitted = false;
      status.textContent = 'Thank you. Your enquiry has been received.';
    } catch {
      status.textContent =
        'Unable to send your enquiry. Please try again later.';
    } finally {
      button.disabled = false;
    }
  });
}

const form = document.querySelector<HTMLFormElement>('#enquiry-form');
if (form) setUpEnquiryForm(form);
