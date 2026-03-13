/**
 * CrawlerService.js
 * axios + node-html-parser 를 사용해 대상 URL 을 크롤링하고 새 게시글 감지
 */
import axios from 'axios';
import {parse} from 'node-html-parser';
import {getLastIds, updateLastIds, updateTarget} from './StorageService';

/**
 * 하나의 크롤링 대상을 스캔한다.
 * @param {Object} target  StorageService 의 target 객체
 * @returns {Array} 새로운 게시글 목록  [{id, title, url}]
 */
export async function scanTarget(target) {
  try {
    // 1) HTML 다운로드
    const response = await axios.get(target.url, {
      timeout: 15000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Android 14; Mobile) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
      },
    });

    const html = response.data;

    // 2) CSS 선택자로 행(row) 파싱
    const root = parse(html);
    const rows = root.querySelectorAll(target.selector);

    // 3) 각 행에서 게시글 ID / 제목 / URL 추출
    const posts = [];
    rows.forEach(row => {
      // 첫 번째 a 태그에서 링크 추출
      const link = row.querySelector('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      const title = link.text.trim();

      // href 에서 숫자 ID 추출 (예: /bbs/cs1/2119/788180/artclView.do -> 788180)
      const idMatch = href.match(/\/(\d+)\//g);
      const postId = idMatch ? idMatch[idMatch.length - 1].replace(/\//g, '') : href;

      if (!postId || !title) return;

      const fullUrl = href.startsWith('http')
        ? href
        : `https://${new URL(target.url).hostname}${href}`;

      posts.push({id: postId, title, url: fullUrl});
    });

    if (posts.length === 0) return [];

    // 4) 이전에 저장된 ID 목록과 비교 → 새 글만 반환
    const lastIds = await getLastIds();
    const knownIds = new Set(lastIds[target.id] || []);

    const newPosts = posts.filter(p => !knownIds.has(p.id));

    // 5) 최신 ID 목록 업데이트
    await updateLastIds(target.id, posts.map(p => p.id));

    // 6) 마지막 체크 시각 업데이트
    await updateTarget(target.id, {lastCheckedAt: new Date().toISOString()});

    return newPosts;
  } catch (error) {
    console.warn(`[CrawlerService] scanTarget failed for "${target.name}":`, error.message);
    return [];
  }
}

/**
 * 대상 하나를 "테스트 크롤" (새 글 감지 없이 전체 목록 반환)
 * AddTargetScreen 의 미리보기에 사용
 */
export async function previewTarget(url, selector) {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Android 14; Mobile) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
    },
  });

  const root = parse(response.data);
  const rows = root.querySelectorAll(selector);

  const posts = [];
  rows.forEach(row => {
    const link = row.querySelector('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const title = link.text.trim();
    const idMatch = href.match(/\/(\d+)\//g);
    const postId = idMatch ? idMatch[idMatch.length - 1].replace(/\//g, '') : href;
    if (!postId || !title) return;
    const fullUrl = href.startsWith('http')
      ? href
      : `https://${new URL(url).hostname}${href}`;
    posts.push({id: postId, title, url: fullUrl});
  });

  return posts;
}
