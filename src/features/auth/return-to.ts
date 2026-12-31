const allowed = /^\/(?:profile|settings|matches|my-listings|my-rentals|offers|notifications|moderation(?:\/disputes)?|agreements\/[A-Za-z0-9_-]+|messages(?:\/[A-Za-z0-9_-]+)?|create\/(?:barter|request|rental)|listing\/[A-Za-z0-9_-]+(?:\?action=(?:offer|rental|conversation))?)$/;

export function safeReturnTo(value:unknown):string {
  return typeof value==='string' && allowed.test(value) ? value : '/';
}
