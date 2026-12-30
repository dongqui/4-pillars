import type { ko } from "./ko";

export const en: typeof ko = {
  errors: {
    serverError: "Something went wrong on our side",
    invalidJson: "The request body isn't valid JSON",
    unauthenticated: "Please log in",
    badRequest: "Please check your request",
    invalidRequest: "Invalid request",
    invalidFormat: "The request format isn't right",
    checkInput: "Please check what you entered",
    retryLater: "Please try again in a moment",
    notFound: "Item not found",
    targetNotFound: "Target not found",

    profileNotFound: "Profile not found",
    limit: (max: number) => `You can save up to ${max} profiles`,
    counterpartLimit: (max: number) => `You can keep up to ${max} people without saving them`,
    checkBirth: "Please check the date and time of birth",
    checkNameBirth: "Please check the name and date of birth",
    invalidDate: "Please check that the date exists",
    invalidYear: "That year can't be selected",
    alreadyDeleted: "This person was already removed",
    pickAnother: "Please pick a different person",
    needSajuFirst: "Please enter your birth details first",

    mapNotFound: "Map not found",
    mapOwnerOnly: "Only the map's owner can remove people",
    mapPeopleLimit: (max: number) => `A map can hold up to ${max} people`,

    consultNotFound: "Consultation not found",
    questionLength: "Please write a question between 1 and 1000 characters",
    consultBirthInvalid: "A consultation can't be opened with this date of birth",
    consultContinueInvalid: "This consultation can't continue with this date of birth",
    consultClosed: "This consultation has already ended",
    consultStartFailed: "Couldn't start the consultation",
    replyFailed: "Couldn't get a reply",
    consultRaced: "The conversation moved on somewhere else. Refresh and try again.",

    flowNotFound: "Flow not found",
    flow_v2_disabled: "This feature isn't available right now",
    flow_v2_pending_busy: "It's already being created. Check back in a moment",
    flow_v2_not_applicable: "This request doesn't apply to this flow",

    insufficientTickets: "You're out of tickets",
    paymentPreparing: "Payment is being set up",
    paymentNotConfirmed: "Couldn't confirm the payment",
    orderNotFound: "Order not found",
    emailMissing: "No email on this account. Please log in again",
    notRefundable: "This payment can't be refunded",
    refundUnavailable: "Refunds can't be processed right now",
    refundDuplicate: "A refund request is already in progress",

    sajuInvalid: "Please check the date and time of birth",
    generationFailed: "Couldn't create the reading",
  },
};
