/**
 * Feeds the "Next up" panel on the Youth Group page.
 *
 * This is a reference copy. The live version runs in Google Apps Script
 * (script.google.com) as a web app: Execute as "Me", access "Anyone".
 * It returns only the next public event's title, time and location. No API key.
 */
const CALENDAR_ID = 'c_a3cc536a798dad59d059233f07be2e68e6db9206a481a94c225843ede7239f59@group.calendar.google.com';

function doGet() {
  const cache = CacheService.getScriptCache();
  let body = cache.get('next');
  if (!body) {
    body = JSON.stringify({ items: nextEvent_() });
    cache.put('next', body, 300); // changes show up within 5 minutes
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function nextEvent_() {
  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const hidden = [CalendarApp.Visibility.PRIVATE, CalendarApp.Visibility.CONFIDENTIAL];
  const event = CalendarApp.getCalendarById(CALENDAR_ID)
    .getEvents(now, nextYear)
    .filter(e => !hidden.includes(e.getVisibility()))
    .sort((a, b) => a.getStartTime() - b.getStartTime())[0];
  if (!event) return [];

  const when = event.isAllDayEvent()
    ? { start: { date: Utilities.formatDate(event.getAllDayStartDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd') } }
    : { start: { dateTime: event.getStartTime().toISOString() }, end: { dateTime: event.getEndTime().toISOString() } };
  return [Object.assign({ summary: event.getTitle(), location: event.getLocation() }, when)];
}
