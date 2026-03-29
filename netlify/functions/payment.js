exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const IYZICO_API_KEY    = process.env.IYZICO_API_KEY;
  const IYZICO_SECRET_KEY = process.env.IYZICO_SECRET_KEY;
  const IYZICO_BASE_URL   = process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com';

  if (!IYZICO_API_KEY || !IYZICO_SECRET_KEY) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, error: 'Ödeme servisi henüz yapılandırılmamış. Lütfen WhatsApp üzerinden iletişime geçin.' }),
    };
  }

  try {
    const { amount, description, email, name, surname, cardHolderName, cardNumber, expireMonth, expireYear, cvc } = JSON.parse(event.body);

    const Iyzipay = require('iyzipay');
    const iyzipay = new Iyzipay({ apiKey: IYZICO_API_KEY, secretKey: IYZICO_SECRET_KEY, uri: IYZICO_BASE_URL });

    const request = {
      locale: 'tr',
      conversationId: Date.now().toString(),
      price: (amount / 100).toFixed(2),
      paidPrice: (amount / 100).toFixed(2),
      currency: 'TRY',
      installment: '1',
      basketId: 'B' + Date.now(),
      paymentChannel: 'WEB',
      paymentGroup: 'PRODUCT',
      paymentCard: { cardHolderName, cardNumber, expireMonth, expireYear, cvc, registerCard: '0' },
      buyer: {
        id: 'BY' + Date.now(),
        name, surname, email,
        identityNumber: '11111111111',
        lastLoginDate: new Date().toISOString().slice(0,19).replace('T',' '),
        registrationDate: new Date().toISOString().slice(0,19).replace('T',' '),
        registrationAddress: 'Alanya, Antalya',
        ip: event.headers['x-forwarded-for'] || '85.34.78.112',
        city: 'Antalya',
        country: 'Turkey',
        zipCode: '07400',
      },
      shippingAddress: { contactName: `${name} ${surname}`, city: 'Antalya', country: 'Turkey', address: 'Alanya', zipCode: '07400' },
      billingAddress:  { contactName: `${name} ${surname}`, city: 'Antalya', country: 'Turkey', address: 'Alanya', zipCode: '07400' },
      basketItems: [{ id: 'P1', name: description, category1: 'Fal Hizmetleri', itemType: 'VIRTUAL', price: (amount / 100).toFixed(2) }],
    };

    return new Promise((resolve) => {
      iyzipay.payment.create(request, (err, result) => {
        if (err || result.status !== 'success') {
          resolve({ statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ success: false, error: result?.errorMessage || 'Ödeme başarısız' }) });
        } else {
          resolve({ statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ success: true, paymentId: result.paymentId }) });
        }
      });
    });
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ success: false, error: e.message }) };
  }
};
