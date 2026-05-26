export function formatEventDate(start, end) {
  if (!start) return '';
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : startDate;

  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const startStr = startDate.toLocaleDateString('en-GB', options);
  const endStr = endDate.toLocaleDateString('en-GB', options);

  if (startStr === endStr) {
    return startStr;
  } else {
    // If same month and year, we could abbreviate, but let's keep it simple as requested
    return `${startStr} - ${endStr}`;
  }
}
