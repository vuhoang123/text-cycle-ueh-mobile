export type User = { id: number; name: string; email: string; role: 'student' | 'admin' };
export type Book = {
  id: number; code: string; title: string; author: string | null; publisher: string | null;
  year: number | null; isbn: string | null; condition: string; description: string | null;
  status: string; rejection_reason: string | null; is_lendable: boolean; is_available: boolean; condition_photos: { id: string; url: string }[];
  is_holder: boolean; is_contributor: boolean; images: Record<'cover' | 'copyright' | 'condition', string | null>;
  contributor: { id: number | null; name: string | null; student_code: string | null } | null;
  location: { type: 'student' | 'hub'; name: string | null; campus: string | null; detail: string | null; contact: string | null; opens_at: string | null; closes_at: string | null };
  reservation_id: number | null; reserved_until: string | null; reserved_by_me: boolean;
  qr_state: 'missing' | 'generated' | 'applied'; created_at: string; applied_at: string | null; received_at: string | null; updated_at: string;
};
export type Reservation = { id: number; book_id: number; title: string; code: string; starts_at: string; ends_at: string; expires_at: string; status: string; pickup_location: string; cancellation_reason: string | null; cost: number; name?: string; student_code?: string; contact?: string };
export type Ledger = { id: number; amount: number; description: string; created_at: string; title?: string };
export type Profile = { user: User; student_code: string; contact: string | null; balance: number; semester: { code: string; ratio: number; ratio_confirmed: boolean }; holding: Book[]; contributions: Book[]; reservations: Reservation[]; ledger: Ledger[]; incoming: { id: number; title: string; name: string; contact: string; starts_at: string; ends_at: string }[] };
export type Hub = { id: number; name: string; campus: string; address: string; location: string; contact: string; opens_at: string; closes_at: string; is_active: boolean };
export type Student = { id: number; name: string; email: string; student_code: string; contact: string | null; balance: number; holding_count: number; is_active: boolean };
export type Locations = { campuses: string[]; hubs: Hub[] };
export type Page<T> = { data: T[]; meta: { current_page: number; last_page: number; total: number } };
export type Receipt = { book: Book; reservation: Reservation; balance: number; balance_after: number; can_confirm: boolean };
