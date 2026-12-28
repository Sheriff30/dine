'use client';

import { useQuery } from '@tanstack/react-query';

import { type BookMode, reservationsHandler } from '@api/handlers/reservations';

export const useFreeTimesQuery = (day: string | null, people: number) =>
  useQuery({
    queryKey: ['reservations', 'free', day, people],
    queryFn: () => reservationsHandler.getFreeTimes(day ?? '', people),
    enabled: !!day,
    staleTime: 30_000,
  });

export const useMyReservationsQuery = (userId: string) =>
  useQuery({ queryKey: ['reservations', 'mine', userId], queryFn: () => reservationsHandler.getMine(userId), enabled: !!userId });

export const useIsStaffQuery = (enabled: boolean) =>
  useQuery({ queryKey: ['reservations', 'is-staff'], queryFn: reservationsHandler.getIsStaff, enabled });

export const useBookDayQuery = (mode: BookMode, day: string) =>
  useQuery({
    queryKey: ['reservations', 'book', mode, day],
    queryFn: () => reservationsHandler[mode].getDay(day),
    refetchInterval: mode === 'live' ? 60_000 : false,
  });
