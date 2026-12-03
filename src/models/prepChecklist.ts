export type ChecklistTabId = 'hospital' | 'newborn';

export type DeliveryModeFilter = 'all' | 'normal' | 'c-section';

export type DeliveryApplicability = 'both' | 'normal' | 'c-section';

export type ItemStatusFilter = 'all' | 'remaining' | 'essentials' | 'packed';

export type ChecklistCategoryId =
  | 'docs'
  | 'mom'
  | 'partner'
  | 'baby'
  | 'last-minute'
  | 'sleep'
  | 'travel'
  | 'feeding'
  | 'diapering'
  | 'bath-care'
  | 'home-recovery';

export interface ChecklistCategoryMeta {
  id: ChecklistCategoryId;
  tab: ChecklistTabId;
  title: string;
  subtitle: string;
  accent: 'teal' | 'emerald' | 'amber' | 'sky' | 'indigo' | 'violet';
  recommendedBy: string;
}

export interface PrepChecklistItem {
  id: string;
  categoryId: ChecklistCategoryId;
  label: string;
  quantity?: string;
  note?: string;
  essential: boolean;
  deliveryType: DeliveryApplicability;
  isCustom?: boolean;
}

export interface CustomChecklistItem {
  id: string;
  categoryId: ChecklistCategoryId;
  label: string;
  quantity?: string;
  note?: string;
  essential: boolean;
  createdAt: number;
}

export interface PrepChecklistDoc {
  packedIds: string[];
  hiddenIds: string[];
  customItems: CustomChecklistItem[];
  deliveryFilter: DeliveryModeFilter;
  updatedAt: number;
}

export const MAX_ITEM_LABEL_LENGTH = 80;
export const MAX_ITEM_QUANTITY_LENGTH = 20;
export const MAX_ITEM_NOTE_LENGTH = 160;
export const MAX_CUSTOM_ITEMS = 80;

const SAFE_ID_REGEX = /^[A-Za-z0-9_-]{1,128}$/;
const CUSTOM_ITEM_ID_REGEX = /^custom_[A-Za-z0-9_-]{4,80}$/;
const DISALLOWED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_DELIVERY_FILTERS: ReadonlySet<string> = new Set(['all', 'normal', 'c-section']);

/**
 * Strips ASCII and C1 control characters while preserving normal Unicode text.
 */
const stripControlChars = (input: string): string => {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if ((code >= 0 && code <= 31) || (code >= 127 && code <= 159)) {
      out += ' ';
    } else {
      out += input[i];
    }
  }
  return out;
};

export const isSafeFirestoreId = (value: string | undefined | null): value is string => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return SAFE_ID_REGEX.test(trimmed) && !DISALLOWED_KEYS.has(trimmed);
};

export const sanitizeChecklistText = (raw: unknown, maxLength: number): string => {
  if (typeof raw !== 'string') return '';
  return stripControlChars(raw).replace(/\s+/g, ' ').trim().slice(0, maxLength);
};

export const createEmptyChecklistDoc = (): PrepChecklistDoc => ({
  packedIds: [],
  hiddenIds: [],
  customItems: [],
  deliveryFilter: 'all',
  updatedAt: 0,
});

/**
 * Generates a collision-resistant custom item ID using OS-backed Web Crypto CSPRNG.
 */
export const createSafeCustomItemId = (): string => {
  if (typeof crypto !== 'undefined') {
    if (typeof crypto.randomUUID === 'function') {
      return `custom_${crypto.randomUUID().replace(/-/g, '')}`;
    }
    if (typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(12);
      crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `custom_${hex}`;
    }
  }
  return `custom_${Date.now().toString(36)}`;
};

export interface CreateCustomItemInput {
  categoryId: string;
  label: string;
  quantity?: string;
  note?: string;
  essential?: boolean;
}

/**
 * Validates and builds a sanitized custom checklist item. Returns null if invalid.
 */
export const createCustomChecklistItem = (
  input: CreateCustomItemInput,
  allowedCategoryIds: ReadonlySet<string>,
): CustomChecklistItem | null => {
  if (!allowedCategoryIds.has(input.categoryId)) return null;

  const label = sanitizeChecklistText(input.label, MAX_ITEM_LABEL_LENGTH);
  if (label.length < 2) return null;

  const quantity = sanitizeChecklistText(input.quantity ?? '', MAX_ITEM_QUANTITY_LENGTH);
  const note = sanitizeChecklistText(input.note ?? '', MAX_ITEM_NOTE_LENGTH);

  const item: CustomChecklistItem = {
    id: createSafeCustomItemId(),
    categoryId: input.categoryId as ChecklistCategoryId,
    label,
    essential: Boolean(input.essential),
    createdAt: Date.now(),
  };

  if (quantity) item.quantity = quantity;
  if (note) item.note = note;

  return item;
};

/**
 * Defensively validates untrusted Firestore document data against strict
 * allow-lists, lengths, and types before exposing it to React state.
 */
