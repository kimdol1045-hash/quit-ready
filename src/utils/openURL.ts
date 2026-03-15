/**
 * 외부 URL을 토스 앱 기본 브라우저 또는 연결된 앱에서 열기
 * 토스 환경이 아니면 window.open 폴백
 */
export async function openExternalURL(url: string): Promise<void> {
  try {
    const { openURL } = await import('@apps-in-toss/web-framework');
    await openURL(url);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
