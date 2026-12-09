"use server";

import { cancelWithdrawal, requestWithdrawal } from "@/features/auth/api/withdrawal-api";
import type { WithdrawalResult } from "@/features/auth/types/account";
import { ApiError } from "@/lib/api/server-api-client";

const COMMON_ERROR_MESSAGE = "잠시 후 다시 시도해 주세요.";

function logError(label: string, error: unknown) {
  // 서버 터미널에만 남깁니다. (토큰·서버 주소는 남기지 않음)
  console.error(
    label,
    error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
  );
}

/** 회원 탈퇴 신청. 성공하면 계정이 탈퇴 대기가 되고, 화면은 탈퇴 대기 안내로 이동합니다. */
export async function requestWithdrawalAction(): Promise<WithdrawalResult> {
  try {
    await requestWithdrawal();
    return { ok: true };
  } catch (error) {
    logError("[auth] 탈퇴를 신청하지 못했습니다.", error);
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, message: "로그인이 끝났어요. 다시 로그인해 주세요." };
    }
    if (error instanceof ApiError && error.code === "INVALID_ACCOUNT_STATUS") {
      return { ok: false, message: "지금 계정 상태에서는 탈퇴를 신청할 수 없어요." };
    }
    return { ok: false, message: `탈퇴 신청을 하지 못했어요. ${COMMON_ERROR_MESSAGE}` };
  }
}

/** 탈퇴 신청 취소. 유예 기간(7일) 안에만 됩니다. 성공하면 계정이 다시 ACTIVE가 됩니다. */
export async function cancelWithdrawalAction(): Promise<WithdrawalResult> {
  try {
    await cancelWithdrawal();
    return { ok: true };
  } catch (error) {
    logError("[auth] 탈퇴 신청을 취소하지 못했습니다.", error);
    if (error instanceof ApiError && error.status === 401) {
      return { ok: false, message: "로그인이 끝났어요. 다시 로그인해 주세요." };
    }
    if (error instanceof ApiError && error.code === "INVALID_ACCOUNT_STATUS") {
      return { ok: false, message: "취소할 탈퇴 신청이 없거나 취소할 수 있는 기간이 지났어요." };
    }
    return { ok: false, message: `탈퇴 신청을 취소하지 못했어요. ${COMMON_ERROR_MESSAGE}` };
  }
}
