
export enum Currency {
    PESOS = 'PESOS',
    DOLARES = 'DOLARES',
    EUROS = 'EUROS',
}

export enum RequisitionStatus {
    Pendiente = 'Pendiente',
    Revisada = 'Revisada',
    Autorizada1 = 'Autorizada 1',
    Autorizada = 'Autorizada',
    Pagada = 'Pagada',
    Cancelada = 'Cancelada',
    ConSaldo = 'Con Saldo',
    Todas = 'Todas'
}

export interface FileAttachment {
    name: string;
    type: string;
    size: number;
    dataUrl: string;
}

export interface Requisition {
    id: number;
    creationDate: string; // YYYY-MM-DD
    paymentDate: string; // YYYY-MM-DD
    rfc: string;
    beneficiary: string;
    bank: string;
    accountNumber: string;
    clabe: string;
    cie: string;
    reference: string;
    currency: Currency;
    amountMXN: number;
    classification: string;
    concept: string;
    invoiceSeries?: string;
    invoiceNumber?: string;
    project?: string;
    observations?: string;
    isUrgent: boolean;
    
    // Foreign currency fields
    exchangeRate?: number;
    amountForeign?: number;
    foreignBank?: string;
    foreignAccount?: string;
    wireABA?: string;
    achABA?: string;
    swift?: string;

    // Attachments
    supportFile?: FileAttachment;
    paymentReceipt?: FileAttachment;
    
    // Status and approvals
    status: RequisitionStatus;
    reviewedBy?: string;
    authorizedBy?: string;
    authorizedBy2?: string;
    createdBy: string;
}

export interface Beneficiary {
    id: number;
    rfc: string;
    name: string;
    bank: string;
    accountNumber: string;
    clabe: string;
    cie: string;
    reference: string;
    currency: Currency;
    
    // Foreign currency fields
    foreignBank?: string;
    foreignAccount?: string;
    wireABA?: string;
    achABA?: string;
    swift?: string;
}

export interface Bank {
    clave: string;
    nombreCorto: string;
    razonSocial: string;
}

export interface Classification {
    id: string;
    name: string;
}
