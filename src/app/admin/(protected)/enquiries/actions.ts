import { demoNotice } from "@/demo/notice";


export async function changeEnquiryStatus(enquiryId: string, nextStatus: string) {
  void [enquiryId, nextStatus];
  demoNotice();
}

export async function removeEnquiry(enquiryId: string) {
  void [enquiryId];
  demoNotice();
}

export async function restoreDeletedEnquiry(enquiryId: string) {
  void [enquiryId];
  demoNotice();
}
