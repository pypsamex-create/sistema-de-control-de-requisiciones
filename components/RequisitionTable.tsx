
import React, { useState } from 'react';
import { Requisition, FileAttachment, RequisitionStatus } from '../types';
import { EyeIcon, PencilIcon, TrashIcon, ArrowUpOnSquareIcon, PrinterIcon, ArrowDownTrayIcon, ReceiptPercentIcon, CheckBadgeIcon, InformationCircleIcon, ArrowUturnLeftIcon } from './icons';
import { viewFileInNewTab } from '../utils';
import { ROLES } from '../constants';

// Declare global types for jspdf and XLSX, which are loaded from script tags.
declare global {
    interface Window {
        jspdf: any;
    }
}
declare const XLSX: any;

interface RequisitionTableProps {
    requisitions: Requisition[];
    currentUser: string;
    onEdit: (requisition: Requisition) => void;
    onDelete: (id: number) => void;
    onUploadPaymentReceipt: (requisitionId: number, file: FileAttachment) => void;
    onReview: (id: number) => void;
    onAuthorize1: (id: number) => void;
    onAuthorize2: (id: number) => void;
    onViewDetails: (requisition: Requisition) => void;
    onCancelReview: (id: number) => void;
    onCancelAuthorize1: (id: number) => void;
    onCancelAuthorize2: (id: number) => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
};

