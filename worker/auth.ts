/**
 * 계정 보안 도우미 (WebCrypto만 쓴다: Cloudflare Workers·Node 둘 다 돌아간다).
 * 비밀번호는 PBKDF2-SHA256 + 사용자별 솔트로 바꿔 저장하고 원문은 남기지 않는다.
 * 로그인 토큰은 브라우저에 원문, 서버에는 SHA-256만 둔다(DB가 새도 토큰을 쓸 수 없게).
 */
const enc = new TextEncoder();

/** Workers의 PBKDF2 반복 상한이 100000이다 */
export const PBKDF2_ITER = 100_000;

export function toHex(buf: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function randomHex(bytes: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

export async function hashPassword(password: string, saltHex: string, iterations = PBKDF2_ITER): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256);
  return toHex(bits);
}

export async function sha256Hex(s: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
}

/** 길이가 같으면 끝까지 비교한다 (비교 시간으로 값을 알아내지 못하게) */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** 아이디: 글자(한글 포함)·숫자·밑줄 2~12자 */
export function validName(name: unknown): name is string {
  return typeof name === 'string' && /^[\p{L}\p{N}_]{2,12}$/u.test(name);
}

/** 비밀번호: 4~64자 (사용자 결정) */
export function validPassword(pw: unknown): pw is string {
  return typeof pw === 'string' && pw.length >= 4 && pw.length <= 64;
}

/** 대소문자만 다른 아이디는 같은 계정으로 본다 */
export function nameKey(name: string): string {
  return name.normalize('NFC').toLowerCase();
}
