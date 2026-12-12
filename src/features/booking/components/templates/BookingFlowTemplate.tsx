"use client";

// 화면 상태 관리와 브라우저 이탈 이벤트 처리를 위한 React Hook
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createBookingAction } from "@/actions/booking";
import { preparePaymentAction } from "@/actions/payment";
import BookerInfoForm from "@/features/booking/components/organisms/BookerInfoForm";
import BookingSummary from "@/features/booking/components/organisms/BookingSummary";
// 예약 진행 단계 표시(2단계와 3단계 전환에 사용)
import BookingProgress from "@/features/booking/components/organisms/BookingProgress";
// 3단계 - 예약자와 참가자 정보를 읽기 전용으로 보여줌
import BookingReview from "../organisms/BookingReview";
// 3단계 - 결제수단 선택 UI를 표시
import PaymentMethodSelector from "../organisms/PaymentMethodSelector";
// 3단계 - 최종 결제 금액과 결제 버튼을 표시
import PaymentSummary from "../organisms/PaymentSummary";

import ParticipantTable from "@/features/booking/components/organisms/ParticipantTable";
import TermsAgreement from "@/features/booking/components/organisms/TermsAgreement";
import { tossPaymentErrorMessages, useTossPayment } from "@/features/booking/hooks/useTossPayment";

import type {
  BookerInfo,
  BookingPaymentMethod,
  BookingSelection,
  BookingTerm,
  MemberPrefill,
  ParticipantInfo,
  RefundRule,
} from "@/features/booking/types/booking";
import { toCreateBookingRequest } from "@/features/booking/utils/booking-request";
import {
  hasBookingErrors,
  toPhoneDigits,
  validateBooking,
  type BookerField,
  type BookingErrors,
} from "@/features/booking/utils/validate-booking";

// BookingFlowTemplate에서 사용하는 Props 타입
type BookingFlowTemplateProps = {
  selection: BookingSelection;
  terms: BookingTerm[];
  refundRules: RefundRule[];
  /** 숙박형이면 참가자 성별 필수 */
  genderRequired: boolean;
  /** "회원 정보로 채우기" 값. 못 불러왔으면 null (체크박스를 숨김) */
  memberPrefill: MemberPrefill | null;
};

type ParticipantInputField = "name" | "age" | "gender" | "countryCode" | "phone" | "email";

const emptyBooker: BookerInfo = {
  name: "",
  phone: "",
  age: "",
  gender: "",
  countryCode: "",
  region: "",
  email: "",
  requestNote: "",
};

/** "회원 정보로 채우기"를 해제할 때 비우는 칸 */
const emptyMemberPrefill: MemberPrefill = {
  name: "",
  phone: "",
  email: "",
  gender: "",
  countryCode: "",
};

/** 성인 먼저, 그다음 청소년 순서로 참가자 행을 만듭니다. */
function createParticipants(adultCount: number, youthCount: number): ParticipantInfo[] {
  const create = (type: ParticipantInfo["type"]): ParticipantInfo => ({
    type,
    name: "",
    age: "",
    gender: "",
    countryCode: "",
    phone: "",
    email: "",
  });

  return [
    ...Array.from({ length: adultCount }, () => create("ADULT")),
    ...Array.from({ length: youthCount }, () => create("YOUTH")),
  ];
}

const bookerFieldLabels: Record<BookerField, string> = {
  name: "예약자 이름",
  phone: "휴대전화",
  age: "예약자 나이",
  gender: "예약자 성별",
  email: "이메일",
};

const participantFieldLabels: Record<string, string> = {
  name: "이름",
  age: "나이",
  gender: "성별",
  phone: "휴대폰",
  email: "이메일",
};

/** 이전 단계로 돌아가는 보조 버튼 (2·3단계 같은 모양) */
const backActionClass =
  "inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm font-bold text-ink transition-colors hover:border-primary hover:bg-subtle";

