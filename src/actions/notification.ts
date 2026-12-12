"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { NOTICE_BOARD_CODE, getPost } from "@/features/community/api/community-api";
import {
  getMyNotifications,
  getUnreadNotificationCount,
  readAllNotifications,
  readNotification,
} from "@/features/notification/api/notification-api";
import type {
  NotificationItem,
  OpenNotificationResult,
} from "@/features/notification/types/notification";
import { getMyReviews } from "@/features/review/api/review-api";
import { ApiError } from "@/lib/api/server-api-client";
import { getAccessToken } from "@/lib/auth/auth-cookies";

/** 후기 게시판 코드. 후기는 사찰 후기 상세에서 봅니다. */
const REVIEW_BOARD_CODE = "REVIEW";
const NOTIFICATIONS_PATH = "/mypage/notifications";

/** 서버 터미널에만 남깁니다. (서버 주소·알림 번호는 남기지 않음) */
function logFailure(label: string, error: unknown) {
  console.error(
    `[notification] ${label}`,
    error instanceof ApiError
      ? { status: error.status, code: error.code }
      : { name: (error as Error)?.name },
  );
}

/** 헤더 알림 숫자. 로그인하지 않았거나 불러오지 못하면 null (숫자를 숨김) */
export async function getUnreadNotificationCountAction(): Promise<number | null> {
  if (!(await getAccessToken())) {
    return null;
  }
  try {
    return await getUnreadNotificationCount();
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) {
      logFailure("안 읽은 알림 수를 불러오지 못했습니다.", error);
    }
    return null;
  }
}

/** 알림 창에 보여 줄 최근 알림 개수 */
const RECENT_SIZE = 10;

/** 헤더 알림 창: 최근 알림 10개. 로그인하지 않았거나 불러오지 못하면 null */
export async function getRecentNotificationsAction(): Promise<NotificationItem[] | null> {
  if (!(await getAccessToken())) {
    return null;
  }
  try {
    return (await getMyNotifications(0, RECENT_SIZE)).content;
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) {
      logFailure("최근 알림을 불러오지 못했습니다.", error);
    }
    return null;
  }
}

/** 댓글 알림의 글 위치. 후기는 사찰 후기 상세, 공지는 공지 상세, 나머지는 커뮤니티 글 상세 */
async function resolvePostHref(postUuid: string): Promise<OpenNotificationResult> {
  const post = await getPost(postUuid).catch((error: unknown) => {
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return { postUuid, viewable: false as const };
    }
    throw error;
  });
  if (!post.viewable) {
    return { ok: false, message: "삭제되었거나 볼 수 없는 글이에요." };
  }
  if (post.boardCode === REVIEW_BOARD_CODE) {
    // 글 상세에는 사찰 정보가 없어서, 내가 쓴 후기에서 사찰을 찾습니다.
    const review = (await getMyReviews()).find((item) => item.postUuid === postUuid);
    return review
      ? {
          ok: true,
          href: `/temples/${encodeURIComponent(review.templeUuid)}/reviews/${encodeURIComponent(postUuid)}`,
        }
      : { ok: false, message: "후기 위치를 찾지 못했어요. 사찰 상세의 후기에서 확인해 주세요." };
  }
  if (post.boardCode === NOTICE_BOARD_CODE) {
    return { ok: true, href: `/community/notices/${encodeURIComponent(postUuid)}` };
  }
  return { ok: true, href: `/community/${encodeURIComponent(postUuid)}` };
}

async function resolveHref(notification: NotificationItem): Promise<OpenNotificationResult> {
  const uuid = notification.targetUuid ? encodeURIComponent(notification.targetUuid) : null;
  switch (notification.targetType) {
    case "BOOKING":
      return { ok: true, href: uuid ? `/mypage?booking=${uuid}` : "/mypage" };
    case "REFUND":
      // 환불 알림은 환불 번호만 줘서 어느 예약인지 알 수 없어 예약 내역 목록으로 갑니다.
      return { ok: true, href: "/mypage" };
    case "TEMPLE":
      return uuid
        ? { ok: true, href: `/temples/${uuid}` }
        : { ok: false, message: "이동할 화면이 없는 알림이에요." };
    case "PROGRAM":
      return uuid
        ? { ok: true, href: `/programs/${uuid}` }
        : { ok: false, message: "이동할 화면이 없는 알림이에요." };
    case "POST":
      return notification.targetUuid
        ? resolvePostHref(notification.targetUuid)
        : { ok: false, message: "이동할 화면이 없는 알림이에요." };
    default:
      return { ok: false, message: "이동할 화면이 없는 알림이에요." };
  }
}

/**
 * 알림을 읽음으로 바꾸고 갈 곳을 돌려줍니다.
 * 갈 곳은 백엔드가 준 내 알림의 대상으로만 정합니다. (화면에서 넘긴 주소를 쓰지 않음)
 */
export async function openNotificationAction(
  notificationUuid: unknown,
): Promise<OpenNotificationResult> {
  const parsed = z.uuid().safeParse(notificationUuid);
  if (!parsed.success) {
    return { ok: false, message: "알림을 찾을 수 없어요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 끝났어요. 다시 로그인해 주세요." };
  }

  try {
    const notification = await readNotification(parsed.data);
    revalidatePath(NOTIFICATIONS_PATH);
    return await resolveHref(notification);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return { ok: false, message: "알림을 찾을 수 없어요." };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, message: "로그인이 끝났어요. 다시 로그인해 주세요." };
    }
    logFailure("알림을 열지 못했습니다.", error);
    return { ok: false, message: "알림을 열지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/** 모든 알림 읽음 */
export async function readAllNotificationsAction(): Promise<{ ok: boolean; message?: string }> {
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 끝났어요. 다시 로그인해 주세요." };
  }
  try {
    await readAllNotifications();
    revalidatePath(NOTIFICATIONS_PATH);
    return { ok: true };
  } catch (error) {
    logFailure("알림을 모두 읽음으로 바꾸지 못했습니다.", error);
    return { ok: false, message: "모두 읽음으로 바꾸지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
