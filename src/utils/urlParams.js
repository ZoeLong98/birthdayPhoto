/**
 * Parse birthday card URL parameters
 * Example: /?name=Alice&age=25&birthday=2001-05-12
 */
export function getBirthdayParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    name: params.get('name') || 'Friend',
    age: params.get('age') ? parseInt(params.get('age')) : null,
    birthday: params.get('birthday') || null,
  };
}
