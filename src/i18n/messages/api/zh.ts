import type { ko } from "./ko";

export const zh: typeof ko = {
  errors: {
    serverError: "服务器出了问题",
    invalidJson: "请求内容不是有效的 JSON",
    unauthenticated: "请先登录",
    badRequest: "请检查请求内容",
    invalidRequest: "无效的请求",
    invalidFormat: "请求格式不正确",
    checkInput: "请检查输入内容",
    retryLater: "请稍后再试",
    notFound: "找不到该项目",
    targetNotFound: "找不到目标内容",

    profileNotFound: "找不到档案",
    limit: (max: number) => `最多可以保存 ${max} 个档案`,
    counterpartLimit: (max: number) => `未保存的对方最多可以累积 ${max} 人`,
    checkBirth: "请检查出生日期和时间",
    checkNameBirth: "请检查姓名和出生日期",
    invalidDate: "请确认这个日期是否存在",
    invalidYear: "无法选择这个年份",
    alreadyDeleted: "这个人已经被删除",
    pickAnother: "请选择其他人",
    needSajuFirst: "请先填写出生信息",

    mapNotFound: "找不到关系图",
    mapOwnerOnly: "只有关系图的主人可以删除",
    mapPeopleLimit: (max: number) => `一张关系图最多可以添加 ${max} 人`,

    consultNotFound: "找不到这次咨询",
    questionLength: "问题请控制在 1 到 1000 字之间",
    consultBirthInvalid: "这个出生日期无法开始咨询",
    consultContinueInvalid: "这个出生日期无法继续咨询",
    consultClosed: "这次咨询已经结束",
    consultStartFailed: "无法开始咨询",
    replyFailed: "没有收到回复",
    consultRaced: "对话已在别处继续。请刷新后再试。",

    flowNotFound: "找不到这份运势",
    flow_v2_disabled: "这个功能暂时不可用",
    flow_v2_pending_busy: "正在生成中，请稍后再查看",
    flow_v2_not_applicable: "这个请求不适用于这份运势",

    insufficientTickets: "使用券不足",
    paymentPreparing: "正在准备付款",
    paymentNotConfirmed: "无法确认付款",
    orderNotFound: "找不到订单",
    emailMissing: "账户没有邮箱信息，请重新登录",
    notRefundable: "这笔付款不能退款",
    refundUnavailable: "现在无法处理退款",
    refundDuplicate: "已经有一笔退款申请在处理中",

    sajuInvalid: "请检查出生日期和时间",
    generationFailed: "没能生成解读",
  },
};
