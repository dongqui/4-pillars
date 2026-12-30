/**
 * 사이트의 정식 주소. 검색 엔진에 내는 값(canonical·hreflang·사이트맵)이 여기서 나온다.
 *
 * apex(project-saju.com)는 www 로 308 이라 정식 주소는 www 다 — canonical 이 리디렉션을
 * 가리키면 검색 엔진이 한 번 더 따라가야 한다. `APP_ORIGIN`(OAuth 리디렉션·CSRF 대조용 env)과
 * 따로 두는 이유: 그쪽은 배포 환경마다 다르고 로컬에서는 localhost 인데, 검색에 내는 주소는
 * 어디서 빌드하든 운영 주소 하나여야 한다.
 */
export const SITE_URL = "https://www.project-saju.com";
