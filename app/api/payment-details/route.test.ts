const mockGetPublicPaymentDetails = jest.fn();

jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn((body: unknown) => ({ body }))
  }
}));

jest.mock('~/di/container', () => ({
  createRequestContainer: jest.fn(() => ({
    resolve: jest.fn(() => ({ getPublicPaymentDetails: mockGetPublicPaymentDetails }))
  }))
}));

import { NextResponse } from 'next/server';

import { GET } from './route';

describe('GET /api/payment-details', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the public payment details tabs and pdf file', async () => {
    const paymentDetails = {
      tabs: [{ id: 'tab-uah', name: 'UAH', content: { type: 'doc' }, order: 0 }],
      pdfFile: { url: 'https://storage.example.com/payment-details.pdf' }
    };
    mockGetPublicPaymentDetails.mockResolvedValue(paymentDetails);

    await GET();

    expect(mockGetPublicPaymentDetails).toHaveBeenCalledTimes(1);
    expect(NextResponse.json).toHaveBeenCalledWith(paymentDetails);
  });

  it('returns an empty list and a null pdf file when nothing is saved', async () => {
    mockGetPublicPaymentDetails.mockResolvedValue({ tabs: [], pdfFile: null });

    await GET();

    expect(NextResponse.json).toHaveBeenCalledWith({ tabs: [], pdfFile: null });
  });
});
