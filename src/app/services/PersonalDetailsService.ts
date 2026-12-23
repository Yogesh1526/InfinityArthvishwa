import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpRequest } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class PersonalDetailsService {

  private baseUrl = `${environment.apiUrl}/api`;

  /** Short-lived cache for heavy list API — avoids refetch on every navigation (see clearAllCustomerDetailsCache). */
  private static readonly ALL_CUSTOMERS_TTL_MS = 120_000;
  private getAllCustomerDetailsCache: { body: any; fetchedAt: number } | null = null;
  
  constructor(private http: HttpClient) {}

  getById(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/applicantDetails/getCustomerById/${customerId}`);
  }

  create(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/applicantDetails/create`, data);
  }

  update(data: any) {
    // Call your specific update API
    return this.http.put(`${this.baseUrl}/applicantDetails/updateCustomer`, data);
  }

  // update(customerId: string, data: any): Observable<any> {
  //   return this.http.put(`${this.baseUrl}/updateApplication/${customerId}`, data);
  // }

  /**
   * Full customer list (heavy). Cached ~2 minutes unless `refresh` is true.
   * Call clearAllCustomerDetailsCache() after create/update when the list must be current.
   */
  getAllCustomerDetails(options?: { refresh?: boolean }): Observable<any> {
    const refresh = options?.refresh === true;
    if (
      !refresh &&
      this.getAllCustomerDetailsCache &&
      Date.now() - this.getAllCustomerDetailsCache.fetchedAt < PersonalDetailsService.ALL_CUSTOMERS_TTL_MS
    ) {
      return of(this.getAllCustomerDetailsCache.body);
    }
    return this.http.get(`${this.baseUrl}/applicantDetails/getAllCustomerDetails`).pipe(
      tap((body) => {
        this.getAllCustomerDetailsCache = { body, fetchedAt: Date.now() };
      })
    );
  }

  clearAllCustomerDetailsCache(): void {
    this.getAllCustomerDetailsCache = null;
  }

  createFamilyDetails(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/familyDetails/saveFamilyDetail`, data);
  }

  getFamilyDetailsById(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/familyDetails/getFamilyDetails/${customerId}`);
  }

  getAllFamilyDetails(): Observable<any> {
    return this.http.get(`${this.baseUrl}/familyDetails/getAllFamilyDetails`);
  }

  updateFamilyDetails(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/familyDetails/updateFamilyDetails`, data);
  }

  deleteFamilyDetails(customerId: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/familyDetails/${customerId}/${id}`);
  }

  getAddressDetailsByCustomerId(customerId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/address/${customerId}`);
  }

  getAllAddressDetails(loanAccountNo: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/address/getAllAddressDetails/${loanAccountNo}`);
  }

  saveAddressDetails(body: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/address/saveAddressDetails`, body);
  }

  updateAddressDetails(body: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/address/updateAddressDetails`, body);
  }

  deleteAddressDetails(customerId: string, addressId?: number): Observable<any> {
    if (addressId) {
      return this.http.delete<any>(`${this.baseUrl}/address/deleteAddressDetail/${customerId}/${addressId}`);
    }
    return this.http.delete<any>(`${this.baseUrl}/address/deleteAddressDetail/${customerId}`);
  }

  getWorkDetailsByCustomerId(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/work-details/${customerId}`);
  }

  getAllWorkDetails(loanAccountNo: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/work-details/getAllWorkDetails/${loanAccountNo}`);
  }

  saveWorkDetails(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/work-details`, data);
  }

  updateWorkDetails(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/work-details/updateWorkDetails`, data);
  }

  deleteWorkDetails(id: number, loanAccountNo: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/work-details/deleteWorkDetail/${id}/${loanAccountNo}`);
  }

  getNomineeByCustomerId(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/nominees/getNominee/${customerId}`);
  }

  saveNominee(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/nominees/saveNomineeDetails`, data);
  }

  updateNominee(payload: any) {
    return this.http.put(`${this.baseUrl}/nominees/updateNomineeDetails`, payload);
  }

  deleteNominee(loanAccountNo: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/nominees/deleteNominee/${loanAccountNo}/${id}`);
  }
  
  getReferenceDetailsByCustomerId(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/reference/applicant/${customerId}`);
  }

  saveReferenceDetails(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/reference/saveReferenceDetails`, payload);
  }

  updateReferenceDetails(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/reference/updateReferenceDetails`, payload);
  }

  deleteReferenceDetails(loanAccountNo: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/reference/deleteRefrence/${loanAccountNo}/${id}`);
  }

  getGoldOwnershipDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/gold-ownership/getGoldOwnershipDetail/${customerId}/${loanAccountNumber}`);
  }

  saveGoldOwnershipDetails(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/gold-ownership/saveGoldOwnershipDetail`, payload);
  }

  updateGoldOwnershipDetails(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/gold-ownership/updateGoldOwnershipDetail`, payload);
  }

  deleteGoldOwnershipDetails(loanAccountNo: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/gold-ownership/deleteGoldOwnershipDetail/${loanAccountNo}/${id}`);
  }

  saveFirstValuationDetails(customerId: string, loanAccountNumber: string, items: any[], image?: File) {
    const formData = new FormData();
    formData.append('items', JSON.stringify(items));
    if (image) {
      formData.append('image', image);
    }
    return this.http.post(`${this.baseUrl}/firstValuation/save/${customerId}/${loanAccountNumber}`, formData);
  }

  uploadFirstValuationImage(customerId: string, loanAccountNumber: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
  
    return this.http.post(
      `${this.baseUrl}/firstValuation/uploadImage/${customerId}/${loanAccountNumber}`,
      formData
    );
  }
  
  getFirstValuationDetails(customerId: string, loanAccountNumber: string) {
    return this.http.get<any>(
      `${this.baseUrl}/firstValuation/getValuation/${customerId}/${loanAccountNumber}`
    );
  }
  
  getFirstValuationImage(customerId: string, loanAccountNumber: string) {
    return this.http.get(`${this.baseUrl}/firstValuation/getJewelleryImage/${customerId}/${loanAccountNumber}`, {
      responseType: 'blob'
    });
  }

  updateFirstValuation(loanAccountNumber: string, updatedBy: string, payload: any[]) {
    return this.http.put(`${this.baseUrl}/firstValuation/update/${loanAccountNumber}/${updatedBy}`, payload);
  }
  
  getSecondValuationDetails(customerId: string, loanAccountNumber: string) {
    return this.http.get<any>(
      `${this.baseUrl}/second-valuation/getSecondValuation/${customerId}/${loanAccountNumber}`
    );
  }

  updateSecondValuation(customerId: string, loanAccountNumber: string, updatedItems: any[]) {
    return this.http.put(`${this.baseUrl}/second-valuation/updateSecondValuation/${customerId}/${loanAccountNumber}`, updatedItems);
  }
  
  saveSecondValuationDetails(loanId: string, payload: any) {
    return this.http.post(`${this.baseUrl}/second-valuation/updateSecondValuation/${loanId}`, payload);
  }

  getFinalValuationById(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/final-valuation/getFinalValuationById/${customerId}/${loanAccountNumber}`
    );
  }

  saveFinalValuation(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/final-valuation/save/${customerId}/${loanAccountNumber}`, {});
  }

  uploadPhoto(customerId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('customerId', customerId);
    formData.append('file', file, file.name);

    return this.http.post(`${this.baseUrl}/applicantDetails/upload-photo`, formData);
  }

  getPhoto(customerId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/applicantDetails/${customerId}/photo`, { responseType: 'blob' });
  }

  updatePhoto(customerId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('customerId', customerId);
    formData.append('file', file, file.name);

    return this.http.put(`${this.baseUrl}/applicantDetails/update-photo`, formData);
  }
  
  // ... your existing methods ...

  /**
   * Upload KYC Document (Aadhaar front/back, PAN etc.)
   * @param data Upload data containing file, proofType, side, etc.
   */
  uploadKycDocument(data: {
    customerId: string;
    file: File;
    proofType: string;
    side?: string;
    identifierNumber: string;
    documentType: string;
  }): Observable<any> {
    const formData = new FormData();
    formData.append('customerId', data.customerId);
    formData.append('file', data.file);
    formData.append('proofType', data.proofType);
    if (data.side) {
      formData.append('side', data.side);
    }
    formData.append('identifierNumber', data.identifierNumber);
    formData.append('documentType', data.documentType);

    return this.http.post(`${this.baseUrl}/kyc-documents/uploadKycDocuments`, formData);
  }
  
  getDocumentByType(customerId: string, documentType: string, side: string = 'NA'): Observable<Blob> {
    // API returns document directly as blob/binary data
    let params = new HttpParams()
      .set('customerId', customerId)
      .set('documentType', documentType)
      .set('side', side);
    
    // Explicitly set responseType to blob to prevent JSON parsing
    return this.http.get(`${this.baseUrl}/kyc-documents/getDocumentByType`, { 
      params,
      responseType: 'blob' as 'json'
    }) as Observable<Blob>;
  }

  getAllKycDocuments(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/kyc-documents/getAllKycDocuments/${customerId}`);
  }

  updateKycDocument(data: {
    customerId: string;
    file?: File;
    proofType: string;
    side?: string;
    identifierNumber: string;
    documentType: string;
    id?: number;
  }): Observable<any> {
    const formData = new FormData();
    formData.append('customerId', data.customerId);
    if (data.file) {
      formData.append('file', data.file);
    }
    formData.append('proofType', data.proofType);
    if (data.side) {
      formData.append('side', data.side);
    }
    formData.append('identifierNumber', data.identifierNumber);
    formData.append('documentType', data.documentType);
    if (data.id) {
      formData.append('id', data.id.toString());
    }

    return this.http.put(`${this.baseUrl}/kyc-documents/updateKycDocuments`, formData);
  }

  deleteKycDocument(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/kyc-documents/deleteKycDocuments/${id}`);
  }

  // Bank Details APIs
  getBankDetails(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/bank-details/getBankDetails/${customerId}`);
  }

  saveBankDetails(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/bank-details/saveBankDetails`, payload);
  }

  updateBankDetails(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/bank-details/updateBankDetails`, payload);
  }

  // New Cash Split APIs (using the specified endpoints)
  getAllCashSplitDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    const params = new HttpParams()
      .set('customerId', customerId)
      .set('loanAccountNumber', loanAccountNumber);
    return this.http.get(`${this.baseUrl}/cash-split/getAllCashSplitDetails`, { params });
  }

  saveCashSplit(payload: any[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/cash-split/saveCashSplit`, payload);
  }

  updateCashSplitDetails(payload: any[]): Observable<any> {
    return this.http.put(`${this.baseUrl}/cash-split/updateCashSplitDetails`, payload);
  }

  deleteCashSplitDetails(customerId: string, loanAccountNumber: string, disbursalMode: string, cashAmount: number): Observable<any> {
    const params = new HttpParams()
      .set('customerId', customerId)
      .set('loanAccountNumber', loanAccountNumber)
      .set('disbursalMode', disbursalMode)
      .set('cashAmount', cashAmount.toString());
    return this.http.delete(`${this.baseUrl}/cash-split/deleteCashSplitDetails`, { params });
  }

  refreshPennyDropStatus(loanAccountNo: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/bank-details/refreshPennyDrop/${loanAccountNo}`, {});
  }

  deleteBankDetails(loanAccountNo: string, id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/bank-details/deleteApplicantBankDetails/${loanAccountNo}/${id}`);
  }

  // Packet Allotment APIs - New endpoints with customerId and loanAccountNumber
  public getPacketAllotmentDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/pocketAllotment/getPocketAllotmentDetails/${customerId}/${loanAccountNumber}`);
  }

  public savePocketAllotment(customerId: string, loanAccountNumber: string, packetId: string, items: string[]): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/pocketAllotment/savePocketAllotment/${customerId}/${loanAccountNumber}/${packetId}`, items);
  }

  public updatePocketAllotment(customerId: string, loanAccountNumber: string, id: string, packetId: string, items: string[]): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/pocketAllotment/updatePocketAllotment/${customerId}/${loanAccountNumber}/${id}/${packetId}`, items);
  }

  // Tare Weight APIs
  public getTareWeightById(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/tare-weight/getTareWeightById/${customerId}/${loanAccountNumber}`);
  }

  public saveTareWeight(payload: {
    customerId: string;
    loanAccountNumber: string;
    packetNo: string;
    tareWeightInGrams: number;
  }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/tare-weight/saveTareWeight`, payload);
  }

  public updateTareWeight(payload: {
    id: number;
    customerId: string;
    loanAccountNumber: string;
    packetNo: string;
    tareWeightInGrams: number;
  }): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/tare-weight/updateTareWeight`, payload);
  }

  // Legacy methods for backward compatibility
  getPacketAllotment(loanAccountNo: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/packet-allotment/getPacketAllotment/${loanAccountNo}`);
  }

  savePacketAllotment(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/packet-allotment/savePacketAllotment`, payload);
  }

  updatePacketAllotment(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/packet-allotment/updatePacketAllotment`, payload);
  }

  // Add new loan account (from customer profile)
  addNewLoanAccount(body: {
    customerId: string;
    loanPurpose: string;
    relationShipManager: string;
    sourceChannel: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/loan-account/addNewLoanAccount`, body);
  }

  // GL Scheme Selection API
  addLoanAccount(loanAccountNumber: string, payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/loan/add-loan-account/${loanAccountNumber}`, payload);
  }

  getSchemeSelectionDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/loan/getSchemeSelectionDetails/${customerId}/${loanAccountNumber}`
    );
  }

  saveGoldLoanSchemeSelection(customerId: string, loanAccountNumber: string, payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/loan/gl-scheme-selection/${customerId}/${loanAccountNumber}`, payload);
  }

  updateGlSchemeSelection(customerId: string, loanAccountNumber: string, loanAmount: number, loanAccount?: string, processingFees?: number | null): Observable<any> {
    let params = new HttpParams()
      .set('customerId', customerId)
      .set('loanAccountNumber', loanAccountNumber)
      .set('loanAmount', loanAmount.toString());
    
    if (loanAccount) {
      params = params.set('loanAccount', loanAccount);
    }
    
    if (processingFees !== null && processingFees !== undefined) {
      params = params.set('processingFees', processingFees.toString());
    }
    
    return this.http.put(`${this.baseUrl}/loan/update-gl-scheme-selection`, null, { params });
  }

  // File APIs for Loan Application Approval
  getApprovalFiles(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${environment.apiUrl}/file/getApprovalFiles/${customerId}/${loanAccountNumber}`
    );
  }

  downloadFile(fileName: string): Observable<Blob> {
    const params = new HttpParams().set('fileName', fileName);
    return this.http.get(`${environment.apiUrl}/file/download`, {
      params,
      responseType: 'blob'
    });
  }

  // Expected Closure Details APIs
  saveExpectedClosureDetails(payload: {
    customerId: string;
    loanAccountNumber: string;
    closerReason: string;
    expectedCloseDate: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/expected-closer-details/save`, payload);
  }

  getExpectedClosureDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/expected-closer-details/get/${customerId}/${loanAccountNumber}`);
  }

  updateExpectedClosureDetails(payload: {
    id: number;
    customerId: string;
    loanAccountNumber: string;
    closerReason: string;
    expectedCloseDate: string;
    createdBy?: string;
    createdDate?: string;
    updatedBy?: string | null;
    updatedDate?: string | null;
  }): Observable<any> {
    return this.http.put(`${this.baseUrl}/expected-closer-details/update`, payload);
  }

  // Loan Agreement Document API
  generateLoanAgreementDocument(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/generate-loan-agreement-document/${customerId}/${loanAccountNumber}`
    );
  }

  // Disbursement Details APIs
  getDisbursementInfo(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/disbusment-details/getDisbusmentInfo/${customerId}/${loanAccountNumber}`
    );
  }

  activateDisbursementLoanAccount(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}/disbusment-details/activeDisbusmentLoanAccouunt/${customerId}/${loanAccountNumber}`,
      {}
    );
  }

  // Scanned Document APIs
  uploadScanDocument(customerId: string, loanAccountNumber: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/disbusment-details/uploadScanDocument/${customerId}/${loanAccountNumber}`, formData);
  }

  getScanDocument(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/disbusment-details/getScanDocument/${customerId}/${loanAccountNumber}`, { responseType: 'blob' });
  }

  // Release Authorization APIs
  saveReleaseAuthorization(requestJson: any, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('requestJson', JSON.stringify(requestJson));
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/release-authorization/authorize-release-person-details`, formData);
  }

  getReleaseAuthorizationDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/release-authorization/get-authorize-release-person-details/${customerId}/${loanAccountNumber}`);
  }

  // Outstanding Loan Amount APIs
  getOutstandingLoanAmountDetails(customerId: string, loanAccountNumber: string, releaseDate?: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/outstanding-loan-amount/getOutstandingLoanAmountDetails/${customerId}/${loanAccountNumber}`, {
      params: releaseDate ? { releaseDate } : {}
    });
  }

  saveOutstandingLoanAmountDetails(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/outstanding-loan-amount/SaveOutstandingLoanAmountDetails`, payload);
  }

  // Repayment Details APIs
  saveRepaymentDetails(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/repayment-details/svae-repayment-details`, payload);
  }

  getRepaymentDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/repayment-details/get-repayment-details/${customerId}/${loanAccountNumber}`);
  }

  getReleaseAuthorizationPhoto(customerId: string, loanAccountNumber: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/release-authorization/photo/${customerId}/${loanAccountNumber}`, {
      responseType: 'blob'
    });
  }

  // Release Document APIs
  generateFullReleaseDoc(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/generate-full-release-doc/generate-pdf/${customerId}/${loanAccountNumber}`
    );
  }

  downloadFullReleaseDoc(customerId: string, loanAccountNumber: string): Observable<Blob> {
    return this.http.get(
      `${this.baseUrl}/generate-full-release-doc/download/${customerId}/${loanAccountNumber}`,
      { responseType: 'blob' }
    );
  }

  // Part Payment & Interest Payment APIs
  savePartOrInterestPayment(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/repayment-details/save-part-interest-payment`, payload);
  }

  getPaymentHistory(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/repayment-details/get-payment-history/${customerId}/${loanAccountNumber}`);
  }

  /**
   * Lists release PDFs and payment receipt rows for a customer (grouped by loan in the UI).
   * Response data: { releasePaymentDoc: [...], paymentPaidHistoryList: [...] }
   */
  getPaymentDocumentsList(customerId: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/paymentDocuments/list/${encodeURIComponent(customerId)}`);
  }

  getPaymentDetails(customerId: string, loanAccountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/part-payment-emi-payment/paymentDetails/${customerId}/${loanAccountNumber}`);
  }

  saveRepaymentScheduleDetails(scheduleData: any[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/part-payment-emi-payment/SaveRepaymentScheduleDetails`, scheduleData);
  }

  /** Interest and principal split of a part payment. Saves nothing. */
  previewPartPayment(payload: { loanAccountNumber: string; customerId: string; paymentAmount: number; paymentDate: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/part-payment-emi-payment/partPaymentPreview`, payload);
  }

  payPartPaymentAndInterestAmount(payload: {
    loanAccountNumber: string;
    customerId: string;
    paymentAmount: number;
    paymentType: 'PART_PAYMENT' | 'INTEREST_PAYMENT';
    paymentMode: string;
    paymentDate: string;
    rebateAmount?: number | null;
    rebateReason?: string | null;
    /** Interest waiver / schedule rebate — backend expects "Yes" / "No" */
    waiverFlag?: 'Yes' | 'No';
    /** Rebate amount for backend (same value as rebate when waiver applies) */
    discountAmount?: number | null;
    /** Schedule row interest due date when rebate/waiver is tied to repayment schedule */
    waiverInterestDueDate?: string | null;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/part-payment-emi-payment/payPartPaymentAndInterestAmount`, payload);
  }

  /** Interest and rebate for an installment if paid on paymentDate (yyyy-MM-dd). Saves nothing. */
  getInterestDue(id: number, customerId: string, loanAccountNo: string, paymentDate: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/part-payment-emi-payment/interestDue/${id}`, {
      params: { customerId, loanAccountNo, paymentDate }
    });
  }

  /** Pay interest for a single repayment-schedule installment row */
  payInterestAmount(payload: {
    id: number;
    paymentMode?: string;
    interestAmount?: number | null;
    paidInterestAmount: number;
    rebateAmount?: number | null;
    applyRebate?: boolean;
    customerId: string;
    loanAccountNo: string;
    paymentPaidDate?: string | null;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/part-payment-emi-payment/payInterestAmount`, payload);
  }

  /** Get latest payment transactions for customer + loan account */
  getLatestPayments(customerId: string, loanAccountNumber: string): Observable<any> {
    const params = new HttpParams()
      .set('customerId', customerId)
      .set('loanAccountNumber', loanAccountNumber);
    return this.http.get(`${this.baseUrl}/part-payment-emi-payment/latest`, { params });
  }

  /** Download payment receipt PDF by receipt number */
  downloadPaymentReceipt(payemntReceiptNumber: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/part-payment-emi-payment/download/${encodeURIComponent(payemntReceiptNumber)}`, {
      responseType: 'blob'
    });
  }

  /** Download / resolve interest payment receipt for a repayment-schedule row id */
  downloadInterestReceiptByRepaymentId(repaymentId: number): Observable<Blob> {
    return this.http.get(
      `${this.baseUrl}/part-payment-emi-payment/download-by-repayment/${encodeURIComponent(String(repaymentId))}`,
      { responseType: 'blob' }
    );
  }

  /** Get pending payment customer list (for notification / interest due report) */
  getPaymentPendingCustomerList(): Observable<{ code: number; message: string; data: PaymentPendingItem[] }> {
    return this.http.get<{ code: number; message: string; data: PaymentPendingItem[] }>(
      `${this.baseUrl}/payment-pending-customer-list/getPaymentList`
    );
  }

  /**
   * Export operational reports (disbursal, inventory, released, repayment).
   * Disbursal uses `/api/report-generation/applicantLoanDetailsReport` with only selected query params
   * (no branchName or format). Omitted keys are not sent. When monthly/quarterly/year period is used
   * in a way that defines the window, startDate/endDate are not sent.
   * Repayment uses `/api/report-generation/repaymentReport` with startDate and endDate only.
   * Other kinds use `/api/reports/{kind}/export` with branchName and format.
   */
  downloadReportExport(
    kind: 'disbursal' | 'inventory' | 'released' | 'repayment',
    params: {
      /** Used for non-disbursal exports only; omitted for applicantLoanDetailsReport */
      branchName: string;
      /** Used for non-disbursal exports only; omitted for applicantLoanDetailsReport */
      format: 'pdf' | 'excel' | 'csv';
      startDate: string | null;
      endDate: string | null;
      /** Disbursal only — only defined fields are appended to the query string */
      disbursalPeriod?: {
        granularity?: 'monthly' | 'quarterly' | 'yearly' | null;
        year?: number;
        month?: number;
        quarter?: number;
      } | null;
    }
  ): Observable<Blob> {
    if (kind === 'disbursal') {
      const ex = params.disbursalPeriod;
      const g = ex?.granularity ?? null;
      const toFinite = (v: unknown): number => {
        if (v == null || v === '') return NaN;
        const n = Number(v);
        return Number.isFinite(n) ? n : NaN;
      };
      const monthNum = toFinite(ex?.month);
      const quarterNum = toFinite(ex?.quarter);
      const yearNum = toFinite(ex?.year);

      let httpParams = new HttpParams();
      if (g === 'monthly' && Number.isFinite(monthNum)) {
        httpParams = httpParams.set('monthly', String(monthNum));
      }
      if (g === 'quarterly' && Number.isFinite(quarterNum)) {
        httpParams = httpParams.set('quarter', String(quarterNum));
      }
      if (Number.isFinite(yearNum)) {
        httpParams = httpParams.set('year', String(yearNum));
      }

      const periodDefinesWindow =
        (g === 'monthly' && Number.isFinite(monthNum)) ||
        (g === 'quarterly' && Number.isFinite(quarterNum)) ||
        (g === 'yearly' && Number.isFinite(yearNum));

      if (!periodDefinesWindow) {
        if (params.startDate) {
          httpParams = httpParams.set('startDate', params.startDate);
        }
        if (params.endDate) {
          httpParams = httpParams.set('endDate', params.endDate);
        }
      }

      return this.http.get(`${this.baseUrl}/report-generation/applicantLoanDetailsReport`, {
        params: httpParams,
        responseType: 'blob'
      });
    }

    if (kind === 'repayment') {
      let httpParams = new HttpParams();
      if (params.startDate) {
        httpParams = httpParams.set('startDate', params.startDate);
      }
      if (params.endDate) {
        httpParams = httpParams.set('endDate', params.endDate);
      }
      return this.http.get(`${this.baseUrl}/report-generation/repaymentReport`, {
        params: httpParams,
        responseType: 'blob'
      });
    }

    let httpParams = new HttpParams().set('branchName', params.branchName).set('format', params.format);
    if (params.startDate) {
      httpParams = httpParams.set('startDate', params.startDate);
    }
    if (params.endDate) {
      httpParams = httpParams.set('endDate', params.endDate);
    }
    return this.http.get(`${this.baseUrl}/reports/${kind}/export`, {
      params: httpParams,
      responseType: 'blob'
    });
  }

  /**
   * Paginated archive of generated reports (`allReportsDetails`).
   * Spring-style `sort`, e.g. `uploadedAt,desc` or `id,desc`.
   */
  getAllReportsDetails(pageNumber: number, pageSize: number, sort = ''): Observable<any> {
    let params = new HttpParams()
      .set('pageNumber', String(pageNumber))
      .set('pageSize', String(pageSize));
    if (sort != null && String(sort).length > 0) {
      params = params.set('sort', String(sort));
    }
    return this.http.get(`${this.baseUrl}/report-generation/allReportsDetails`, { params });
  }

  /** Download a file from the report archive by exact `fileName` returned from `allReportsDetails`. */
  downloadArchivedReport(fileName: string): Observable<Blob> {
    const enc = encodeURIComponent(fileName);
    return this.http.get(`${this.baseUrl}/report-generation/downloadReport/${enc}`, {
      responseType: 'blob'
    });
  }
}

/** Matches API: payment-pending-customer-list. Due amount = interestAmount - rebateInterestAmount */
export interface PaymentPendingItem {
  loanAccountNumber: string;
  mobileNumber: string;
  dueDate: string;
  customerId: string;
  interestAmount: number;
  customerName: string;
  rebateInterestAmount: number;
}

