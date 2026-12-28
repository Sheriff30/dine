export type ReservationStatus = 'booked' | 'seated' | 'missed' | 'cancelled';

export type ReservationForCreateDto = { id: string; startsAt: string; people: number; name: string; email: string };

export type ReservationForReadDto = ReservationForCreateDto & { number: number; status: ReservationStatus };
