'use client';

import { useTranslations } from 'next-intl';
import { SortIcon } from './guest-table-cells';
import { GuestTableToolbar } from './guest-table-toolbar';
import { GuestFilterDropdown } from './guest-filter-dropdown';
import { GuestColumnSelector } from './guest-column-selector';
import { GuestStatusDropdown } from './guest-status-dropdown';
import { GuestCompanionsDropdown } from './guest-companions-dropdown';
import { GuestDeleteDialog } from './guest-delete-dialog';
import { GuestBulkActionBar } from './guest-bulk-action-bar';
import { InlineMenuSelect } from './inline-menu-select';
import { GuestTableRow, GuestTableSkeleton } from './guest-table-row';
import { DuplicateAlertBanner } from './duplicate-alert-banner';
import { useGuestTable } from './use-guest-table';
import type { GuestSortKey } from '@/hooks/use-guests';

const SORTABLE_COLUMNS_1: { key: GuestSortKey; labelKey: string; className: string }[] = [
  { key: 'attendanceStatus', labelKey: 'table.attendance', className: 'min-w-[130px]' },
];

const STATIC_COLUMNS: { labelKey: string; className: string }[] = [
  { labelKey: 'table.rsvp', className: 'min-w-[120px]' },
];

const SORTABLE_COLUMNS_2: { key: GuestSortKey; labelKey: string; className: string }[] = [
  { key: 'table', labelKey: 'table.table', className: 'min-w-[110px]' },
  { key: 'menu', labelKey: 'table.menu', className: 'min-w-[120px]' },
  { key: 'category', labelKey: 'table.infos', className: 'min-w-[130px]' },
];

