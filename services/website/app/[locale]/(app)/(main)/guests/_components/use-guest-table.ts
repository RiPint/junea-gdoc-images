'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import {
  useGuestsList,
  useOptimisticGuestUpdate,
  useInvalidateGuests,
  parseGuestSortFromParams,
  parseGuestFiltersFromParams,
  sortGuests,
  type GuestSortKey,
  type RsvpSubmission,
} from '@/hooks/use-guests';
import { deleteGuest, updateGuest, updateCustomAnswer, dismissDuplicateAlerts } from '@actions/guests';

export function useGuestTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL-derived state
  const sortConfig = useMemo(() => parseGuestSortFromParams(searchParams), [searchParams]);
  const activeFilters = useMemo(() => parseGuestFiltersFromParams(searchParams), [searchParams]);
  const searchQuery = searchParams.get('q') || '';

  // Local UI state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterPosition, setFilterPosition] = useState({ top: 0, left: 0 });
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [columnPosition, setColumnPosition] = useState({ top: 0, left: 0 });
  const [visibleQuestionIds, setVisibleQuestionIds] = useState<Set<string> | null>(null);
  const [expandedGuestIds, setExpandedGuestIds] = useState<Set<string>>(new Set());
  const [submissionsDropdown, setSubmissionsDropdown] = useState<{
    guestId: string;
    position: { top: number; left: number };
    submissions: RsvpSubmission[];
  } | null>(null);
  const [statusDropdown, setStatusDropdown] = useState<{
    guestId: string;
    position: { top: number; left: number };
    currentStatus: string;
  } | null>(null);
  const [statusSearch, setStatusSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isDismissingDuplicates, setIsDismissingDuplicates] = useState(false);
  const [editingCell, setEditingCell] = useState<{ guestId: string; field: string } | null>(null);
  const [menuDropdown, setMenuDropdown] = useState<{
    guestId: string;
    position: { top: number; left: number };
    currentMenuId: string | null;
    currentMenuName: string | undefined;
  } | null>(null);

  // Refs
  const submissionsDropdownRef = useRef<HTMLDivElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const columnButtonRef = useRef<HTMLButtonElement>(null);
  const columnDropdownRef = useRef<HTMLDivElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);
  const bulkDeleteDialogRef = useRef<HTMLDivElement>(null);

  // Navigation helper
  const buildHref = useCallback((path: string) => {
    const params = searchParams.toString();
    return params ? `${path}?${params}` : path;
  }, [searchParams]);

  // React Query
  const { data, isLoading } = useGuestsList();
  const { removeGuest: optimisticRemoveGuest, updateGuest: optimisticUpdateGuest } = useOptimisticGuestUpdate();
  const { invalidateAll } = useInvalidateGuests();

  const customQuestions = useMemo(() => data?.customQuestions ?? [], [data?.customQuestions]);

  // Client-side filtering
  const filteredGuests = useMemo(() => {
    let result = data?.data ?? [];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((guest) =>
        guest.name?.toLowerCase().includes(query) ||
        guest.address?.toLowerCase().includes(query) ||
        guest.menu?.name?.toLowerCase().includes(query) ||
        guest.infoText?.toLowerCase().includes(query)
      );
    }

    if (activeFilters.status.length > 0) {
      result = result.filter((guest) => activeFilters.status.includes(guest.attendanceStatus));
    }

    if (activeFilters.menu.length > 0) {
      result = result.filter((guest) => guest.menu?.name && activeFilters.menu.includes(guest.menu.name));
    }

    return result;
  }, [data?.data, searchQuery, activeFilters]);

  const guests = useMemo(() => sortGuests(filteredGuests, sortConfig), [filteredGuests, sortConfig]);

  // Position updaters
  const updateFilterPosition = useCallback(() => {
    if (filterButtonRef.current) {
      const rect = filterButtonRef.current.getBoundingClientRect();
      setFilterPosition({ top: rect.bottom + 8, left: rect.left });
    }
  }, []);

  const updateColumnPosition = useCallback(() => {
    if (columnButtonRef.current) {
      const rect = columnButtonRef.current.getBoundingClientRect();
      setColumnPosition({ top: rect.bottom + 8, left: rect.left });
    }
  }, []);

  // Position tracking effects
  useEffect(() => {
    if (showFilterModal) {
      updateFilterPosition();
      window.addEventListener('scroll', updateFilterPosition, true);
      window.addEventListener('resize', updateFilterPosition);
    }
    return () => {
      window.removeEventListener('scroll', updateFilterPosition, true);
      window.removeEventListener('resize', updateFilterPosition);
    };
  }, [showFilterModal, updateFilterPosition]);

  useEffect(() => {
    if (showColumnModal) {
      updateColumnPosition();
      window.addEventListener('scroll', updateColumnPosition, true);
      window.addEventListener('resize', updateColumnPosition);
    }
    return () => {
      window.removeEventListener('scroll', updateColumnPosition, true);
      window.removeEventListener('resize', updateColumnPosition);
    };
  }, [showColumnModal, updateColumnPosition]);

  // Click-outside effects
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        filterButtonRef.current &&
        !filterButtonRef.current.contains(target) &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(target)
      ) {
        setShowFilterModal(false);
      }
      if (
        columnButtonRef.current &&
        !columnButtonRef.current.contains(target) &&
        columnDropdownRef.current &&
        !columnDropdownRef.current.contains(target)
      ) {
        setShowColumnModal(false);
      }
      if (
        deleteDialogRef.current &&
        !deleteDialogRef.current.contains(target)
      ) {
        setDeleteConfirmId(null);
      }
      if (
        bulkDeleteDialogRef.current &&
        !bulkDeleteDialogRef.current.contains(target)
      ) {
        setShowBulkDeleteConfirm(false);
      }
    }

    if (showFilterModal || showColumnModal || deleteConfirmId !== null || showBulkDeleteConfirm) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilterModal, showColumnModal, deleteConfirmId, showBulkDeleteConfirm]);

  useEffect(() => {
    if (!submissionsDropdown) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (
        submissionsDropdownRef.current &&
        !submissionsDropdownRef.current.contains(target) &&
        !target.closest('[data-submissions-dropdown]')
      ) {
        setSubmissionsDropdown(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [submissionsDropdown]);

  useEffect(() => {
    if (!statusDropdown) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(target) &&
        !target.closest('[data-status-dropdown]')
      ) {
        setStatusDropdown(null);
        setStatusSearch('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [statusDropdown]);

  // Handlers
  const handleFilterChange = useCallback((type: 'status' | 'menu', value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = activeFilters[type];
    const next = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];

    if (next.length > 0) {
      params.set(type, next.join(','));
    } else {
      params.delete(type);
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, activeFilters, router, pathname]);

  const clearAllFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('status');
    params.delete('menu');
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  const activeFilterCount = activeFilters.status.length + activeFilters.menu.length;

  const handleSearch = useCallback((value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  const clearSearch = useCallback(() => {
    handleSearch('');
  }, [handleSearch]);

  const isQuestionVisible = useCallback((questionId: string) => {
    return visibleQuestionIds === null || visibleQuestionIds.has(questionId);
  }, [visibleQuestionIds]);

  const toggleQuestionColumn = useCallback((questionId: string) => {
    setVisibleQuestionIds(prev => {
      if (prev === null) {
        const allIds = new Set(customQuestions.map(q => q.id));
        allIds.delete(questionId);
        return allIds;
      }
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, [customQuestions]);

  const hideAllColumns = useCallback(() => {
    setVisibleQuestionIds(new Set());
  }, []);

  const showAllColumns = useCallback(() => {
    setVisibleQuestionIds(null);
  }, []);

  const visibleQuestions = useMemo(() => {
    if (visibleQuestionIds === null) return customQuestions;
    return customQuestions.filter(q => visibleQuestionIds.has(q.id));
  }, [customQuestions, visibleQuestionIds]);

  const toggleGuestExpand = useCallback((guestId: string) => {
    setExpandedGuestIds(prev => {
      const next = new Set(prev);
      if (next.has(guestId)) {
        next.delete(guestId);
      } else {
        next.add(guestId);
      }
      return next;
    });
  }, []);

  const toggleSubmissionsDropdown = useCallback((guestId: string, buttonRect: DOMRect, submissions: RsvpSubmission[]) => {
    if (submissionsDropdown?.guestId === guestId) {
      setSubmissionsDropdown(null);
    } else {
      setSubmissionsDropdown({
        guestId,
        position: { top: buttonRect.bottom + 8, left: buttonRect.left },
        submissions,
      });
    }
  }, [submissionsDropdown]);

  const toggleStatusDropdown = useCallback((guestId: string, buttonRect: DOMRect, currentStatus: string) => {
    if (statusDropdown?.guestId === guestId) {
      setStatusDropdown(null);
      setStatusSearch('');
    } else {
      setStatusDropdown({
        guestId,
        position: { top: buttonRect.bottom + 8, left: buttonRect.left },
        currentStatus,
      });
      setStatusSearch('');
    }
  }, [statusDropdown]);

  const handleStatusChange = useCallback(async (guestId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      await updateGuest(guestId, { attendanceStatus: newStatus as "created" | "rsvp_accepted" | "rsvp_declined" });
      invalidateAll();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsUpdatingStatus(false);
      setStatusDropdown(null);
      setStatusSearch('');
    }
  }, [invalidateAll]);

  const isAllSelected = guests.length > 0 && guests.every(g => selectedIds.has(g.id));

  const toggleAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(guests.map(g => g.id)));
    }
  }, [isAllSelected, guests]);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSort = useCallback((key: GuestSortKey) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentKey = params.get('sort');
    const currentOrder = params.get('order');

    if (currentKey === key) {
      if (currentOrder === 'asc') {
        params.set('order', 'desc');
      } else {
        params.delete('sort');
        params.delete('order');
      }
    } else {
      params.set('sort', key);
      params.set('order', 'asc');
    }

    router.replace(`${pathname}?${params.toString()}`);
  }, [searchParams, router, pathname]);

  const handleDelete = useCallback(async (guestId: string) => {
    setIsDeleting(true);
    optimisticRemoveGuest(guestId);
    setDeleteConfirmId(null);

    try {
      await deleteGuest(guestId);
      invalidateAll();
    } catch (error) {
      console.error('Error deleting guest:', error);
      invalidateAll();
    } finally {
      setIsDeleting(false);
    }
  }, [optimisticRemoveGuest, invalidateAll]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const handleBulkDelete = useCallback(async () => {
    const ids = Array.from(selectedIds);
    setIsBulkDeleting(true);

    for (const id of ids) {
      optimisticRemoveGuest(id);
    }
    setShowBulkDeleteConfirm(false);
    setSelectedIds(new Set());

    try {
      await Promise.allSettled(ids.map((id) => deleteGuest(id)));
    } catch (error) {
      console.error('Error bulk deleting guests:', error);
    } finally {
      invalidateAll();
      setIsBulkDeleting(false);
    }
  }, [selectedIds, optimisticRemoveGuest, invalidateAll]);

  const startEditing = useCallback((guestId: string, field: string) => {
    setEditingCell({ guestId, field });
  }, []);

  const cancelEditing = useCallback(() => {
    setEditingCell(null);
  }, []);

  const handleInlineEdit = useCallback(async (guestId: string, field: string, value: string) => {
    setEditingCell(null);
    optimisticUpdateGuest(guestId, { [field]: value || null });
    try {
      await updateGuest(guestId, { [field]: value });
    } catch (error) {
      console.error('Error updating guest:', error);
    } finally {
      invalidateAll();
    }
  }, [optimisticUpdateGuest, invalidateAll]);

  const handleInlineMenuChange = useCallback(async (guestId: string, menuId: string | null, menuName: string | null) => {
    setMenuDropdown(null);
    optimisticUpdateGuest(guestId, {
      menuId,
      menu: menuName ? { id: menuId!, name: menuName } : undefined,
    });
    try {
      await updateGuest(guestId, { menuId });
    } catch (error) {
      console.error('Error updating guest menu:', error);
    } finally {
      invalidateAll();
    }
  }, [optimisticUpdateGuest, invalidateAll]);

  const openMenuDropdown = useCallback((guestId: string, rect: DOMRect, currentMenuId: string | null, currentMenuName: string | undefined) => {
    if (menuDropdown?.guestId === guestId) {
      setMenuDropdown(null);
    } else {
      setMenuDropdown({
        guestId,
        position: { top: rect.bottom + 8, left: rect.left },
        currentMenuId,
        currentMenuName,
      });
    }
  }, [menuDropdown]);

  const handleInlineCustomAnswerEdit = useCallback(async (guestId: string, fieldId: string, value: string) => {
    setEditingCell(null);
    optimisticUpdateGuest(guestId, {
      customAnswers: {
        ...data?.data.find(g => g.id === guestId)?.customAnswers,
        [fieldId]: value,
      },
    });
    try {
      await updateCustomAnswer(guestId, fieldId, value);
    } catch (error) {
      console.error('Error updating custom answer:', error);
    } finally {
      invalidateAll();
    }
  }, [optimisticUpdateGuest, invalidateAll, data?.data]);

  const handleInlineTableEdit = useCallback(async (guestId: string, _field: string, value: string) => {
    setEditingCell(null);
    optimisticUpdateGuest(guestId, { table: value || null });
    try {
      await updateGuest(guestId, { table: value });
    } catch (error) {
      console.error('Error updating guest table:', error);
    } finally {
      invalidateAll();
    }
  }, [optimisticUpdateGuest, invalidateAll]);

  const duplicateGroups = data?.duplicateGroups ?? [];

  const handleDismissDuplicates = useCallback(async () => {
    setIsDismissingDuplicates(true);
    try {
      await dismissDuplicateAlerts();
      invalidateAll();
    } catch (error) {
      console.error('Error dismissing duplicate alerts:', error);
    } finally {
      setIsDismissingDuplicates(false);
    }
  }, [invalidateAll]);

  return {
    guests,
    customQuestions,
    visibleQuestions,
    isLoading,
    duplicateGroups,
    isDismissingDuplicates,
    handleDismissDuplicates,
    searchQuery,
    handleSearch,
    clearSearch,
    activeFilters,
    activeFilterCount,
    handleFilterChange,
    clearAllFilters,
    sortConfig,
    handleSort,
    isQuestionVisible,
    toggleQuestionColumn,
    hideAllColumns,
    showAllColumns,
    selectedIds,
    isAllSelected,
    toggleAll,
    toggleSelection,
    showFilterModal,
    setShowFilterModal,
    filterPosition,
    filterButtonRef,
    filterDropdownRef,
    showColumnModal,
    setShowColumnModal,
    columnPosition,
    columnButtonRef,
    columnDropdownRef,
    statusDropdown,
    statusDropdownRef,
    statusSearch,
    setStatusSearch,
    toggleStatusDropdown,
    handleStatusChange,
    isUpdatingStatus,
    submissionsDropdown,
    submissionsDropdownRef,
    toggleSubmissionsDropdown,
    deleteConfirmId,
    setDeleteConfirmId,
    handleDelete,
    isDeleting,
    deleteDialogRef,
    expandedGuestIds,
    toggleGuestExpand,
    buildHref,
    clearSelection,
    showBulkDeleteConfirm,
    setShowBulkDeleteConfirm,
    handleBulkDelete,
    isBulkDeleting,
    bulkDeleteDialogRef,
    editingCell,
    startEditing,
    cancelEditing,
    handleInlineEdit,
    handleInlineMenuChange,
    menuDropdown,
    setMenuDropdown,
    openMenuDropdown,
    handleInlineTableEdit,
    handleInlineCustomAnswerEdit,
  };
}
