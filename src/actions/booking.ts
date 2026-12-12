"use server";

import { z } from "zod";
import { getAccessToken } from "@/lib/auth/auth-cookies";
import { ApiError } from "@/lib/api/server-api-client";
import { createBooking, getCreateBookingErrorMessage } from "@/features/booking/api/booking-api";
import { isProgramScheduleStarted } from "@/features/program/api/program-api";
import type { CreateBookingResult } from "@/features/booking/types/booking";

/** 백엔드 CreateBookingRequest 검증과 같은 규칙 (최종 검증은 백엔드) */
const PHONE_PATTERN = /^\d{10,11}$/;
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
const name = z.string().trim().min(2).max(20);
const gender = z.enum(["MALE", "FEMALE"]).optional();
const countryCode = z.string().regex(COUNTRY_CODE_PATTERN).optional();
const phone = z.string().regex(PHONE_PATTERN);
const email = z.email().max(255).optional();

const requestSchema = z
  .object({
    programUuid: z.guid(),
    scheduleUuid: z.guid(),
    adultCount: z.int().min(0),
    youthCount: z.int().min(0),
    contactName: name,
    contactPhone: phone,
    contactAge: z.int().min(0).optional(),
    contactGender: gender,
    contactCountryCode: countryCode,
    contactRegion: z.string().max(50).optional(),
    contactEmail: email,
    requestNote: z.string().max(200).optional(),
    participants: z.array(
      z.object({
        representative: z.boolean(),
        name,
        age: z.int().min(0),
        gender,
        countryCode,
        phone: phone.optional(),
        email,
        type: z.enum(["ADULT", "YOUTH"]),
      }),
    ),
    agreedTermsUuids: z.array(z.guid()),
  })
  .refine((request) => request.adultCount + request.youthCount >= 1)
  .refine(
    (request) =>
      request.participants.filter((p) => p.type === "ADULT").length === request.adultCount &&
      request.participants.filter((p) => p.type === "YOUTH").length === request.youthCount,
  )
  .refine((request) => request.participants.filter((p) => p.representative).length === 1);

const inputSchema = z.object({
  request: requestSchema,
  /** 같은 예약 시도 동안 화면이 한 번 만들어 계속 쓰는 값 (두 번 눌러도 예약 1개) */
  idempotencyKey: z.string().min(1).max(100),
});

/**
 * 예약 신청 → 결제대기 예약을 만들고 예약 번호(UUID)를 돌려줍니다.
 * 외부에서 직접 부를 수 있는 입구라서 입력과 로그인을 여기서 다시 확인합니다.
 * 개인정보가 담긴 요청이라 실패해도 입력값은 로그에 남기지 않습니다.
 */
export async function createBookingAction(input: unknown): Promise<CreateBookingResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "입력한 예약 정보를 다시 확인해 주세요." };
  }
  if (!(await getAccessToken())) {
    return { ok: false, message: "로그인이 필요해요. 로그인한 뒤 다시 예약해 주세요." };
  }

  // 화면을 오래 열어 둔 사이 회차가 시작했을 수 있어 한 번 더 확인합니다. (확인 실패 시 백엔드 판단에 맡김)
  const { programUuid, scheduleUuid } = parsed.data.request;
  const started = await isProgramScheduleStarted(programUuid, scheduleUuid).catch(() => false);
  if (started) {
    return {
      ok: false,
      message: "이미 시작한 회차라 예약할 수 없어요. 다른 날짜나 시간을 골라 주세요.",
    };
  }

  try {
    const booking = await createBooking(parsed.data.request, parsed.data.idempotencyKey);
    return { ok: true, bookingUuid: booking.bookingUuid };
  } catch (error) {
    // 서버 터미널에만 남깁니다. (입력값·서버 주소는 남기지 않음)
    console.error(
      "[booking] 예약을 신청하지 못했습니다.",
      error instanceof ApiError ? { status: error.status, code: error.code } : String(error),
    );
    return { ok: false, message: getCreateBookingErrorMessage(error) };
  }
}