export function GuestTable() {
  const t = useTranslations('guests');
  const table = useGuestTable();

  function renderSortableHeader(key: GuestSortKey, labelKey: string, className: string) {
    return (
      <th key={key} className={`${className} font-normal text-xs text-black/40 p-0`}>
        <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => table.handleSort(key)}>
          {t(labelKey)}
          <SortIcon columnKey={key} sortConfig={table.sortConfig} />
        </button>
      </th>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-[#E5DFD1] bg-[#FFFCF5] p-5 flex flex-col gap-3" style={{ viewTransitionName: "guest-table" }}>
        <GuestTableToolbar
          searchQuery={table.searchQuery}
          onSearch={table.handleSearch}
          onClearSearch={table.clearSearch}
          filterButtonRef={table.filterButtonRef}
          showFilterModal={table.showFilterModal}
          onToggleFilter={() => table.setShowFilterModal(!table.showFilterModal)}
          activeFilterCount={table.activeFilterCount}
          columnButtonRef={table.columnButtonRef}
          showColumnModal={table.showColumnModal}
          onToggleColumn={() => table.setShowColumnModal(!table.showColumnModal)}
          customQuestions={table.customQuestions}
          visibleQuestions={table.visibleQuestions}
        />

        {!table.dismissedDuplicateAlert && table.duplicateGroups.length > 0 && (
          <DuplicateAlertBanner
            duplicateGroups={table.duplicateGroups}
            guests={table.guests}
            onDismiss={table.dismissDuplicateAlert}
          />
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/20">
                <th className="min-w-[36px] w-[36px] px-2 py-2 font-normal sticky left-0 z-10 bg-[#FFFCF5]">
                  <button
                    type="button"
                    className={`flex h-4 w-4 items-center justify-center rounded ${table.isAllSelected ? 'bg-black' : 'border border-black/20'}`}
                    onClick={table.toggleAll}
                    aria-label={table.isAllSelected ? 'Deselect all' : 'Select all'}
                  >
                    {table.isAllSelected && <span className="material-symbols-outlined text-[12px] text-white">check</span>}
                  </button>
                </th>
                <th className="whitespace-nowrap font-normal text-xs text-black/40 p-0 sticky left-[36px] z-10 bg-[#FFFCF5]" style={{ boxShadow: '4px 0 8px -4px rgba(0,0,0,0.06)' }}>
                  <button type="button" className="flex w-full items-center gap-1 px-3 py-2 select-none hover:text-black/60 transition-colors" onClick={() => table.handleSort('name')}>
                    {t('table.name')}
                    <SortIcon columnKey="name" sortConfig={table.sortConfig} />
                  </button>
                </th>
                {SORTABLE_COLUMNS_1.map(col => renderSortableHeader(col.key, col.labelKey, col.className))}
                {STATIC_COLUMNS.map(col => (
                  <th key={col.labelKey} className={`${col.className} font-normal text-xs text-black/40 px-3 py-2`}>
                    {t(col.labelKey)}
                  </th>
                ))}
                {SORTABLE_COLUMNS_2.map(col => renderSortableHeader(col.key, col.labelKey, col.className))}
                <th className="min-w-[160px] font-normal text-xs text-black/40 px-3 py-2">
                  {t('table.family')}
                </th>
                {table.visibleQuestions.map((question) => (
                  <th key={question.id} className="min-w-[140px] font-normal text-xs text-black/40 px-3 py-2">
                    <span className="truncate block" title={question.label}>{question.label}</span>
                  </th>
                ))}
                <th className="min-w-[44px] w-[44px] px-2 py-2 font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {table.isLoading ? (
                <GuestTableSkeleton visibleQuestions={table.visibleQuestions} />
              ) : table.guests.map((guest) => (
                <GuestTableRow
                  key={guest.id}
                  guest={guest}
                  isSelected={table.selectedIds.has(guest.id)}
                  isExpanded={table.expandedGuestIds.has(guest.id)}
                  visibleQuestions={table.visibleQuestions}
                  statusDropdownGuestId={table.statusDropdown?.guestId ?? null}
                  companionsDropdownGuestId={table.companionsDropdown?.guestId ?? null}
                  editingCell={table.editingCell}
                  menuDropdownGuestId={table.menuDropdown?.guestId ?? null}
                  onToggleSelection={table.toggleSelection}
                  onToggleExpand={table.toggleGuestExpand}
                  onOpenStatusDropdown={table.toggleStatusDropdown}
                  onOpenCompanionsDropdown={table.toggleCompanionsDropdown}
                  onRequestDelete={table.setDeleteConfirmId}
                  buildHref={table.buildHref}
                  onStartEditing={table.startEditing}
                  onCancelEditing={table.cancelEditing}
                  onInlineEdit={table.handleInlineEdit}
                  onInlineTableEdit={table.handleInlineTableEdit}
                  onOpenMenuDropdown={table.openMenuDropdown}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {table.showFilterModal && (
        <GuestFilterDropdown
          position={table.filterPosition}
          activeFilters={table.activeFilters}
          onFilterChange={table.handleFilterChange}
          onClearAll={table.clearAllFilters}
          onClose={() => table.setShowFilterModal(false)}
          dropdownRef={table.filterDropdownRef}
        />
      )}

      {table.showColumnModal && (
        <GuestColumnSelector
          position={table.columnPosition}
          customQuestions={table.customQuestions}
          visibleQuestions={table.visibleQuestions}
          isQuestionVisible={table.isQuestionVisible}
          onToggle={table.toggleQuestionColumn}
          onHideAll={table.hideAllColumns}
          onShowAll={table.showAllColumns}
          onClose={() => table.setShowColumnModal(false)}
          dropdownRef={table.columnDropdownRef}
        />
      )}

      {table.statusDropdown && (
        <GuestStatusDropdown
          guestId={table.statusDropdown.guestId}
          position={table.statusDropdown.position}
          currentStatus={table.statusDropdown.currentStatus}
          statusSearch={table.statusSearch}
          onSearchChange={table.setStatusSearch}
          onStatusChange={table.handleStatusChange}
          isUpdating={table.isUpdatingStatus}
          dropdownRef={table.statusDropdownRef}
        />
      )}

      {table.companionsDropdown && (
        <GuestCompanionsDropdown
          position={table.companionsDropdown.position}
          plusOneName={table.companionsDropdown.plusOneName}
          childGuests={table.companionsDropdown.children}
          dropdownRef={table.companionsDropdownRef}
        />
      )}

      {table.menuDropdown && (
        <InlineMenuSelect
          position={table.menuDropdown.position}
          currentMenuId={table.menuDropdown.currentMenuId}
          currentMenuName={table.menuDropdown.currentMenuName}
          onSelect={(menuId, menuName) => table.handleInlineMenuChange(table.menuDropdown!.guestId, menuId, menuName)}
          onClose={() => table.setMenuDropdown(null)}
        />
      )}

      {table.deleteConfirmId !== null && (
        <GuestDeleteDialog
          onClose={() => table.setDeleteConfirmId(null)}
          onConfirm={() => table.handleDelete(table.deleteConfirmId!)}
          isDeleting={table.isDeleting}
          dialogRef={table.deleteDialogRef}
        />
      )}

      {table.selectedIds.size > 0 && !table.showBulkDeleteConfirm && (
        <GuestBulkActionBar
          count={table.selectedIds.size}
          onDelete={() => table.setShowBulkDeleteConfirm(true)}
          onClear={table.clearSelection}
        />
      )}

      {table.showBulkDeleteConfirm && (
        <GuestDeleteDialog
          onClose={() => table.setShowBulkDeleteConfirm(false)}
          onConfirm={table.handleBulkDelete}
          isDeleting={table.isBulkDeleting}
          dialogRef={table.bulkDeleteDialogRef}
          count={table.selectedIds.size}
        />
      )}
    </>
  );
}
