import { SESSION_COOKIE, sessionTokenFrom } from './session-cookie';

describe('Jeton de session (cookie httpOnly ou en-tête Bearer)', () => {
  it('lit le cookie de session parmi les autres cookies', () => {
    expect(
      sessionTokenFrom({
        cookie: `theme=dark; ${SESSION_COOKIE}=abc.def.ghi; lang=fr`,
      }),
    ).toBe('abc.def.ghi');
  });

  it('donne la priorité à l’en-tête Bearer (Swagger, tests, clients de l’API)', () => {
    expect(
      sessionTokenFrom({
        authorization: 'Bearer from-header',
        cookie: `${SESSION_COOKIE}=from-cookie`,
      }),
    ).toBe('from-header');
  });

  it('ignore un cookie au nom proche et l’absence de jeton', () => {
    expect(sessionTokenFrom({ cookie: `x${SESSION_COOKIE}=nope` })).toBeNull();
    expect(sessionTokenFrom({ cookie: `${SESSION_COOKIE}=` })).toBeNull();
    expect(sessionTokenFrom({ authorization: 'Basic abc' })).toBeNull();
    expect(sessionTokenFrom({})).toBeNull();
  });

  it('ne plante pas sur un cookie mal encodé', () => {
    expect(
      sessionTokenFrom({ cookie: `${SESSION_COOKIE}=%E0%A4%A` }),
    ).toBeNull();
  });
});
