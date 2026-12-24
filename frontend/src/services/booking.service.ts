// frontend/src/services/booking.service.ts

import { api } from "../shared/services/api";

import type {
  Booking,
  BookingDecisionInput,
  BookingListResponse,
  BookingReturnInput,
  BookingStatus,
} from "../shared/types/booking";

interface BookingListApiResponse {
  status: string;
  data: BookingListResponse;
}

interface BookingApiResponse {
  status: string;
  message: string;
  data: {
    booking: Booking;
  };
}

interface BookingReturnApiResponse {
  status: string;
  message: string;
  data: {
    booking: Booking;
    distanceTravelledKm: number;
  };
}

export interface BookingHistoryQuery {
  status?: BookingStatus;
  vehicleId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface BookingReturnResult {
  booking: Booking;
  distanceTravelledKm: number;
}

export const bookingService = {
  async getRequests(
    query: Omit<BookingHistoryQuery, "startDate" | "endDate"> = {},
  ): Promise<BookingListResponse> {
    const response = await api.get<BookingListApiResponse>(
      "/bookings/requests",
      { params: query },
    );

    return response.data.data;
  },

  async getHistory(
    query: BookingHistoryQuery = {},
  ): Promise<BookingListResponse> {
    const response = await api.get<BookingListApiResponse>(
      "/bookings/history",
      { params: query },
    );

    return response.data.data;
  },

  async decide(
    id: string,
    decision: "APPROVED" | "REJECTED",
    input: BookingDecisionInput = {},
  ): Promise<Booking> {
    const response = await api.patch<BookingApiResponse>(
      `/bookings/${id}/decision`,
      {
        decision,
        ...input,
      },
    );

    return response.data.data.booking;
  },

  async returnBooking(
    id: string,
    input: BookingReturnInput,
  ): Promise<BookingReturnResult> {
    const response = await api.patch<BookingReturnApiResponse>(
      `/bookings/${id}/return`,
      input,
    );

    return response.data.data;
  },
};