// 예약 입력부터 결제 확인까지 전체 예약 흐름을 관리하는 Template
export default function BookingFlowTemplate({
  selection,
  terms,
  refundRules,
  genderRequired,
  memberPrefill,
}: BookingFlowTemplateProps) {
  const [booker, setBooker] = useState<BookerInfo>(emptyBooker);
  const [useMemberInfo, setUseMemberInfo] = useState(false);
  const [participants, setParticipants] = useState<ParticipantInfo[]>(() =>
    createParticipants(selection.adultCount, selection.youthCount),
  );
  const [sameAsBooker, setSameAsBooker] = useState(true);
  const [agreedTermIds, setAgreedTermIds] = useState<string[]>([]);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [currentStep, setCurrentStep] = useState<2 | 3>(2);

  // 사용자가 선택한 결제수단 관리
  // 처음에는 아무 결제수단도 선택하지 않은 상태
  const [paymentMethod, setPaymentMethod] = useState<BookingPaymentMethod | null>(null);

  // 예약 신청·결제 준비가 실패했을 때 보여 줄 안내
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  // 결제하기를 누른 뒤 결제창이 열릴 때까지 (두 번 누르기 방지)
  const [isPreparing, setIsPreparing] = useState(false);
  // 만들어진 결제대기 예약. 결제창을 닫고 다시 결제해도 이 예약을 그대로 씁니다.
  const [bookingUuid, setBookingUuid] = useState<string | null>(null);
  // 같은 예약·결제 시도 동안 계속 쓰는 요청 키. 다시 눌러도 예약·결제가 하나만 생깁니다.
  const bookingKeyRef = useRef<string | null>(null);
  const paymentKeyRef = useRef<string | null>(null);
  const { requestCardPayment, isRequesting, error: tossError } = useTossPayment();

  // 단계가 바뀔 때 이동할 위치(흐름 영역 맨 위)와 포커스를 받을 제목
  const flowTopRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  // 버튼으로 단계를 바꿨을 때만 이동하도록 표시 (첫 화면에서는 이동하지 않음)
  const shouldFocusStepRef = useRef(false);

  // 사용자가 예약 정보를 입력했거나 결제수단을 선택했는지 확인.
  // 입력값이 하나도 없다면 불필요한 이탈 경고를 표시하지 않는다.
  const hasUnsavedInput =
    Object.values(booker).some((value) => value.trim() !== "") ||
    participants.some((participant) =>
      [
        participant.name,
        participant.age,
        participant.gender,
        participant.countryCode,
        participant.phone,
        participant.email,
      ].some((value) => value.trim() !== ""),
    ) ||
    agreedTermIds.length > 0 ||
    !sameAsBooker ||
    paymentMethod !== null;

  // 입력한 정보가 있는 경우 브라우저 이탈 경고를 등록
  useEffect(() => {
    // 입력한 정보가 없거나, 예약이 이미 만들어졌다면 경고를 등록하지 않음
    // (예약이 만들어진 뒤에는 Toss가 결제 결과 화면으로 페이지를 옮기므로, 경고가 뜨면 결제 승인이 막힘)
    if (!hasUnsavedInput || bookingUuid) {
      return;
    }
    // 입력한 정보가 사라지는 것을 방지하기 위해 브라우저 이탈을 취소
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    // 입력 상태가 변경되거나 컴포넌트가 사라지면 이벤트를 정리
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedInput, bookingUuid]);

  // 단계가 바뀌면 흐름 영역 맨 위로 이동하고, 단계 제목에 포커스를 줍니다.
  // 키보드·화면 낭독기 사용자도 화면이 바뀐 것을 알 수 있습니다.
  useEffect(() => {
    if (!shouldFocusStepRef.current) {
      return;
    }
    shouldFocusStepRef.current = false;
    flowTopRef.current?.scrollIntoView({ block: "start" });
    stepHeadingRef.current?.focus({ preventScroll: true });
  }, [currentStep]);

  const isLinked = sameAsBooker && participants.length > 0;

  // 체크하면 첫 번째 참가자는 예약자 정보를 그대로 사용합니다.
  const effectiveParticipants = useMemo(() => {
    if (!isLinked) {
      return participants;
    }

    const [first, ...rest] = participants;
    return [
      {
        ...first,
        name: booker.name,
        age: booker.age,
        gender: booker.gender,
        countryCode: booker.countryCode,
        phone: booker.phone,
        email: booker.email,
      },
      ...rest,
    ];
  }, [isLinked, participants, booker]);

  const errors = validateBooking({
    booker,
    participants: effectiveParticipants,
    terms,
    agreedTermIds,
    genderRequired,
    sameAsBooker: isLinked,
  });
  const canSubmit = !hasBookingErrors(errors);

  const markTouched = (key: string) => {
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  // 입력 칸을 한 번 떠난 뒤에만 오류를 보여줍니다.
  const visibleBookerErrors: BookingErrors["booker"] = Object.fromEntries(
    Object.entries(errors.booker).filter(([field]) => touched[`booker.${field}`]),
  );

  const visibleParticipantErrors: BookingErrors["participants"] = errors.participants.map(
    (rowErrors, index) =>
      Object.fromEntries(
        Object.entries(rowErrors).filter(([field]) => touched[`participant.${index}.${field}`]),
      ),
  );

  const missingItems = [
    ...Object.keys(errors.booker).map((field) => bookerFieldLabels[field as BookerField]),
    ...errors.participants.flatMap((rowErrors, index) =>
      Object.keys(rowErrors).map((field) => `참가자 ${index + 1} ${participantFieldLabels[field]}`),
    ),
    ...errors.missingTerms,
  ];

  const handleBookerChange = <K extends keyof BookerInfo>(field: K, value: BookerInfo[K]) => {
    setBooker((prev) => ({ ...prev, [field]: value }));
    setSubmitted(false);
  };

  // 체크하면 회원 정보로 채우고, 해제하면 채웠던 칸(이름·연락처·이메일·성별·국적)을 비웁니다.
  // 나이·지역·전달사항은 회원 정보에 없어 그대로 둡니다.
  const handleUseMemberInfoChange = (checked: boolean) => {
    if (!memberPrefill) {
      return;
    }
    setBooker((prev) => ({ ...prev, ...(checked ? memberPrefill : emptyMemberPrefill) }));
    setUseMemberInfo(checked);
    setSubmitted(false);
  };

  const handleParticipantChange = (index: number, field: ParticipantInputField, value: string) => {
    setParticipants((prev) =>
      prev.map((participant, i) =>
        i === index ? { ...participant, [field]: value } : participant,
      ),
    );
    setSubmitted(false);
  };

  const handleSameAsBookerChange = (checked: boolean) => {
    // 체크를 해제하면 지금까지 채워진 예약자 정보를 첫 번째 참가자 칸에 남겨 둡니다.
    if (!checked && effectiveParticipants.length > 0) {
      setParticipants(effectiveParticipants);
    }
    setSameAsBooker(checked);
    setSubmitted(false);
  };

  const handleTermToggle = (termId: string, checked: boolean) => {
    setAgreedTermIds((prev) => (checked ? [...prev, termId] : prev.filter((id) => id !== termId)));
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    // 개인정보가 포함되므로 콘솔이나 주소(URL)에 남기지 않습니다. 예약 신청은 3단계 결제하기에서 합니다.
    setSubmitted(true);
    shouldFocusStepRef.current = true;
    setCurrentStep(3);
  };

  // 이전 단계로 돌아가는 함수. 예약이 이미 만들어졌으면 입력을 바꿔도 반영되지 않으므로 돌아가지 않습니다.
  const handleBackToInfo = () => {
    if (bookingUuid) {
      return;
    }
    setSubmitted(false);
    shouldFocusStepRef.current = true;
    setCurrentStep(2);
  };

  // 날짜와 인원을 변경하기 전에 입력 정보 유실 여부를 확인
  const handleBeforeEdit = () => {
    // 입력한 정보가 없다면 별도 확인 없이 이동을 허용
    if (!hasUnsavedInput) {
      return true;
    }
    // 사용자가 확인을 눌렀을 때만 날짜·인원 변경 페이지로 이동합니다.
    return window.confirm("입력한 예약 정보가 사라져요. \n날짜와 인원을 변경하시겠어요?");
  };

  // 결제수단을 변경하면 이전에 표시된 안내 메시지를 초기화
  const handlePaymentMethodChange = (method: BookingPaymentMethod) => {
    setPaymentMethod(method);
    setPaymentNotice(null);
  };

  /**
   * 결제하기: 예약 신청 → 결제 준비 → Toss 결제창.
   * 예약은 한 번만 만들고, 결제창을 닫았다가 다시 눌러도 같은 예약·같은 요청 키로 다시 준비합니다.
   */
  const handlePaymentSubmit = async () => {
    if (paymentMethod !== "CARD" || isPreparing || isRequesting) {
      return;
    }
    setIsPreparing(true);
    setPaymentNotice(null);

    try {
      let currentBookingUuid = bookingUuid;
      if (!currentBookingUuid) {
        bookingKeyRef.current ??= crypto.randomUUID();
        const created = await createBookingAction({
          request: toCreateBookingRequest({
            selection,
            booker,
            participants: effectiveParticipants,
            agreedTermIds,
          }),
          idempotencyKey: bookingKeyRef.current,
        });
        if (!created.ok) {
          setPaymentNotice(created.message);
          return;
        }
        currentBookingUuid = created.bookingUuid;
        setBookingUuid(currentBookingUuid);
      }

      paymentKeyRef.current ??= crypto.randomUUID();
      const prepared = await preparePaymentAction({
        bookingUuid: currentBookingUuid,
        idempotencyKey: paymentKeyRef.current,
      });
      if (!prepared.ok) {
        setPaymentNotice(prepared.message);
        return;
      }

      // 결제창으로 넘어가면 Toss가 성공·실패 주소로 화면을 옮깁니다.
      await requestCardPayment({
        ...prepared.payment,
        customerName: booker.name.trim(),
        customerMobilePhone: toPhoneDigits(booker.phone),
        customerEmail: booker.email.trim() || undefined,
      });
    } catch {
      setPaymentNotice("결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsPreparing(false);
    }
  };

  const paymentMessage = paymentNotice ?? (tossError ? tossPaymentErrorMessages[tossError] : null);

  return (
    <div ref={flowTopRef} className="scroll-mt-24 space-y-12">
      {/* 화면에는 보이지 않고, 단계가 바뀌면 화면 낭독기가 읽는 제목 */}
      <h2 ref={stepHeadingRef} tabIndex={-1} className="sr-only">
        {currentStep === 2 ? "2단계 예약 정보 입력" : "3단계 결제 확인"}
      </h2>

      {/* 현재 예약 진행 단계 표시*/}
      <BookingProgress
        currentStep={currentStep}
        // 기존처럼 '날짜·인원 선택'을 클릭하면 이전 화면으로 이동
        stepHrefs={{ 1: selection.editHref }}
        // 입력한 정보가 있다면 이동 전에 확인창 표시
        onBeforeNavigate={handleBeforeEdit}
        // 3단계에서 '예약 정보 입력'을 누르면 화면 안에서 2단계로 돌아감
        // 예약이 만들어진 뒤에는 입력을 바꿀 수 없어 '변경' 버튼을 숨깁니다.
        onStepClick={
          bookingUuid
            ? undefined
            : (step) => {
                if (step === 2) {
                  handleBackToInfo();
                }
              }
        }
      />
      {/* 현재 단계가 2이면 예약 정보를 입력하고, 3이면 결제 확인 화면 보여줌 */}
      {currentStep === 2 ? (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:gap-12">
          <div className="min-w-0 space-y-14">
            <BookerInfoForm
              value={booker}
              errors={visibleBookerErrors}
              ageRequired={isLinked}
              genderRequired={isLinked && genderRequired}
              memberPrefillAvailable={memberPrefill !== null}
              useMemberInfo={useMemberInfo}
              onUseMemberInfoChange={handleUseMemberInfoChange}
              onChange={handleBookerChange}
              onFieldBlur={(field) => markTouched(`booker.${field}`)}
            />

            <ParticipantTable
              participants={effectiveParticipants}
              errors={visibleParticipantErrors}
              sameAsBooker={isLinked}
              genderRequired={genderRequired}
              onSameAsBookerChange={handleSameAsBookerChange}
              onChange={handleParticipantChange}
              onFieldBlur={(index, field) => markTouched(`participant.${index}.${field}`)}
            />

            <TermsAgreement
              terms={terms}
              agreedTermIds={agreedTermIds}
              refundRules={refundRules}
              onToggle={handleTermToggle}
            />

            {/* 날짜·인원을 바꾸려면 1단계로 돌아갑니다. (3단계 돌아가기 버튼과 같은 자리·모양) */}
            <Link
              href={selection.editHref}
              onClick={(event) => {
                if (!handleBeforeEdit()) {
                  event.preventDefault();
                }
              }}
              className={backActionClass}
            >
              <span aria-hidden="true">←</span>
              날짜·인원 다시 선택
            </Link>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <BookingSummary
              selection={selection}
              canSubmit={canSubmit}
              missingItems={missingItems}
              submitted={submitted}
              onSubmit={handleSubmit}
            />

            <div className="rounded-lg bg-subtle p-6">
              <h2 className="font-section-title font-normal text-ink">
                개인정보는 안전하게 보호됩니다.
              </h2>
              <p className="font-section-description mt-3 text-sm leading-6 text-muted">
                입력한 정보는 예약 진행과 사찰 안내를 위해 사용되며, 예약 내역에서 확인할 수
                있습니다.
              </p>
            </div>

            <div className="rounded-lg bg-primary p-6 text-white">
              <h2 className="font-section-title font-normal">안심하고, 천천히 확인하세요.</h2>
              <p className="font-section-description mt-3 text-sm leading-6 text-white/80">
                선택한 날짜와 인원은 다음 단계에서 다시 확인할 수 있어요. 지금은 결제되지 않습니다.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        /* 3단계: 예약 정보 및 결제 확인 */
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* 왼쪽: 예약 정보와 결제수단 */}
          <div className="min-w-0 space-y-8">
            <BookingReview
              booker={booker}
              participants={effectiveParticipants}
              sameAsBooker={isLinked}
            />

            <PaymentMethodSelector value={paymentMethod} onChange={handlePaymentMethodChange} />

            {/* 수정이 필요하면 2단계로 돌아갑니다. 예약이 만들어진 뒤에는 바꿀 수 없어 안내만 합니다. */}
            {bookingUuid ? (
              <p className="rounded-md bg-subtle px-4 py-3 text-sm leading-6 text-ink">
                결제를 기다리는 예약이 만들어졌어요. 예약 정보는 바꿀 수 없고, 결제하기를 다시
                누르면 같은 예약으로 결제를 이어 가요.
              </p>
            ) : (
              <button type="button" onClick={handleBackToInfo} className={backActionClass}>
                <span aria-hidden="true">←</span>
                예약 정보 입력으로 돌아가기
              </button>
            )}
          </div>

          {/* 오른쪽: 결제 금액과 결제 버튼 */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <PaymentSummary
              selection={selection}
              paymentMethod={paymentMethod}
              onSubmit={() => void handlePaymentSubmit()}
              pending={isPreparing || isRequesting}
              noticeMessage={paymentMessage}
            />
          </aside>
        </div>
      )}
    </div>
  );
}
