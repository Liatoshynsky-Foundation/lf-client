import { NextResponse } from 'next/server';

import { createRequestContainer } from '~/di/container';

export async function GET() {
  const paymentDetailsService = createRequestContainer().resolve('paymentDetailsService');
  const paymentDetails = await paymentDetailsService.getPublicPaymentDetails();

  return NextResponse.json(paymentDetails);
}