export const sanitizeChecklistDoc = (
  raw: unknown,
  allowedBuiltInIds: ReadonlySet<string>,
  allowedCategoryIds: ReadonlySet<string>,
): PrepChecklistDoc => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return createEmptyChecklistDoc();
  }

  const record = raw as Record<string, unknown>;

  // 1. Validate custom items first so packedIds can allow-list valid custom IDs.
  const customItems: CustomChecklistItem[] = [];
  const seenCustomIds = new Set<string>();
  if (Array.isArray(record.customItems)) {
    for (const entry of record.customItems) {
      if (customItems.length >= MAX_CUSTOM_ITEMS) break;
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) continue;
      const obj = entry as Record<string, unknown>;

      if (typeof obj.id !== 'string' || !CUSTOM_ITEM_ID_REGEX.test(obj.id)) continue;
      if (DISALLOWED_KEYS.has(obj.id) || seenCustomIds.has(obj.id)) continue;
      if (typeof obj.categoryId !== 'string' || !allowedCategoryIds.has(obj.categoryId)) continue;

      const label = sanitizeChecklistText(obj.label, MAX_ITEM_LABEL_LENGTH);
      if (label.length < 1) continue;

      const quantity = sanitizeChecklistText(obj.quantity, MAX_ITEM_QUANTITY_LENGTH);
      const note = sanitizeChecklistText(obj.note, MAX_ITEM_NOTE_LENGTH);
      const createdAt =
        typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt) && obj.createdAt > 0
          ? obj.createdAt
          : 0;

      const cleanItem: CustomChecklistItem = {
        id: obj.id,
        categoryId: obj.categoryId as ChecklistCategoryId,
        label,
        essential: Boolean(obj.essential),
        createdAt,
      };
      if (quantity) cleanItem.quantity = quantity;
      if (note) cleanItem.note = note;

      seenCustomIds.add(obj.id);
      customItems.push(cleanItem);
    }
  }

  // 2. Validate packedIds against built-in IDs + valid custom IDs.
  const packedSet = new Set<string>();
  if (Array.isArray(record.packedIds)) {
    for (const entry of record.packedIds) {
      if (
        typeof entry === 'string' &&
        !DISALLOWED_KEYS.has(entry) &&
        (allowedBuiltInIds.has(entry) || seenCustomIds.has(entry))
      ) {
        packedSet.add(entry);
      }
    }
  }

  // 3. Validate hiddenIds strictly against built-in IDs.
  const hiddenSet = new Set<string>();
  if (Array.isArray(record.hiddenIds)) {
    for (const entry of record.hiddenIds) {
      if (
        typeof entry === 'string' &&
        !DISALLOWED_KEYS.has(entry) &&
        allowedBuiltInIds.has(entry)
      ) {
        hiddenSet.add(entry);
      }
    }
  }

  // 4. Validate delivery filter against allow-list.
  const deliveryFilter: DeliveryModeFilter =
    typeof record.deliveryFilter === 'string' && VALID_DELIVERY_FILTERS.has(record.deliveryFilter)
      ? (record.deliveryFilter as DeliveryModeFilter)
      : 'all';

  const updatedAt =
    typeof record.updatedAt === 'number' &&
    Number.isFinite(record.updatedAt) &&
    record.updatedAt >= 0
      ? record.updatedAt
      : 0;

  return {
    packedIds: [...packedSet],
    hiddenIds: [...hiddenSet],
    customItems,
    deliveryFilter,
    updatedAt,
  };
};

export interface ExportSection {
  title: string;
  items: readonly PrepChecklistItem[];
}

/**
 * Formats remaining (or all) checklist items as plain text suitable for
 * WhatsApp, Messages, or Notes — never embeds raw HTML.
 */
export const buildPlainTextChecklistExport = (
  heading: string,
  sections: readonly ExportSection[],
  packedIds: ReadonlySet<string>,
  remainingOnly: boolean,
): string => {
  const safeHeading = sanitizeChecklistText(heading, 100);
  const lines: string[] = [safeHeading];
  let itemCount = 0;

  for (const section of sections) {
    const picked = remainingOnly
      ? section.items.filter((item) => !packedIds.has(item.id))
      : section.items;
    if (picked.length === 0) continue;

    lines.push('', `${sanitizeChecklistText(section.title, 60)}:`);
    for (const item of picked) {
      const box = packedIds.has(item.id) ? '[x]' : '[ ]';
      const qty = item.quantity ? ` (${sanitizeChecklistText(item.quantity, 20)})` : '';
      const label = sanitizeChecklistText(item.label, MAX_ITEM_LABEL_LENGTH);
      lines.push(`${box} ${label}${qty}`);
      itemCount++;
    }
  }

  if (itemCount === 0) {
    lines.push('', 'Everything is checked off and ready!');
  }

  return lines.join('\n');
};
