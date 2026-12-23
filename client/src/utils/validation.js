export function validateInquiry(v, fields = {}) {
  const errors = {};
  if (v.name.trim().length < 2) errors.name = 'Please enter your name.';
  const digits = v.phone.replace(/\D/g, '');
  if (!v.phone.trim()) errors.phone = 'Please enter your phone number.';
  else if (digits.length < 8 || digits.length > 15 || !/^[+\d\s\-()]+$/.test(v.phone))
    errors.phone = 'Enter a valid phone number.';
  const need = (k) => fields[k]?.show !== false && (fields[k]?.required ?? (k === 'city' || k === 'category'));
  if (fields.email?.show && v.email?.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  if (need('email') && !v.email?.trim()) errors.email = 'Please enter your email.';
  if (need('message') && !v.message?.trim()) errors.message = 'Please write a short message.';
  if (need('city') && !v.city.trim()) errors.city = 'Please tell us your city.';
  if (need('category') && !v.category) errors.category = 'Choose what you are interested in.';
  return errors;
}
