import i18next from "i18next";

// Format date for date divider
export const formatDateForDivider = (ts: number): string => {
  const date = new Date(ts);
  const now = new Date();

  if (isNaN(date.getTime())) return '';

  // Check if same day
  if (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  ) {
    return i18next.t('chat.today');
  }

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return i18next.t('chat.yesterday');
  }

  // Format as "Day, DD Month YYYY" (e.g., "Monday, 14 August 2025")
  return date.toLocaleDateString(i18next.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

// Get date key for grouping (YYYY-MM-DD format)
export const getDateKey = (ts: number): string => {
  const date = new Date(ts);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

