// "This term" on /about and the homepage. Update each term.
// mode: what the term is (study term, co-op work term…). take: one honest line per course.
export const TERM = {
  label: 'Winter 2027',
  mode: 'Co-op work term',
  note: 'Working full-time this term, with one course alongside it.',
  courses: [
    { code: 'CMPUT 291', name: 'Introduction to File and Database Management' },
  ] as { code?: string; name: string; take?: string }[],
};
