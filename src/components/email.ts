// Keeps the email address out of the page's code, where spam robots look for it.
// The page carries it backwards and encoded, and the browser puts it back together.

export const hide = (email: string) => btoa([...email].reverse().join(''));
const show = (hidden: string) => [...atob(hidden)].reverse().join('');

/** Turns every link with data-mail into an email link. data-mail is the subject. */
export function fillEmailLinks() {
  const email = show(document.documentElement.dataset.email!);
  document.querySelectorAll<HTMLAnchorElement>('a[data-mail]').forEach((link) => {
    link.href = `mailto:${email}?subject=${encodeURIComponent(link.dataset.mail!)}`;
    link.dataset.print = email;
  });
}