const RequisitionTable: React.FC<RequisitionTableProps> = ({ 
    requisitions, 
    currentUser, 
    onEdit, 
    onDelete, 
    onUploadPaymentReceipt, 
    onReview, 
    onAuthorize1, 
    onAuthorize2, 
    onViewDetails,
    onCancelReview,
    onCancelAuthorize1,
    onCancelAuthorize2,
}) => {
    const paymentReceiptInputRef = React.useRef<HTMLInputElement>(null);
    const [selectedRequisitionId, setSelectedRequisitionId] = useState<number | null>(null);

    const handleUploadClick = (requisitionId: number) => {
        setSelectedRequisitionId(requisitionId);
        paymentReceiptInputRef.current?.click();
    };

    const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && selectedRequisitionId) {
             const reader = new FileReader();
            reader.onloadend = () => {
                const fileAttachment: FileAttachment = {
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    dataUrl: reader.result as string,
                };
                onUploadPaymentReceipt(selectedRequisitionId, fileAttachment);
                alert(`Comprobante "${file.name}" cargado para la requisición #${selectedRequisitionId}.`);
            };
            reader.readAsDataURL(file);
        }
        setSelectedRequisitionId(null);
        event.target.value = ''; // Reset input
    };
    
    const generatePDF = (req: Requisition) => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
    
        doc.setFontSize(18);
        doc.text('Requisición de Pago', 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
    
        const tableData = [
            ['No. Requisición', `${req.id}`],
            ['Fecha Elaboración', req.creationDate],
            ['Fecha Pago', req.paymentDate],
            ['Beneficiario', req.beneficiary],
            ['RFC', req.rfc],
            ['Importe', formatCurrency(req.amountMXN) + ` (${req.currency})`],
            ['Concepto', req.concept],
            ['Banco', req.bank || 'N/A'],
            ['Clabe', req.clabe || 'N/A'],
            ['Elaboró', req.createdBy],
            ['Revisa', req.reviewedBy || 'Pendiente'],
            ['Autoriza', req.authorizedBy || 'Pendiente'],
            ['Autoriza 2', req.authorizedBy2 || 'Pendiente'],
        ];
    
        (doc as any).autoTable({
            startY: 30,
            head: [['Campo', 'Valor']],
            body: tableData,
            theme: 'grid',
            styles: {
                fontSize: 10,
                cellPadding: 2
            },
            headStyles: {
                fillColor: [22, 160, 133],
                textColor: 255,
                fontStyle: 'bold'
            },
        });
    
        doc.save(`requisicion_${req.id}.pdf`);
    };

    const exportToExcel = () => {
        const dataToExport = requisitions.map(req => ({
            'RFC': req.rfc,
            'Beneficiario': req.beneficiary,
            'Concepto': req.concept,
            'Importe': req.amountMXN,
            'Clabe Interbancaria': req.clabe,
            'Fecha de pago': req.paymentDate,
            'Moneda': req.currency,
            'Banco': req.bank,
            'No.': req.accountNumber,
            'CIE': req.cie,
            'Referencia': req.reference,
            'Correo': '', // Campo no definido en el tipo, se deja vacío
            'Elaboró': req.createdBy,
            'No. Requisición': req.id,
        }));
        
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);

        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        for (let R = range.s.r + 1; R <= range.e.r; ++R) {
            const cell_address = { c: 3, r: R }; // Column D is 'Importe' (0-indexed)
            const cell_ref = XLSX.utils.encode_cell(cell_address);
            if (worksheet[cell_ref]) {
                worksheet[cell_ref].t = 'n';
                worksheet[cell_ref].z = '#,##0.00';
            }
        }

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Requisiciones');
        XLSX.writeFile(workbook, 'ReporteRequisiciones.xlsx');
    };

    const canReview = ROLES.REVISOR.includes(currentUser);
    const canAuthorize1 = ROLES.AUTORIZADOR_1.includes(currentUser);
    const canAuthorize2 = ROLES.AUTORIZADOR_2.includes(currentUser);
    const isAdmin = canAuthorize1 || canAuthorize2;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Consulta de Requisiciones</h2>
                <button
                    onClick={exportToExcel}
                    className="flex items-center gap-2 bg-teal-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-teal-700 transition duration-300"
                >
                    <ArrowDownTrayIcon />
                    Exportar a Excel
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['No. Req', 'Beneficiario', 'Concepto', 'Importe', 'Fecha Pago', 'Revisa', 'Autoriza', 'Autoriza 2', 'Elaboró', 'Fecha Elab.', 'Estatus', 'Acciones'].map(header => (
                                <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {requisitions.map(req => {
                            const isPending = req.status === RequisitionStatus.Pendiente;
                            const canDelete = isPending || isAdmin;

                            return (
                                <tr key={req.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{req.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.beneficiary}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate" title={req.concept}>{req.concept}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{formatCurrency(req.amountMXN)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.paymentDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.reviewedBy || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.authorizedBy || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.authorizedBy2 || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.createdBy}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.creationDate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-600">{req.status}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => onViewDetails(req)} title="Ver Detalles" className="text-gray-600 hover:text-gray-900"><InformationCircleIcon /></button>
                                            
                                            {req.status === RequisitionStatus.Pendiente && canReview && <button onClick={() => onReview(req.id)} title="Revisar" className="text-blue-600 hover:text-blue-900"><CheckBadgeIcon /></button>}
                                            {req.status === RequisitionStatus.Revisada && canAuthorize1 && <button onClick={() => onAuthorize1(req.id)} title="Autorizar 1" className="text-blue-600 hover:text-blue-900"><CheckBadgeIcon /></button>}
                                            {req.status === RequisitionStatus.Autorizada1 && canAuthorize2 && <button onClick={() => onAuthorize2(req.id)} title="Autorizar 2" className="text-blue-600 hover:text-blue-900"><CheckBadgeIcon /></button>}
                                            
                                            {isAdmin && req.status === RequisitionStatus.Revisada && <button onClick={() => onCancelReview(req.id)} title="Cancelar Revisión" className="text-orange-600 hover:text-orange-900"><ArrowUturnLeftIcon /></button>}
                                            {isAdmin && req.status === RequisitionStatus.Autorizada1 && <button onClick={() => onCancelAuthorize1(req.id)} title="Cancelar Autorización 1" className="text-orange-600 hover:text-orange-900"><ArrowUturnLeftIcon /></button>}
                                            {isAdmin && req.status === RequisitionStatus.Autorizada && <button onClick={() => onCancelAuthorize2(req.id)} title="Cancelar Autorización 2" className="text-orange-600 hover:text-orange-900"><ArrowUturnLeftIcon /></button>}

                                            <div className="border-l h-5 border-gray-300"></div>

                                            <button onClick={() => generatePDF(req)} title="Imprimir PDF" className="text-red-600 hover:text-red-900"><PrinterIcon /></button>
                                            <button onClick={() => handleUploadClick(req.id)} title="Cargar Comprobante" className="text-green-600 hover:text-green-900"><ArrowUpOnSquareIcon /></button>
                                            <button onClick={() => viewFileInNewTab(req.paymentReceipt)} title="Ver Comprobante" disabled={!req.paymentReceipt} className="text-purple-600 hover:text-purple-900 disabled:text-gray-400 disabled:cursor-not-allowed"><ReceiptPercentIcon /></button>
                                            <button onClick={() => viewFileInNewTab(req.supportFile)} title="Ver Archivo Soporte" disabled={!req.supportFile} className="text-blue-600 hover:text-blue-900 disabled:text-gray-400 disabled:cursor-not-allowed"><EyeIcon /></button>
                                            
                                            <div className="border-l h-5 border-gray-300"></div>
                                            
                                            <button onClick={() => onEdit(req)} title="Editar" disabled={!isPending} className="text-indigo-600 hover:text-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed"><PencilIcon /></button>
                                            <button onClick={() => onDelete(req.id)} title="Eliminar" disabled={!canDelete} className="text-red-600 hover:text-red-900 disabled:text-gray-400 disabled:cursor-not-allowed"><TrashIcon /></button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                 <input type="file" ref={paymentReceiptInputRef} onChange={onFileChange} className="hidden" accept="application/pdf,image/*" />
            </div>
            {requisitions.length === 0 && <p className="text-center text-gray-500 mt-4">No se encontraron requisiciones que coincidan con los filtros.</p>}
        </div>
    );
};

export default RequisitionTable;
