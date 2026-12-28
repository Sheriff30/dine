'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type BookMode, reservationsHandler, type StatusChange } from '@api/handlers/reservations';

/** Won or lost, an answer means the free times on screen are out of date. */
export function useBookTableMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reservationsHandler.book,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reservations'] }),
  });
}

export function useCancelReservationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reservationsHandler.cancel,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reservations'] }),
  });
}

export function useSetStatusMutation(mode: BookMode) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: StatusChange) => reservationsHandler[mode].setStatus(change),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reservations', 'book', mode] }),
  });
}
