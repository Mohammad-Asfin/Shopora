/**
 * Shared address validation helper used by AddressBookPage and Checkout ShippingAddressSection.
 */
export const INITIAL_ADDRESS_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
};

export function validateAddressForm(values) {
  const errors = {};
  if (!String(values.fullName || '').trim()) {
    errors.fullName = 'Recipient name is required.';
  }
  const cleanPhone = String(values.phone || '').replace(/[\s-]/g, '');
  if (!/^(?:\+91)?[6-9]\d{9}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!String(values.address || '').trim()) {
    errors.address = 'Street address is required.';
  }
  if (!String(values.city || '').trim()) {
    errors.city = 'City is required.';
  }
  if (!String(values.state || '').trim()) {
    errors.state = 'State is required.';
  }
  if (!/^[1-9]\d{5}$/.test(String(values.postalCode || '').trim())) {
    errors.postalCode = 'Enter a valid 6-digit Indian PIN code.';
  }
  return errors;
}
